#!/usr/bin/env bash
# Backend lint — Ruff + mypy. Usually reached through ./scripts/verify.sh.
#
#   ./scripts/lint.sh                       whole app/ tree
#   ./scripts/lint.sh app/api/tickets.py    only those files (Tier 1 loop check)
#   ./scripts/lint.sh --sync [paths...]     force a dependency sync first
#
# Dependencies are synced only when uv.lock changes, or when the venv is
# missing. The previous unconditional `uv sync` on every invocation was the
# largest fixed cost in the per-change verify loop.
#
# Ruff and mypy both run even if the first one fails, so one pass reports
# everything.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
BACKEND_DIR="${REPO_ROOT}/backend"
STAMP="${BACKEND_DIR}/.venv/.uv-lock-stamp"

if ! command -v uv >/dev/null 2>&1; then
  echo "uv is required to run linting. Install uv and retry." >&2
  exit 1
fi

FORCE_SYNC=0
TARGETS=()
for arg in "$@"; do
  case "${arg}" in
    --sync) FORCE_SYNC=1 ;;
    -*)     echo "lint: unknown option '${arg}'" >&2; exit 2 ;;
    *)      TARGETS+=("${arg}") ;;
  esac
done

if [ "${#TARGETS[@]}" -eq 0 ]; then
  TARGETS=("app")
fi

lock_hash() {
  local lock="${BACKEND_DIR}/uv.lock"
  [ -f "${lock}" ] || return 0
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "${lock}" | cut -d' ' -f1
  elif command -v sha256sum >/dev/null 2>&1; then
    sha256sum "${lock}" | cut -d' ' -f1
  fi
}

needs_sync() {
  [ "${FORCE_SYNC}" -eq 1 ] && return 0
  [ -d "${BACKEND_DIR}/.venv" ] || return 0
  [ "$(lock_hash)" != "$(cat "${STAMP}" 2>/dev/null)" ]
}

if needs_sync; then
  echo "Syncing backend dependencies..."
  if ( cd "${BACKEND_DIR}" && ./build.sh > /dev/null ); then
    # Best-effort: a missing stamp only costs a redundant sync next run.
    { mkdir -p "$(dirname "${STAMP}")" && lock_hash > "${STAMP}"; } 2>/dev/null || true
  else
    echo "Dependency sync failed." >&2
    exit 1
  fi
fi

RC=0

echo "Running Ruff..."
( cd "${BACKEND_DIR}" && uv run ruff check --config ruff.toml "${TARGETS[@]}" ) || RC=1

echo "Running mypy..."
( cd "${BACKEND_DIR}" && uv run mypy --config-file mypy.ini "${TARGETS[@]}" ) || RC=1

if [ "${RC}" -ne 0 ]; then
  echo "Lint checks failed." >&2
  exit "${RC}"
fi

echo "Lint checks completed successfully."
