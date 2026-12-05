#!/usr/bin/env bash
# Generate one audit in the background, version it, and announce it.
#
# Launched detached by scripts/ecr_quality_gate.sh so the ECR push never waits for
# an audit. By the time this finishes the image has usually shipped, which is the
# point: the audit informs the next push rather than blocking this one.
#
#   1. run the audit command headlessly
#   2. promote the report it wrote to the next version, leaving every earlier
#      version untouched — the trail is append-only
#   3. post it to Slack with its version
#   4. leave it uncommitted, for a human to review and commit
#
# Usage: audit_background.sh <data|perf>
set -uo pipefail

AUDIT="${1:-}"
case "$AUDIT" in
  data|perf) ;;
  *) echo "usage: audit_background.sh <data|perf>" >&2; exit 2 ;;
esac

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
# shellcheck source=scripts/lib/audit_common.sh
. "${REPO_ROOT}/scripts/lib/audit_common.sh"

# No credentials are read here. The audit runs as whoever is logged into `claude`
# on this machine, which is the only auth the team uses.
#
# There used to be a token file, and it caused the failure it was meant to prevent:
# a stale CLAUDE_CODE_OAUTH_TOKEN in it overrode a perfectly good login, every audit
# 401'd, and because nothing reported the failure the gate simply kept announcing
# "generating in the background" while producing nothing. A missing token is a
# visible error; a stale one is a silent one.

LOG_DIR="${REPO_ROOT}/.audit-cache/background"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/${AUDIT}.log"

# No colour: this output is read from a log file, not a terminal.
BOLD=""; RESET=""; DIM=""; RED=""; GREEN=""; YELLOW=""; CYAN=""; TEAL=""
info() { printf '    > %s\n' "$*"; }
warn() { printf '    ! %s\n' "$*"; }
step() { printf '    * %s\n' "$*"; }
fail() { printf '    x %s\n' "$*" >&2; }
hint() { printf '      %s\n' "$*" >&2; }

# A failed audit must say so. Before this, a run that died — expired token, the
# machine sleeping, a missing plugin — left Slack showing the previous score and the
# next push cheerfully announcing "generating in the background" again. Nothing
# anywhere said the last one never finished.
fail_and_notify() {
  local reason="$1"
  fail "$reason"
  python3 "${REPO_ROOT}/scripts/audit_slack.py" failure \
    --audit "$AUDIT" --reason "$reason" >/dev/null 2>&1 || true
  exit 1
}

if [ "$AUDIT" = "data" ]; then
  AUDIT_COMMAND="${AUDIT_COMMAND:-/data-integrity-audit:data-audit}"
  AUDIT_RUN_MODEL="${AUDIT_MODEL:-}"
  AUDIT_TOOLS="${AUDIT_ALLOWED_TOOLS:-Read Glob Grep Bash Write Edit TodoWrite Task Agent}"
  STAGING_FILE="${REPO_ROOT}/audit.md"
  AUDIT_DIR="${REPO_ROOT}/audit/data"
  PREFIX="data-audit-v"
  LEGACY_DIR="${REPO_ROOT}/audit"
  LEGACY_PREFIX="audit-v"
else
  AUDIT_COMMAND="${PERF_AUDIT_COMMAND:-/performance-audit:perf-audit}"
  AUDIT_RUN_MODEL="${PERF_AUDIT_MODEL:-}"
  AUDIT_TOOLS="${PERF_AUDIT_ALLOWED_TOOLS:-Read Glob Grep Bash Write Edit TodoWrite Task Agent}"
  STAGING_FILE="${REPO_ROOT}/perf-audit.md"
  AUDIT_DIR="${REPO_ROOT}/audit/performance"
  PREFIX="perf-audit-v"
  LEGACY_DIR=""
  LEGACY_PREFIX=""
fi
export AUDIT_RUN_MODEL

# Detached, everything goes to the log — there is no terminal to write to. Run by
# hand, it goes to both: the log stays the record other tooling reads, and the
# person who typed the command sees the progress they typed it for. Redirecting
# away from an interactive terminal made a 40-minute run look like it did nothing.
if [ -t 1 ]; then
  exec > >(tee -a "$LOG") 2>&1
else
  exec >>"$LOG" 2>&1
fi
STARTED=$(date +%s)
printf '\n===== %s audit started %s =====\n' "$AUDIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# A marker so anything else can tell this audit is in flight without being told —
# the Slack scorecard uses it to show "regenerating" instead of a stale verdict.
# The authoritative guard: whatever launched us, two of these must never overlap.
if audit_already_running "$AUDIT"; then
  printf 'a %s audit is already running; exiting.\n' "$AUDIT"
  exit 0
fi
RUNNING_MARKER="${LOG_DIR}/${AUDIT}.running"
printf '%s' "$$" > "$RUNNING_MARKER"
trap 'rm -f "$RUNNING_MARKER"' EXIT

# An existing staging file would make the audit ask a question nobody can answer
# under -p. Adopt it as a version first, exactly as the gate does.
next_version() {
  python3 - "$AUDIT_DIR" "$PREFIX" "$LEGACY_DIR" "$LEGACY_PREFIX" <<'PY'
import pathlib, re, sys
highest = 0
pairs = [(sys.argv[1], sys.argv[2])]
if sys.argv[3]:
    pairs.append((sys.argv[3], sys.argv[4]))
for directory, prefix in pairs:
    d = pathlib.Path(directory)
    if not d.is_dir():
        continue
    for p in d.iterdir():
        m = re.fullmatch(re.escape(prefix) + r"(\d+)\.md", p.name)
        if m:
            highest = max(highest, int(m.group(1)))
print(highest + 1)
PY
}

latest_version_file() {
  python3 - "$AUDIT_DIR" "$PREFIX" <<'PY'
import pathlib, re, sys
d = pathlib.Path(sys.argv[1])
best, best_n = None, -1
if d.is_dir():
    for p in d.iterdir():
        m = re.fullmatch(re.escape(sys.argv[2]) + r"(\d+)\.md", p.name)
        if m and int(m.group(1)) > best_n:
            best, best_n = p, int(m.group(1))
print(best or "")
PY
}

promote() {
  local version target
  version="$(next_version)"
  target="${AUDIT_DIR}/${PREFIX}$(printf '%03d' "$version").md"
  mkdir -p "$AUDIT_DIR"
  # A new version file every time. Earlier reports are never edited or replaced —
  # they are the trail that shows how the score moved.
  mv "$STAGING_FILE" "$target"
  printf '%s' "$target"
}

if [ -f "$STAGING_FILE" ]; then
  adopted="$(promote)"
  info "Adopted a leftover report as ${adopted#"$REPO_ROOT"/}"
fi

# Clear the previous run's working notes before a full audit.
#
# Audits scribble in .audit-cache: raw per-module findings, the merged set, the
# verifier's verdicts. Left in place, the next audit can read the previous one's
# answers — which makes "audit this repo fresh" quietly unreproducible, and would
# let a shallow run look thorough by inheriting someone else's work. It cost this
# project one invalid benchmark before anyone noticed.
#
# A scoped run keeps them: carrying findings forward is the whole point there. The
# credentials and the census survive either way — the census is stamped with the
# sha it measured, so it is re-derived rather than trusted blindly.
clear_prior_scratch() {
  local mode="${1:-full}" cache="${REPO_ROOT}/.audit-cache" item base
  [ "$mode" = "full" ] || return 0
  [ -d "$cache" ] || return 0
  for item in "$cache"/*; do
    [ -e "$item" ] || continue
    base="$(basename "$item")"
    case "$base" in
      claude.env|slack.env|skips.json|background|codex|inventory.json) continue ;;
      *) rm -rf "$item" 2>/dev/null || true ;;
    esac
  done
}

# Every audit is a full audit now. The scope tool decided between full, scoped and
# verify-only when the gate chose *when* to run one; a dev who deliberately asks for
# an audit wants the whole thing, so there is nothing to decide.
#
# The prior run's working notes still go, though. Left in place, the next audit can
# read the previous one's answers, which makes "audit this repo" quietly
# unreproducible — it cost this project one invalid benchmark before anyone noticed.
clear_prior_scratch() {
  local cache="${REPO_ROOT}/.audit-cache" item base
  [ -d "$cache" ] || return 0
  for item in "$cache"/*; do
    [ -e "$item" ] || continue
    base="$(basename "$item")"
    case "$base" in
      claude.env|slack.env|slack-thread.txt|background|codex|inventory.json) continue ;;
      *) rm -rf "$item" 2>/dev/null || true ;;
    esac
  done
}
clear_prior_scratch

audit_build_inventory

if ! command -v claude >/dev/null 2>&1; then
  fail_and_notify "the claude CLI is not installed, so the ${AUDIT} audit cannot run"
fi
require_audit_command "$AUDIT_COMMAND" "run it by hand" \
  || fail_and_notify "${AUDIT_COMMAND} could not be resolved — is the plugin installed?"

export AUDIT_LABEL="$AUDIT"
step "Running ${AUDIT_COMMAND}"
# Say it here too. Someone watching this log for 40 minutes is the most likely
# person to want out, and scrolling back to the launch notice is not an option when
# the run was started from a terminal they have since closed.
info "Stop it with: bash scripts/audit_stop.sh ${AUDIT}"
# A full audit runs for 30-45 minutes and this process is detached, so an idle
# laptop will suspend mid-response and kill it — which is exactly what happened on
# the first end-to-end run. `caffeinate -i` blocks idle sleep for the lifetime of
# the command it wraps, and no longer. Closing the lid still sleeps; nothing can
# help that.
CAFFEINATE=()
if command -v caffeinate >/dev/null 2>&1; then
  CAFFEINATE=(caffeinate -i)
  info "Holding off idle sleep for the duration"
fi
# shellcheck disable=SC2086
"${CAFFEINATE[@]}" bash -c '
  . "$1/scripts/lib/audit_common.sh"
  REPO_ROOT="$1"; shift
  cmd="$1"; shift
  run_audit_command "$cmd" "run it by hand" "$@"
' _ "$REPO_ROOT" "$AUDIT_COMMAND" $AUDIT_TOOLS || fail_and_notify "the audit run failed"

# The audit may have promoted its own report already — running the gate to
# self-check adopts the root file, which is exactly what happened on the first
# real run. Treat a version that appeared during this run as the report, rather
# than declaring a completed audit a failure and skipping the notification.
NEWEST="$(latest_version_file)"
if [ ! -f "$STAGING_FILE" ]; then
  if [ -n "$NEWEST" ] && [ "$NEWEST" -nt "$LOG" ]; then
    PROMOTED="$NEWEST"
    info "The audit had already filed its report as ${PROMOTED#"$REPO_ROOT"/}"
  else
    fail_and_notify "the ${AUDIT} audit ran but produced no ${STAGING_FILE##*/}"
  fi
  elif [ -n "$NEWEST" ] && cmp -s "$STAGING_FILE" "$NEWEST"; then
    # The audit filed its own report AND left the staging copy behind: it runs
    # the gate to self-verify, which adopts the root file, then re-renders it.
    # Promoting again files a byte-identical duplicate under the next version
    # number, and the trail is meant to show how the score moved, not repeat
    # itself.
    PROMOTED="$NEWEST"
    rm -f "$STAGING_FILE"
    info "The audit had already filed this report as ${PROMOTED#"$REPO_ROOT"/}"
else
  PROMOTED="$(promote)"
fi
REL="${PROMOTED#"$REPO_ROOT"/}"
info "Saved ${REL}"

# Announce through the shared publisher so a gate-run and a hand-run audit are
# filed and announced identically. The promotion already happened above, so only
# the notification is left.
python3 "${REPO_ROOT}/scripts/audit_slack.py" report --audit "$AUDIT" --report "$REL" || true

# The reason no longer applies once the run is done.
rm -f "${REPO_ROOT}/.audit-cache/${AUDIT}-reason.txt" 2>/dev/null || true

# Refresh the deployment message so its scorecard shows the new score. Without
# this the parent keeps the score from before the run, and anyone scanning the
# channel days later reads a stale number as that push's verdict — the thread reply
# is easy to miss. Best-effort: a missing thread id just skips it.
python3 "${REPO_ROOT}/scripts/audit_slack.py" deploy-refresh >/dev/null 2>&1 || true

ENDED=$(date +%s)
printf '\n===== %s audit finished %s (%s seconds) =====\n' \
  "$AUDIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$((ENDED - STARTED))"
info "Review it and commit when you are happy:  git add ${REL} && git commit"
