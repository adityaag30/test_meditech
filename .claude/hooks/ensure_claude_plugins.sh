#!/usr/bin/env bash
# SessionStart hook: make sure the shared Scaler AI Labs Claude plugins are
# installed, so nobody has to run /plugin commands by hand.
#
# Why a hook and not `extraKnownMarketplaces` in settings.json: that key only
# pre-authorises a marketplace, it does not clone or install it. Verified —
# a session in a repo carrying only those keys installs nothing. Installing is
# deliberately an explicit action so a cloned repo can't silently pull and run
# instruction files. This hook is that explicit action, made automatic.
#
# Fast path is a grep on a small JSON file, so the common case (already
# installed) costs about a millisecond and spawns nothing.
#
# NOTE: no `set -e`. A failed install must never break someone's session.
set -uo pipefail

MARKETPLACE_REPO="superover-googly/claude-plugins"
MARKETPLACE_NAME="scalerailabs"
PLUGINS=("data-integrity-audit" "performance-audit")

CFG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
STATE="$CFG/plugins/installed_plugins.json"
STAMP="$CFG/.scaler_plugins_last_attempt"
LOCK="${TMPDIR:-/tmp}/.scaler_plugins.lock"

# --- fast path: everything already installed? -------------------------------
missing=0
for p in "${PLUGINS[@]}"; do
  grep -q "\"${p}@${MARKETPLACE_NAME}\"" "$STATE" 2>/dev/null || missing=1
done
[ "$missing" -eq 0 ] && exit 0

command -v claude >/dev/null 2>&1 || exit 0

# --- rate-limit retries ----------------------------------------------------
# A dev without read access to the marketplace repo would otherwise pay a
# failed clone on every single session. Retry at most once a day.
now=$(date +%s)
if [ -f "$STAMP" ]; then
  last=$(cat "$STAMP" 2>/dev/null || echo 0)
  case "$last" in (*[!0-9]*|"") last=0 ;; esac
  [ $(( now - last )) -lt 86400 ] && exit 0
fi
mkdir -p "$CFG" 2>/dev/null || true
printf '%s' "$now" > "$STAMP" 2>/dev/null || true

# --- single-flight guard ---------------------------------------------------
# Two sessions opening at once must not race on the plugin cache.
#
# Liveness is decided by the owning PID, never by age alone: `claude plugin
# install` can outlast any timeout worth picking, and clearing a live worker's
# lock would let two workers write the plugin cache at once. A lock is stale
# only when its recorded PID is gone.
#
# Age is kept as a secondary condition for one case the PID cannot cover: the
# millisecond between `mkdir` here and the PID being written below. A lock with
# no PID file is therefore only treated as stale once it is also old.
if [ -d "$LOCK" ]; then
  owner="$(cat "$LOCK/pid" 2>/dev/null || true)"
  case "$owner" in (*[!0-9]*|"") owner="" ;; esac
  if [ -n "$owner" ]; then
    kill -0 "$owner" 2>/dev/null || rm -rf "$LOCK" 2>/dev/null || true
  else
    born=$(stat -f %m "$LOCK" 2>/dev/null || stat -c %Y "$LOCK" 2>/dev/null || echo "$now")
    [ $(( now - born )) -gt 3600 ] && rm -rf "$LOCK" 2>/dev/null
  fi
fi
mkdir "$LOCK" 2>/dev/null || exit 0
# Covers only the window before the worker starts; the worker takes over below.
trap 'rm -rf "$LOCK" 2>/dev/null || true' EXIT

# --- install, detached ------------------------------------------------------
# Detached so session start is never blocked by a git clone. The plugin
# becomes active in the NEXT session, which is fine for a one-time setup.
#
# Values arrive as positional arguments rather than being interpolated into the
# worker's source, so each plugin name stays exactly one argument and is never
# re-parsed by the shell.
#
# The worker owns the lock for the whole install and releases it via its own
# EXIT trap (which also fires if a `claude` call fails). The parent therefore
# clears its trap right after launching, or its exit would drop the lock while
# the install was still running.
#
# The worker releases the lock only if it is still the recorded owner. Without
# that check, a worker that had its lock cleared as stale would delete the lock
# of whichever session took over — handing the cache to two writers at once.
#
# `marketplace add` is a no-op once the marketplace is on disk — it prints
# "already on disk" and does NOT pull. So a machine that cloned the marketplace
# before a plugin was published can never see that plugin: every install resolves
# against the stale clone, fails, and the daily retry fails identically forever.
# `marketplace update` is what refreshes the clone, so it runs on every attempt.
# (This is exactly how `performance-audit` stayed invisible after being
# published; everyone had to run the two commands by hand.)
#
# The stamp is cleared when every install succeeds, so a plugin added to the list
# later is not held behind a rate limit earned by an unrelated attempt. A partial
# or failed run keeps it, which is what the limit is for.
nohup bash -c '
  lock=$1; stamp=$2; repo=$3; mkt=$4; shift 4
  cleanup() {
    [ "$(cat "$lock/pid" 2>/dev/null || true)" = "$$" ] && rm -rf "$lock" 2>/dev/null
    return 0
  }
  trap cleanup EXIT
  claude plugin marketplace add "$repo"
  claude plugin marketplace update "$mkt"
  ok=1
  for p in "$@"; do
    claude plugin install "${p}@${mkt}" || ok=0
  done
  [ "$ok" -eq 1 ] && rm -f "$stamp" 2>/dev/null
  exit 0
' _ "$LOCK" "$STAMP" "$MARKETPLACE_REPO" "$MARKETPLACE_NAME" "${PLUGINS[@]}" >/dev/null 2>&1 &

# Record the worker's PID so the next session can tell a live install from a
# dead one. Written by the parent because the worker cannot outrace this.
printf '%s' "$!" > "$LOCK/pid" 2>/dev/null || true

trap - EXIT
exit 0
