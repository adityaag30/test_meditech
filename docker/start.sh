#!/usr/bin/env bash
set -euo pipefail

# Run configuration readers from the backend directory. Importing app.runtime_config
# validates YAML without constructing the application or running migrations.
# Keep the separate cfg_* reads: CSync traces them to their exported variables.
cd /app/backend

# Fail fast on a malformed / schema-invalid config.yaml BEFORE anything below
# derives values from it. The per-derivation readers are deliberately tolerant
# (and wrapped in `|| true`), so without this gate a bad config would silently
# fall back to defaults/baked-DB instead of the documented fail-fast. A MISSING
# config is allowed (load_config returns {} -> built-in defaults); only a present
# but invalid config exits non-zero here, printing the schema errors.
if ! PYTHONPATH=/app/backend /app/backend/.venv/bin/python -c \
    'from app.runtime_config import load_config; load_config()'; then
    echo "[start.sh] config.yaml failed schema validation; refusing to start" >&2
    exit 1
fi

# Public base URL of the running app. Exported (not just defaulted) so every
# child process supervisord launches — backend, frontend, MCP — inherits the
# same value and composes identical absolute URLs (see Settings.app_url and
# app/url_builder.py). Same priority as Settings.app_url: an orchestrator's
# APP_URL / RL_ENV_APP_URL (e.g. a persona release's public host), then
# config.yaml's apps.<app>.app_url, then the image's nginx runtime on port 80.
CONFIG_APP_URL="$(PYTHONPATH=/app/backend /app/backend/.venv/bin/python -c \
    "from app.runtime_config import cfg_app_url; print(cfg_app_url('http://localhost:80'))" 2>/dev/null || true)"
export APP_URL="${APP_URL:-${RL_ENV_APP_URL:-${CONFIG_APP_URL:-http://localhost:80}}}"

# One clock for EVERY supervised process (backend, MCP, and the frontend).
# config.yaml's apps.<app>.reference_current_timestamp is read via the single
# config reader and surfaced as RL_ENV_CURRENT_DATE, which both the backend
# (Settings.current_date) and the frontend's Date override honor — time starts
# there and runs from there. Empty => real system time.
if [ -z "${RL_ENV_CURRENT_DATE:-}" ]; then
    REF_TS="$(PYTHONPATH=/app/backend /app/backend/.venv/bin/python -c \
        "from app.runtime_config import cfg_reference_timestamp; print(cfg_reference_timestamp())" 2>/dev/null || true)"
    if [ -n "${REF_TS}" ]; then
        export RL_ENV_CURRENT_DATE="${REF_TS}"
        echo "[start.sh] clock starts at ${REF_TS} (from config.yaml)"
    fi
fi
# One clock start per container: exported to supervised processes, and in the
# clock file for one started without it (docker exec).
export RL_ENV_CLOCK_STARTED_AT="${RL_ENV_CLOCK_STARTED_AT:-$(date +%s)}"
CLOCK_FILE="${RL_ENV_CLOCK_FILE:-/tmp/rl-env-clock-started-at}"
{ printf '%s\n' "${RL_ENV_CLOCK_STARTED_AT}" > "${CLOCK_FILE}.$$" \
    && mv -f "${CLOCK_FILE}.$$" "${CLOCK_FILE}"; } 2>/dev/null || true

# Mirrors pydantic Settings.database_path: env override flows through to all
# engines, so start.sh has to read the same var to keep the seed copy and the
# alembic stamp in sync with what the backend will open.
DB_PATH="${RL_ENV_DATABASE_PATH:-/app/backend/data/data.db}"
mkdir -p "$(dirname "${DB_PATH}")"

# Allow the seed DB to be declared in config.yaml (database_seed) in addition to
# the RL_ENV_DATABASE_SEED env var. Env wins when set; otherwise fall back to the
# config value. Empty in both -> the image-baked DB is used (the flow below is
# unchanged, including its existence/SQLite/users-table validation and fail-fast).
if [ -z "${RL_ENV_DATABASE_SEED:-}" ]; then
    CFG_SEED="$(PYTHONPATH=/app/backend /app/backend/.venv/bin/python -c \
        'from app.runtime_config import cfg_database_seed; print(cfg_database_seed())' 2>/dev/null || true)"
    if [ -n "${CFG_SEED}" ]; then
        export RL_ENV_DATABASE_SEED="${CFG_SEED}"
        echo "[start.sh] seed DB from config.yaml: ${CFG_SEED}"
    fi
fi

# Setting RL_ENV_DATABASE_SEED tells the runtime "I'm launching against a
# specific seed DB at this path." It must exist, must be a valid SQLite DB
# with a users table, and must copy successfully — anything else is a hard
# exit so an orchestrator can detect a misconfigured launch instead of
# silently degrading to the image-baked DB.
# Unset/empty = no seeding, use the image-baked DB.
if [ -n "${RL_ENV_DATABASE_SEED:-}" ]; then
    SEED_PATH="${RL_ENV_DATABASE_SEED}"

    if [ ! -f "${SEED_PATH}" ]; then
        echo "RL_ENV_DATABASE_SEED is set to ${SEED_PATH} but the file does not exist; refusing to start" >&2
        exit 1
    fi

    SEED_STATUS=$(/app/backend/.venv/bin/python -c "
import sqlite3
try:
    conn = sqlite3.connect('${SEED_PATH}')
    tables = {r[0] for r in conn.execute(\"SELECT name FROM sqlite_master WHERE type='table'\").fetchall()}
    conn.close()
    print('ok' if 'users' in tables else 'missing_users_table')
except sqlite3.DatabaseError:
    print('not_sqlite')
")
    if [ "${SEED_STATUS}" != "ok" ]; then
        echo "Seed at ${SEED_PATH} is invalid (${SEED_STATUS}); refusing to start" >&2
        exit 1
    fi

    echo "Seeding ${DB_PATH} from ${SEED_PATH}"
    if ! cp "${SEED_PATH}" "${DB_PATH}"; then
        echo "Failed to copy seed from ${SEED_PATH} to ${DB_PATH}; refusing to start" >&2
        exit 1
    fi
    chmod u+w "${DB_PATH}"
else
    echo "RL_ENV_DATABASE_SEED is unset; using image-baked DB at ${DB_PATH}"
fi

# Sync state_schema and dbchangelog triggers (drop existing, update schema, add triggers)
# Initialize explicitly after database preparation so the schema includes migrated tables.
PYTHONPATH=/app/backend /app/backend/.venv/bin/python -c 'import app.main'
cd /app/backend && /app/backend/.venv/bin/python scripts/sync_state_and_triggers.py || true

# ── Control-hub: the backend registers itself (app/services/hub_sync.py) ─────

# Start Supervisor (which manages uvicorn, next, and MCP)
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisor.conf
