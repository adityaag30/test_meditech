#!/usr/bin/env bash
# Builds the Docker image from the working tree. The image bakes whatever is at
# the paths listed under "runtime_assets" in app.config: download the current
# ones from this repository's runtime assets in Foundry and place them there first.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
APP_CONFIG="${REPO_ROOT}/app.config"

if [[ "${1:-}" == "fp" || "${1:-}" == "--force-pull" ]]; then
    echo "NOTE: build.sh no longer pulls runtime assets. Download them from Foundry instead."
fi

# Warn (never fail) for each declared runtime asset that is missing or empty.
APP_CONFIG_PATH="$APP_CONFIG" REPO_ROOT="$REPO_ROOT" python3 - <<'PY'
import json, os, pathlib
root = pathlib.Path(os.environ["REPO_ROOT"])
try:
    assets = json.loads(pathlib.Path(os.environ["APP_CONFIG_PATH"]).read_text()).get("runtime_assets") or []
except (FileNotFoundError, json.JSONDecodeError):
    assets = []
for asset in assets if isinstance(assets, list) else []:
    path = root / str(asset).rstrip("/")
    if not path.exists() or (path.is_file() and path.stat().st_size == 0) or (path.is_dir() and not any(path.iterdir())):
        print(f"WARNING: runtime asset {asset} is missing or empty; the image will bake it as is.")
        print(f"         Download it from this repository's runtime assets in Foundry and place it at {asset}.")
PY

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

echo ""
echo "Building Docker image '${IMAGE_NAME}' for project '${PROJECT_NAME}'..."
docker build -t "${IMAGE_NAME}" "${REPO_ROOT}"
echo "Done."
