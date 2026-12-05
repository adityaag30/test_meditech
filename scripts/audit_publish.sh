#!/usr/bin/env bash
# File a finished audit: version it, announce it, leave it for review.
#
# One path for every way an audit can be produced. Before this, only audits the
# gate launched were versioned and posted; an audit someone ran by hand — the most
# common way to produce one while fixing findings — wrote audit.md at the repo root
# and stopped there. No version, no Slack, no record for anyone who was not looking
# at that terminal.
#
# Which is backwards: a hand-run audit is usually the one that proves a fix landed,
# so it is exactly the one the channel should see.
#
#   1. promote the root report to the next version, leaving earlier ones untouched
#   2. post it to the deployment thread, or its own message when there is no thread
#   3. leave it uncommitted, for a human to review and commit
#
# Safe to run when there is nothing to file: it says so and exits 0.
#
# Usage: audit_publish.sh [data|perf]        (both, if omitted)
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
cd "$REPO_ROOT"

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  DIM=$'\033[2m'; RESET=$'\033[0m'; GREEN=$'\033[92m'; YELLOW=$'\033[93m'
else
  DIM=""; RESET=""; GREEN=""; YELLOW=""
fi
ok()   { printf '    %s✔%s %s\n' "$GREEN" "$RESET" "$*"; }
note() { printf '    %s%s%s\n' "$DIM" "$*" "$RESET"; }
warn() { printf '    %s!%s %s\n' "$YELLOW" "$RESET" "$*"; }

publish_one() {
  local audit=$1 staging dir prefix legacy_dir legacy_prefix

  if [ "$audit" = "data" ]; then
    staging="${REPO_ROOT}/audit.md"
    dir="${REPO_ROOT}/audit/data"; prefix="data-audit-v"
    legacy_dir="${REPO_ROOT}/audit"; legacy_prefix="audit-v"
  else
    staging="${REPO_ROOT}/perf-audit.md"
    dir="${REPO_ROOT}/audit/performance"; prefix="perf-audit-v"
    legacy_dir=""; legacy_prefix=""
  fi

  if [ ! -f "$staging" ]; then
    note "no ${staging##*/} at the repo root — nothing to file for ${audit}"
    return 0
  fi

  local version target
  version="$(python3 - "$dir" "$prefix" "$legacy_dir" "$legacy_prefix" <<'PY'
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
)"
  target="${dir}/${prefix}$(printf '%03d' "$version").md"
  mkdir -p "$dir"
  # A new version every time. Earlier reports are never edited or replaced — they
  # are the trail that shows how the score moved.
  mv "$staging" "$target"
  local rel="${target#"$REPO_ROOT"/}"
  ok "Filed ${rel}"

  python3 "${REPO_ROOT}/scripts/audit_slack.py" report --audit "$audit" --report "$rel" \
    || warn "Slack post failed — the report is still saved at ${rel}"

  note "review it, then:  git add ${rel} && git commit"
}

case "${1:-}" in
  data|perf) publish_one "$1" ;;
  "")        publish_one data; publish_one perf ;;
  *) echo "usage: audit_publish.sh [data|perf]" >&2; exit 2 ;;
esac
