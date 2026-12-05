#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
APP_CONFIG="${REPO_ROOT}/app.config"
DEV_MODE=0
DEV_PIDS=()

usage() {
  cat <<'EOF'
Usage: ./run.sh [--dev]

Options:
  --dev        Run frontend and backend in dev mode with HMR enabled
  -h, --help   Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dev)
      DEV_MODE=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

PROJECT_INFO=$(APP_CONFIG_PATH="$APP_CONFIG" python3 - <<'PY'
import json, os, pathlib, re
config_path = pathlib.Path(os.environ.get("APP_CONFIG_PATH", "app.config"))
try:
    data = json.loads(config_path.read_text())
except (FileNotFoundError, json.JSONDecodeError):
    data = {}
name = data.get("project_name") or "rl-env"
slug = re.sub(r"[^a-z0-9_.-]+", "-", name.lower()).strip("-") or "rl-env"
print(f"{name}::{slug}")
PY
)
PROJECT_NAME="${PROJECT_INFO%%::*}"
PROJECT_SLUG="${PROJECT_INFO##*::}"
IMAGE_NAME="${PROJECT_SLUG}:latest"
CONTAINER_NAME="${PROJECT_SLUG}"

run_prod() {
  command -v docker >/dev/null 2>&1 || {
    echo "Docker is required to run this project. Please install Docker and try again." >&2
    exit 1
  }

  if ! docker image inspect "${IMAGE_NAME}" >/dev/null 2>&1; then
    echo "Docker image '${IMAGE_NAME}' not found. Run ./build.sh first." >&2
    exit 1
  fi

  echo "Ensuring container '${CONTAINER_NAME}' is not running..."
  docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true

  cleanup_prod() {
    docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
  }
  trap cleanup_prod INT TERM EXIT

  echo "Running '${CONTAINER_NAME}' from image '${IMAGE_NAME}' (project: ${PROJECT_NAME})..."
  docker run --rm --name "${CONTAINER_NAME}" -p 80:80 "${IMAGE_NAME}"
}

run_dev() {
  command -v uv >/dev/null 2>&1 || {
    echo "uv is required for backend development mode. Install uv and try again." >&2
    exit 1
  }
  command -v pnpm >/dev/null 2>&1 || {
    echo "pnpm is required for frontend development mode. Install pnpm and try again." >&2
    exit 1
  }

  echo "Running project '${PROJECT_NAME}' in dev mode (HMR enabled)..."
  ( cd "${REPO_ROOT}/backend" && uv run python scripts/sync_state_and_triggers.py ) || true

  # Start both dev servers' clock at config.yaml's reference_current_timestamp
  # (surfaced as RL_ENV_CURRENT_DATE, honored by backend Settings.current_date and the
  # frontend's Date override). Empty => real system time. Honors a pre-set value.
  if [ -z "${RL_ENV_CURRENT_DATE:-}" ]; then
    REF_TS="$(cd "${REPO_ROOT}/backend" && uv run python -c \
      "from app.runtime_config import cfg_reference_timestamp; print(cfg_reference_timestamp())" 2>/dev/null || true)"
    if [ -n "${REF_TS}" ]; then
      export RL_ENV_CURRENT_DATE="${REF_TS}"
      echo "Clock starts at ${REF_TS} (from config.yaml)"
    fi
  fi
  # Shared by both servers and kept across uvicorn's reloads.
  export RL_ENV_CLOCK_STARTED_AT="${RL_ENV_CLOCK_STARTED_AT:-$(date +%s)}"

  echo "Starting backend dev server (uvicorn --reload)..."
  (
    cd "${REPO_ROOT}/backend"
    ./run.sh
  ) &
  DEV_PIDS+=($!)

  echo "Starting frontend dev server (pnpm dev)..."
  (
    cd "${REPO_ROOT}/frontend"
    ./run.sh
  ) &
  DEV_PIDS+=($!)

  cleanup_dev() {
    echo -e "\nStopping dev servers..."
    for pid in "${DEV_PIDS[@]}"; do
      if kill -0 "$pid" >/dev/null 2>&1; then
        kill "$pid" >/dev/null 2>&1 || true
        wait "$pid" >/dev/null 2>&1 || true
      fi
    done
  }
  trap cleanup_dev INT TERM EXIT

  wait "${DEV_PIDS[@]}"
}

if [[ "${DEV_MODE}" -eq 1 ]]; then
  run_dev
else
  run_prod
fi
