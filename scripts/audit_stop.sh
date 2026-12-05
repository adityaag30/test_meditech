#!/usr/bin/env bash
# Stop a running audit.
#
# Audits are launched detached so a push does not wait 40 minutes for one, which
# also means Ctrl-C in the terminal that started them reaches nothing. This is the
# way back: it reads the pid the runner recorded, kills that process and everything
# under it, and clears the marker so the next run is not refused by the
# already-running guard.
#
# Killing only the top process would leave `caffeinate` holding off sleep and
# `claude -p` still burning tokens, reparented and invisible.
#
# Usage: audit_stop.sh [data|perf]        (both, if omitted)
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
MARKERS="${REPO_ROOT}/.audit-cache/background"

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  DIM=$'\033[2m'; RESET=$'\033[0m'; GREEN=$'\033[92m'; YELLOW=$'\033[93m'
else
  DIM=""; RESET=""; GREEN=""; YELLOW=""
fi

# Depth-first, so children die before the parent that would otherwise respawn or
# orphan them.
kill_tree() {
  local pid=$1 child
  for child in $(pgrep -P "$pid" 2>/dev/null); do
    kill_tree "$child"
  done
  kill -TERM "$pid" 2>/dev/null || true
}

stop_one() {
  local audit=$1 marker pid
  marker="${MARKERS}/${audit}.running"
  if [ ! -f "$marker" ]; then
    printf '    %sno %s audit is running%s\n' "$DIM" "$audit" "$RESET"
    return 0
  fi
  pid="$(tr -dc '0-9' < "$marker")"
  if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then
    rm -f "$marker"
    printf '    %sstale %s marker cleared — nothing was running%s\n' "$DIM" "$audit" "$RESET"
    return 0
  fi
  kill_tree "$pid"
  sleep 1
  # SIGTERM is enough for a shell; a claude mid-request can need more.
  if kill -0 "$pid" 2>/dev/null; then
    for child in $(pgrep -P "$pid" 2>/dev/null); do kill -KILL "$child" 2>/dev/null || true; done
    kill -KILL "$pid" 2>/dev/null || true
  fi
  rm -f "$marker"
  printf '    %s✔%s stopped the %s audit (pid %s)\n' "$GREEN" "$RESET" "$audit" "$pid"
  printf '      %spartial work is discarded — no report is filed%s\n' "$DIM" "$RESET"
}

case "${1:-}" in
  data|perf) stop_one "$1" ;;
  "")        stop_one data; stop_one perf ;;
  -h|--help) echo "usage: audit_stop.sh [data|perf]"; exit 0 ;;
  *) echo "usage: audit_stop.sh [data|perf]" >&2; exit 2 ;;
esac

# Anything the markers did not account for — a run started before this script
# existed, or one whose marker was deleted by hand.
# Scoped to this repo's path: a bare "audit_background.sh" match reports another
# checkout's healthy audit as a stray in this one.
STRAY="$(pgrep -f "${REPO_ROOT}/scripts/audit_background.sh" 2>/dev/null || true)"
if [ -n "$STRAY" ]; then
  printf '    %s!%s stray runner(s) still alive: %s\n' "$YELLOW" "$RESET" "$(echo "$STRAY" | tr '\n' ' ')"
  printf '      %skill them with:  pkill -f "%s/scripts/audit_background.sh"%s\n' "$DIM" "$REPO_ROOT" "$RESET"
fi
exit 0
