#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
CONFIG_FILE="${REPO_ROOT}/app.config"

usage() {
  cat <<'EOF'
Usage: ./scripts/push_to_ecr.sh [options]

  --run-data-audit            Start the data-integrity audit in the background
  --run-perf-audit            Start the performance audit in the background
  --run-audits                Start both; they run in parallel

Audits are not generated automatically, and a push never waits for one. It
summarises whatever reports the repo holds and ships the image; an audit you
start here lands 35-45 minutes later and informs the next push. Produce a
report with the flags above, with /data-audit or /perf-audit in Claude Code,
or in a terminal with
  bash scripts/audit_background.sh <data|perf>
EOF
}

QUALITY_GATE_ARGS=()
RUN_AUDITS=()
for arg in "$@"; do
  case "$arg" in
    --run-data-audit) RUN_AUDITS+=("data") ;;
    --run-perf-audit) RUN_AUDITS+=("perf") ;;
    --run-audits) RUN_AUDITS+=("data" "perf") ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage >&2; exit 1 ;;
  esac
done

if [ ! -f "$CONFIG_FILE" ]; then
  echo "Missing app.config at $CONFIG_FILE"
  exit 1
fi


# Slack first, so the thread exists before anything can want to post into it.
# The audits generated below finish minutes after this script exits, and they reply
# into this message — so its channel and timestamp are exported, not passed.
#
# Everything here is best-effort: no token, no channel, no network and the push
# carries on unchanged. A deploy that fails because Slack is down is a worse
# outcome than a deploy nobody announced.
SLACK_CHANNEL_ID=""
SLACK_MESSAGE_TS=""

# Resolve the token once, here, and hand it down. audit_slack.py falls back to a
# `gh variable get` when SLACK_BOT_TOKEN is unset, and it is invoked four times in a
# push — four subprocesses, four network round-trips, four independent chances for a
# blip to make this the push nobody hears about. The audits launched below inherit
# the export too, so a report landing 40 minutes later does not go looking again.
if [ -z "${SLACK_BOT_TOKEN:-}" ]; then
  SLACK_BOT_TOKEN="$(python3 "${REPO_ROOT}/scripts/audit_slack.py" token 2>/dev/null || true)"
  case "$SLACK_BOT_TOKEN" in
    xoxb-*) export SLACK_BOT_TOKEN ;;
    *) unset SLACK_BOT_TOKEN ;;
  esac
fi

# stderr went to /dev/null, and the reason went with it. When deploy-start cannot
# post, audit_slack.py explains why on stderr and prints a "--- would post ---"
# block on stdout — and this command substitution eats stdout. Both disappeared, so
# a push that announced nothing looked exactly like a push that announced fine, and
# the only way to find out which you had was to go and read a script.
SLACK_ERR="$(mktemp)"
# `|| true` because `set -e` aborts the whole script on a failed assignment, and
# audit_slack.py can still exit non-zero the few ways its catch-all does not cover:
# argparse, an import error, no python3 on PATH. Losing a deploy to the notifier is
# the one outcome every comment in that file says must never happen.
SLACK_START="$(python3 "${REPO_ROOT}/scripts/audit_slack.py" deploy-start \
  --status "🔄 Deployment started" 2>"$SLACK_ERR" | tail -1 || true)"
case "$SLACK_START" in
  [A-Z]*\ [0-9]*)
    SLACK_CHANNEL_ID="${SLACK_START%% *}"
    SLACK_MESSAGE_TS="${SLACK_START##* }"
    export SLACK_CHANNEL_ID SLACK_MESSAGE_TS
    echo "Slack thread opened (${SLACK_CHANNEL_ID})"
    ;;
  *)
    # Every slack_status below is a no-op without a message ts, so these lines are
    # the only warning that this push is invisible in the channel.
    # `|| true` again: grep exits 1 on no match, and an empty stderr file is the
    # normal case when the notifier died before it could explain itself.
    SLACK_WHY="$(grep -v '^[[:space:]]*$' "$SLACK_ERR" 2>/dev/null | tail -1 || true)"
    mkdir -p "${REPO_ROOT}/.audit-cache" 2>/dev/null || true
    mv "$SLACK_ERR" "${REPO_ROOT}/.audit-cache/slack-last-error.log" 2>/dev/null || true
    echo "Slack: not announcing this push — ${SLACK_WHY:-no reason reported}"
    echo "       full output: .audit-cache/slack-last-error.log"
    echo "       the deploy itself is unaffected; nothing below reaches Slack."
    ;;
esac
rm -f "$SLACK_ERR"

slack_status() {
  # Only ever edit the message this run opened. deploy-update falls back to the
  # thread ref on disk when nothing is exported, which is right for a detached audit
  # replying into its own thread — and wrong here: if Slack was unreachable at
  # deploy-start, that ref belongs to a *previous* push, and every status below would
  # rewrite yesterday's message with today's steps.
  [ -n "${SLACK_MESSAGE_TS}" ] || return 0
  python3 "${REPO_ROOT}/scripts/audit_slack.py" deploy-update \
    --status "$1" --version "${2:-Pending}" --image "${3:-Pending}" >/dev/null 2>&1 || true
}

# The message is edited in place as the deploy moves, which means an early exit
# leaves it asserting a step that stopped happening — "Building & pushing" forever,
# for a build that died minutes ago. A status nobody can trust is worse than none,
# so the last word is always written from a trap: whatever ends this script,
# something truthful goes out.
DEPLOY_OK=false
CURRENT_STEP="starting"
step_is() { CURRENT_STEP="$1"; }

on_exit() {
  local code=$?
  if [ "$DEPLOY_OK" = false ]; then
    if [ "$code" -eq 0 ]; then
      slack_status "⚠️ Stopped during ${CURRENT_STEP}" \
        "${next_version:-Pending}" "${IMAGE_URI:-Pending}"
    else
      slack_status ":notlikethis: Failed during ${CURRENT_STEP} (exit ${code})" \
        "${next_version:-Pending}" "${IMAGE_URI:-Pending}"
    fi
  fi
  return "$code"
}
trap on_exit EXIT

on_interrupt() {
  # Impatient people press Ctrl-C twice. The second one would land on the python3
  # this handler is about to spawn, killing the very update that makes the message
  # truthful — and `|| true` would swallow it, leaving Slack asserting a step that
  # stopped happening. Deaf for the few hundred ms it takes to write the last word.
  trap '' INT TERM
  DEPLOY_OK=true   # the trap below would otherwise call it a failure
  slack_status "🛑 Cancelled during ${CURRENT_STEP}" \
    "${next_version:-Pending}" "${IMAGE_URI:-Pending}"
  exit 130
}
trap on_interrupt INT TERM

# Launch what was asked for, then get out of the way. This used to block until
# both audits finished — 40 minutes of a frozen terminal for a push that was never
# going to be gated on the result anyway. The reports land when they land: the
# runner files each one as the next version and posts it to this deploy thread, so
# the audit informs the *next* push rather than holding this one hostage.
if [ "${#RUN_AUDITS[@]}" -gt 0 ]; then
  step_is "launching the requested audits"
  mkdir -p "${REPO_ROOT}/.audit-cache/background"
  # For audit_already_running. audit_background.sh is the authoritative guard — two
  # runs of one audit write the same staging file and interleave into a corrupt
  # report — but it enforces that in a detached process whose output goes to a log
  # nobody is watching. So this announced "Started 1 audit(s)" for a run that had
  # already refused itself and exited. Ask the same question here, before claiming
  # anything, so the terminal reports what actually happened.
  # shellcheck source=scripts/lib/audit_common.sh
  . "${REPO_ROOT}/scripts/lib/audit_common.sh"
  LAUNCHED=()
  ALREADY=()
  for which in "${RUN_AUDITS[@]}"; do
    if audit_already_running "$which"; then
      ALREADY+=("$which")
      continue
    fi
    # setsid where available, so the audit survives this shell exiting and a closed
    # terminal. Without it the push finishing would orphan and kill a 40-minute run.
    if command -v setsid >/dev/null 2>&1; then
      setsid nohup bash "${REPO_ROOT}/scripts/audit_background.sh" "$which" \
        >/dev/null 2>&1 < /dev/null &
    else
      nohup bash "${REPO_ROOT}/scripts/audit_background.sh" "$which" \
        >/dev/null 2>&1 < /dev/null &
      disown 2>/dev/null || true
    fi
    LAUNCHED+=("$which")
  done
  echo
  for which in ${ALREADY[@]+"${ALREADY[@]}"}; do
    echo "  The ${which} audit is already running — not starting a second one."
    echo "    watch:  tail -f .audit-cache/background/${which}.log"
    echo "    stop:   bash scripts/audit_stop.sh ${which}"
    echo
  done
  if [ "${#LAUNCHED[@]}" -gt 0 ]; then
    echo "  Started ${#LAUNCHED[@]} audit(s) in the background — 35-45 minutes each."
    echo "  They run in parallel and this push carries on without waiting."
    echo
    echo "  Watch progress in another terminal:"
    for which in "${LAUNCHED[@]}"; do
      echo "    tail -f .audit-cache/background/${which}.log"
    done
    echo
    echo "  Stop them with:  bash scripts/audit_stop.sh          (or one: ... audit_stop.sh data)"
    echo
    echo "  Each report is filed under audit/ and posted to Slack when it lands."
    echo "  The scores below are whatever exists right now, not the run just started."
    echo
  fi
fi

# Summarise what the repo holds. Reports only — the push is never gated on the
# result. A low score or a missing report is information for the channel, not a
# reason to stop a deploy.
bash "${REPO_ROOT}/scripts/ecr_quality_gate.sh" ${QUALITY_GATE_ARGS[@]+"${QUALITY_GATE_ARGS[@]}"} || true
step_is "the audit summary"
slack_status ":arrows_counterclockwise: Audits summarised · building"

CONFIG_OUTPUT=$(python3 - "$CONFIG_FILE" <<'PY'
import json, sys, pathlib
config_path = pathlib.Path(sys.argv[1])
data = json.loads(config_path.read_text())
for key in ("aws_account_id", "aws_region", "ecr_repository", "current_version"):
    print(data.get(key, ""))
PY
)

AWS_ACCOUNT_ID=$(echo "$CONFIG_OUTPUT" | sed -n '1p')
AWS_REGION=$(echo "$CONFIG_OUTPUT" | sed -n '2p')
ECR_REPO=$(echo "$CONFIG_OUTPUT" | sed -n '3p')
CURRENT_VERSION=$(echo "$CONFIG_OUTPUT" | sed -n '4p')
CURRENT_VERSION="${CURRENT_VERSION:-0.0.0}"

prompt_for_value() {
  local var_name=$1
  local prompt=$2
  local secret=${3:-false}
  if [ "$secret" = true ]; then
    read -srp "$prompt" value
    echo
  else
    read -rp "$prompt" value
  fi
  echo "$value"
}

if [ -z "$AWS_ACCOUNT_ID" ]; then
  AWS_ACCOUNT_ID=$(prompt_for_value "aws_account_id" "Enter AWS account ID: ")
fi
if [ -z "$AWS_REGION" ]; then
  AWS_REGION=$(prompt_for_value "aws_region" "Enter AWS region: ")
fi
if [ -z "$ECR_REPO" ]; then
  ECR_REPO=$(prompt_for_value "ecr_repository" "Enter ECR repository name: ")
fi

if [ -z "${AWS_ACCESS_KEY_ID:-}" ]; then
  AWS_ACCESS_KEY_ID=$(prompt_for_value "AWS_ACCESS_KEY_ID" "AWS_ACCESS_KEY_ID not found. Enter value: ")
  export AWS_ACCESS_KEY_ID
fi
if [ -z "${AWS_SECRET_ACCESS_KEY:-}" ]; then
  AWS_SECRET_ACCESS_KEY=$(prompt_for_value "AWS_SECRET_ACCESS_KEY" "AWS_SECRET_ACCESS_KEY not found. Enter value: " true)
  export AWS_SECRET_ACCESS_KEY
fi

REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

step_is "AWS authentication"
echo "Authenticating with ECR"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$REGISTRY"

# Create ECR repository if it doesn't exist
REPO_EXISTS=false
step_is "repository validation"
echo "Checking if ECR repository exists..."
if ! aws ecr describe-repositories --repository-names "$ECR_REPO" --region "$AWS_REGION" &> /dev/null; then
  echo "Creating ECR repository $ECR_REPO..."
  aws ecr create-repository --repository-name "$ECR_REPO" --region "$AWS_REGION"
  REPO_EXISTS=false
else
  echo "ECR repository $ECR_REPO already exists"
  REPO_EXISTS=true
fi

PROD_ACCOUNT_ID="616580903603"
if [ "$AWS_ACCOUNT_ID" = "$PROD_ACCOUNT_ID" ]; then
  # ponytail: account owns the repo already — cross-account pull policy is a no-op, skip it.
  echo "Push account is the prod account; skipping redundant cross-account pull policy"
else
  echo "Setting repository policy to allow prod account pull..."
  aws ecr set-repository-policy \
    --region "$AWS_REGION" \
    --repository-name "$ECR_REPO" \
    --policy-text "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"AllowProdAccountPull\",\"Effect\":\"Allow\",\"Principal\":{\"AWS\":\"arn:aws:iam::${PROD_ACCOUNT_ID}:root\"},\"Action\":[\"ecr:GetDownloadUrlForLayer\",\"ecr:BatchGetImage\",\"ecr:BatchCheckLayerAvailability\"]}]}"
fi

# Determine next version
# For new repositories or if no images exist, use config file version
# For existing repositories, try to get the highest version tag from ECR
BASE_VERSION=$(python3 - "$CONFIG_FILE" <<'PY'
import json, sys, pathlib
config_path = pathlib.Path(sys.argv[1])
data = json.loads(config_path.read_text())
current = data.get("current_version") or "0.0.0"
print(current)
PY
)

if [ "$REPO_EXISTS" = true ]; then
  # Try to get all image tags and find the highest version tag
  # This handles the case where repository exists but might be empty
  IMAGE_TAGS=$(aws ecr list-images \
    --repository-name "$ECR_REPO" \
    --region "$AWS_REGION" \
    --query 'imageIds[?imageTag!=`null`].imageTag' \
    --output text 2>/dev/null || echo "")
  
  if [ -n "$IMAGE_TAGS" ]; then
    # Filter for version-like tags (X.Y.Z format) and find highest
    HIGHEST_TAG=$(echo "$IMAGE_TAGS" | tr '\t' '\n' | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || echo "")
    
    if [ -n "$HIGHEST_TAG" ]; then
      echo "Found highest version tag in ECR: $HIGHEST_TAG"
      BASE_VERSION="$HIGHEST_TAG"
    else
      echo "No version tags found in ECR, using config version: $BASE_VERSION"
    fi
  else
    echo "Repository exists but has no images, using config version: $BASE_VERSION"
  fi
else
  echo "New repository, using config version: $BASE_VERSION"
fi

# Calculate next version by incrementing patch
next_version=$(python3 - "$BASE_VERSION" <<'PY'
import sys
current = sys.argv[1] if len(sys.argv) > 1 else "0.0.0"
parts = current.split(".")
while len(parts) < 3:
    parts.append("0")
major, minor, patch = parts[:3]
try:
    patch_num = int(patch)
except ValueError:
    patch_num = 0
new_version = f"{major}.{minor}.{patch_num + 1}"
print(new_version)
PY
)

IMAGE_URI="${REGISTRY}/${ECR_REPO}:${next_version}"
IMAGE_URI_LATEST="${REGISTRY}/${ECR_REPO}:latest"

# Setup buildx builder if needed
step_is "the docker build"
echo "Setting up multi-platform builder..."
docker buildx create --use --name multiplatform-builder 2>/dev/null || true
docker buildx inspect --bootstrap

slack_status "🔄 Building & pushing" "$next_version" "$IMAGE_URI"
echo "Building and pushing image ${IMAGE_URI} (also tagging as latest)"
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -f "${REPO_ROOT}/Dockerfile" \
  -t "$IMAGE_URI" \
  -t "$IMAGE_URI_LATEST" \
  --push \
  "$REPO_ROOT"

step_is "the config update"
python3 - "$CONFIG_FILE" "$AWS_ACCOUNT_ID" "$AWS_REGION" "$ECR_REPO" "$next_version" <<'PY'
import json, pathlib, sys
config_path = pathlib.Path(sys.argv[1])
data = json.loads(config_path.read_text())
data["aws_account_id"] = sys.argv[2]
data["aws_region"] = sys.argv[3]
data["ecr_repository"] = sys.argv[4]
data["current_version"] = sys.argv[5]
config_path.write_text(json.dumps(data, indent=2) + "\n")
print(f"Updated {config_path} to version {sys.argv[5]}")
PY

DEPLOY_OK=true
slack_status ":success-kid: Pushed to ECR" "$next_version" "$IMAGE_URI"
echo "Push complete. New version: ${next_version}"
