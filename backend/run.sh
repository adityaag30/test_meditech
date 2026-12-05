#!/usr/bin/env bash
set -euo pipefail

if [ ! -f "pyproject.toml" ]; then
  echo "pyproject.toml not found in $(pwd)" >&2
  exit 1
fi

# A venv records its interpreter path absolutely, so copying or MOVING the project
# leaves `.venv` pointing at a path that no longer exists. `uv sync` does NOT repair
# that — it fails with an obscure "bad interpreter" / "Failed to spawn" error, and
# only for console scripts (mypy, alembic), while standalone binaries like ruff keep
# working. That partial failure is expensive to diagnose, so detect and rebuild.
# `.venv/bin/python` stays a working symlink after a move, so it is NOT a staleness
# signal — the broken part is the console-script wrappers, which bake the ORIGINAL
# absolute path into their shebang. `.venv/bin/activate` records that same path, so
# compare it against where the venv actually lives now.
if [ -f ".venv/bin/activate" ]; then
  recorded="$(sed -n "s/^VIRTUAL_ENV=['\"]\(.*\)['\"]$/\1/p" .venv/bin/activate | head -1)"
  if [ -n "$recorded" ] && [ "$recorded" != "$(pwd)/.venv" ]; then
    echo "backend/.venv was built at $recorded but now lives in $(pwd)/.venv — rebuilding" >&2
    rm -rf .venv
  fi
fi

uv sync --no-dev >/dev/null

# Sync state_schema and dbchangelog triggers (drop existing, update schema, add triggers)
uv run python scripts/sync_state_and_triggers.py || true

uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir app
