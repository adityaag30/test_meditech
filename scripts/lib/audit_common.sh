#!/usr/bin/env bash
# Shared helpers for the audit tooling. Sourced by scripts/audit_background.sh,
# never executed directly.
#
# Exists for one reason: `claude -p "/plugin:command"` prints "Unknown command"
# and then exits 0 when the command does not resolve. Both gates read that as a
# successful run and blamed the missing report instead — "the audit ran but
# produced no audit.md" — which sends whoever is blocked hunting for a bug in the
# audit when the real cause is an uninstalled plugin. That cost real time when
# `performance-audit` had not been published yet.
#
# Both checks below turn that silent success into the actual cause: one before
# the run (cheap, so no minutes are spent on a command that cannot resolve), one
# after it (catches every other way a run can no-op while exiting 0).
#
# `REPO_ROOT` comes from the sourcing gate.
#
# --- output -----------------------------------------------------------------
#
# These used to come from the sourcing gate too, which was true while the gates
# sourced this file into their own shell. It stopped being true when
# audit_background.sh moved `run_audit_command` inside a fresh `bash -c` that
# sources this lib and nothing else: `fail`, `hint` and `info` were defined in
# audit_background.sh, were never exported, and so did not exist where this file
# calls them. Every reporting path here died with "fail: command not found" —
# including the single line carrying the failing exit code, so a broken audit logged
# three shell errors and no cause. Owning the defaults means this file can always
# report, whoever sourced it.
#
# Defined only when the caller has not defined its own, so a gate with styled
# output still wins.
if ! declare -F info >/dev/null 2>&1; then
  info() { printf '    > %s\n' "$*"; }
fi
if ! declare -F warn >/dev/null 2>&1; then
  warn() { printf '    ! %s\n' "$*"; }
fi
if ! declare -F step >/dev/null 2>&1; then
  step() { printf '    * %s\n' "$*"; }
fi
if ! declare -F fail >/dev/null 2>&1; then
  fail() { printf '    x %s\n' "$*" >&2; }
fi
if ! declare -F hint >/dev/null 2>&1; then
  hint() { printf '      %s\n' "$*" >&2; }
fi

# Only used to build the install hint, so an override is never load-bearing.
AUDIT_PLUGIN_MARKETPLACE="${AUDIT_PLUGIN_MARKETPLACE:-scalerailabs}"
AUDIT_PLUGIN_MARKETPLACE_REPO="${AUDIT_PLUGIN_MARKETPLACE_REPO:-superover-googly/claude-plugins}"

# --- concurrency ------------------------------------------------------------
#
# ecr_quality_gate.sh runs the two gates at the same time, and each one may commit
# its own audit. Two `git commit`s in one repo collide on .git/index.lock, so the
# publish step is serialised. Only that step: the audits themselves are read-only
# and touch separate files and separate directories.
#
# A directory is the lock because macOS ships no flock. Liveness is decided by the
# recorded PID, never by age: an audit can legitimately outlast any timeout worth
# picking, and clearing a live holder's lock is what the lock exists to prevent.

AUDIT_GIT_LOCK_WAIT="${AUDIT_GIT_LOCK_WAIT:-180}"

# --- repository census ------------------------------------------------------
#
# Both audits open by enumerating every route, endpoint, model and migration in
# their own context — the same clerical work, twice, in two unrelated sessions.
# scripts/audit_inventory.py does it mechanically in under a second and stamps the
# result with the sha it was built from, so an audit can read it instead.
#
# Fails open on purpose: if the census cannot be built, the audit enumerates the
# way it always has. The cache is an accelerator, never a dependency.
audit_build_inventory() {
  local script="${REPO_ROOT}/scripts/audit_inventory.py"
  [ -f "$script" ] || return 0
  if python3 "$script" >/dev/null 2>&1; then
    info "Census ready ${DIM}.audit-cache/inventory.json${RESET}"
  else
    warn "Census could not be built — the audit will enumerate the repo itself."
  fi
  return 0
}

# Is an audit of this kind already in flight? 0 = yes, leave it alone.
#
# Two audits of the same kind both write the same staging file at the repo root,
# so a second one started while the first is running produces an interleaved,
# corrupt report. That is not a rare race: with drift-triggered re-measures, a
# developer fixing findings pushes repeatedly, and each push would otherwise
# launch another full audit on top of the last.
#
# Liveness is the recorded PID, never age — an audit can legitimately run for
# many minutes.
audit_already_running() {
  local marker="${REPO_ROOT}/.audit-cache/background/${1}.running" owner
  [ -f "$marker" ] || return 1
  owner="$(cat "$marker" 2>/dev/null || true)"
  case "$owner" in (*[!0-9]*|"") owner="" ;; esac
  if [ -n "$owner" ] && kill -0 "$owner" 2>/dev/null; then
    return 0
  fi
  rm -f "$marker" 2>/dev/null || true   # holder is gone; the marker is stale
  return 1
}

# Plugin name out of a `/plugin:command`. Empty for a bare `/command`, which is a
# skill: the model resolves those, so there is nothing to check up front.
audit_command_plugin() {
  local cmd=${1#/}
  case "$cmd" in
    *:*) printf '%s' "${cmd%%:*}" ;;
    *) printf '' ;;
  esac
}

# Is this plugin installed? Reads Claude Code's own state file rather than
# shelling out to `claude plugin list`, so the check costs nothing.
audit_plugin_installed() {
  local plugin=$1 state="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/plugins/installed_plugins.json"
  [ -f "$state" ] || return 1
  grep -q "\"${plugin}@" "$state"
}

# Refuse before spending minutes on a command that cannot resolve. 0 = proceed.
require_audit_command() {
  local cmd=$1 bypass=$2 plugin
  plugin="$(audit_command_plugin "$cmd")"
  [ -n "$plugin" ] || return 0
  audit_plugin_installed "$plugin" && return 0

  fail "${cmd} cannot run: the ${plugin} plugin is not installed."
  hint "Install it:"
  hint "  claude plugin marketplace update ${AUDIT_PLUGIN_MARKETPLACE}"
  hint "  claude plugin install ${plugin}@${AUDIT_PLUGIN_MARKETPLACE}"
  hint "If this machine has never seen the marketplace:"
  hint "  claude plugin marketplace add ${AUDIT_PLUGIN_MARKETPLACE_REPO}"
  hint "Or bypass it:   ${bypass}"
  return 1
}

# Run the audit command, streaming its output while keeping a copy to inspect.
# 0 = the command ran, 1 = it failed, 2 = it never resolved.
run_audit_command() {
  local cmd=$1 bypass=$2
  shift 2
  local log status had_e=0
  log="$(mktemp)"

  # Optional model override, set by the calling gate from AUDIT_MODEL /
  # PERF_AUDIT_MODEL. Empty by default, so the default run is unchanged: picking a
  # cheaper tier trades accuracy for speed and that is a decision to make
  # deliberately, per run, not a default to inherit by surprise.
  local model_args=""
  if [ -n "${AUDIT_RUN_MODEL:-}" ]; then
    model_args="--model ${AUDIT_RUN_MODEL}"
    info "Model override ${DIM}${AUDIT_RUN_MODEL}${RESET}"
  fi

  # Restore `-e` to whatever the caller had rather than switching it on: the gates
  # run with `set -e`, but a helper must not turn it on for a caller that didn't.
  case "$-" in *e*) had_e=1 ;; esac
  set +e
  # stdin is closed deliberately. The audit never reads it, and an inherited
  # non-tty stdin costs a 3s "no stdin data received" stall on every run.
  # shellcheck disable=SC2086  # model_args is a deliberate word split
  # stream-json rather than plain text: `claude -p` buffers text output until it
  # exits, so a 40-minute audit wrote nothing to its log and `tail -f` showed
  # nothing. The only way to tell working from hung was to read its CPU time.
  # audit_progress.py narrates the stream and passes the final text through, so the
  # Unknown-command check below still sees what it needs.
  (cd "$REPO_ROOT" && claude -p "$cmd" $model_args --allowed-tools "$@" \
      --output-format stream-json --verbose </dev/null 2>&1) \
    | python3 "$REPO_ROOT/scripts/audit_progress.py" --label "${AUDIT_LABEL:-audit}" \
    | tee "$log"
  status=${PIPESTATUS[0]}
  if [ "$had_e" -eq 1 ]; then set -e; fi

  if [ "$status" -ne 0 ]; then
    fail "The audit run failed (exit ${status})."
    # The captured output is the only record of *why*, and it used to be deleted one
    # line above this — so a failed run reported an exit code and nothing else, and
    # audit_progress.py had already reduced the streamed output to progress ticks.
    # Whoever reads this log next needs the cause, not the number.
    if [ -s "$log" ]; then
      hint "Last lines of the run:"
      tail -8 "$log" | sed 's/^/        /' >&2
    fi
    rm -f "$log"
    hint "Fix the failure above, or bypass it:"
    hint "  ${bypass}"
    return 1
  fi

  # An unresolved slash command is reported on stdout with a zero exit status, so
  # the status above cannot be trusted on its own.
  if grep -q 'Unknown command' "$log"; then
    rm -f "$log"
    fail "${cmd} did not resolve — nothing was audited."
    hint "Claude Code reported \"Unknown command\" and still exited 0, so only its"
    hint "output shows this. Install the plugin that owns the command, or point"
    hint "the gate's *_AUDIT_COMMAND at one that exists."
    hint "Or bypass it:   ${bypass}"
    return 2
  fi

  rm -f "$log"
}
