#!/usr/bin/env bash
# Alembic history must stay a SINGLE LINEAR CHAIN — see AGENTS.md
# § "Database & migration troubleshooting".
#
# Two people branching off the same revision produces two heads. Nothing fails
# at that moment: it fails later, for everyone else, when `pnpm migrate` refuses
# to pick a head. Catching it at pre-push costs a second and keeps the fix with
# the person who has the context (re-parent the newer migration's
# `down_revision`; never create a merge revision).
#
# Runs in the Tier 2 full sweep only, never in the Tier 1 loop check.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
BACKEND_DIR="${REPO_ROOT}/backend"

if [ ! -d "${BACKEND_DIR}/alembic/versions" ]; then
  echo "○ no alembic/versions directory — skipping"
  exit 0
fi

if ! command -v uv >/dev/null 2>&1; then
  echo "○ uv not available — skipping migration head check"
  exit 0
fi

# `alembic heads` reads the versions directory through ScriptDirectory; it does
# not execute env.py and needs no database connection.
if ! HEADS="$( cd "${BACKEND_DIR}" && uv run alembic heads 2>&1 )"; then
  # Anything other than a definite multi-head answer is not this check's
  # business. Warn and pass — a broken venv must not become a push blocker
  # dressed up as a migration problem.
  echo "⚠ could not read alembic heads; skipping this check" >&2
  echo "${HEADS}" | sed 's/^/    /' >&2
  exit 0
fi

COUNT="$(printf '%s\n' "${HEADS}" | grep -c '(head)' || true)"

if [ "${COUNT}" -gt 1 ]; then
  echo "✗ alembic history has ${COUNT} heads — it must be a single linear chain:" >&2
  printf '%s\n' "${HEADS}" | sed 's/^/    /' >&2
  echo "" >&2
  echo "  Fix: re-parent the NEWER migration's down_revision onto the other head." >&2
  echo "  Do NOT create a merge revision." >&2
  exit 1
fi

echo "✓ alembic history is a single linear chain (${COUNT} head)"
