#!/usr/bin/env bash
# Stop hook: file and announce an audit the moment the session finishes writing it.
#
# The audit skills write `audit.md` / `perf-audit.md` at the repo root and stop —
# they are shared across every RL repo and know nothing about this one's version
# scheme or Slack. Filing them was a second command, `audit_publish.sh`, run by
# hand. Nobody remembers a second command, and forgetting it is expensive in a way
# that gives no warning: the summary only reads audit/<kind>/<kind>-audit-vNNN.md,
# so an unfiled report is invisible. You spend 45 minutes on an audit, push, and
# watch the *old* score go to Slack.
#
# So the hook does it. Silent when there is nothing to file, which is almost always.
set -uo pipefail

REPO_ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")"/../.. && pwd)}"
cd "$REPO_ROOT" 2>/dev/null || exit 0

# shellcheck source=/dev/null
. "${REPO_ROOT}/scripts/lib/audit_common.sh" 2>/dev/null || exit 0

for pair in "data:audit.md" "perf:perf-audit.md"; do
  kind="${pair%%:*}"
  staging="${REPO_ROOT}/${pair#*:}"

  [ -f "$staging" ] || continue

  # The background runner promotes its own report. If one is mid-flight, its `claude
  # -p` session fires this same hook, and both would race to mv the same file.
  audit_already_running "$kind" && continue

  # Only file a finished report. The skills ask "overwrite or keep?" partway through
  # and write incrementally, so a file existing does not mean it is done. The Gate
  # Summary table is the completeness signal — it is also what the summary parses to
  # derive the score, so a report without one is unreadable anyway.
  grep -q '^##[[:space:]]*Gate Summary' "$staging" || continue

  bash "${REPO_ROOT}/scripts/audit_publish.sh" "$kind" 2>&1 | sed 's/^/  /'
done

exit 0
