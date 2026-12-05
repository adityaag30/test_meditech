#!/usr/bin/env bash
# Show what audit reports this repo holds, before an ECR push.
#
# This used to decide things: freshness windows, a code fingerprint, diff scoping,
# whether to launch an audit, whether to block the push. All of it assumed the gate
# should work out *when* an audit runs.
#
# It no longer does. Reports are produced deliberately — a dev runs them before
# pushing, or on demand — so a push has nothing to decide. It prints the summary and
# ships the image. A missing report is worth saying loudly; it is not worth stopping
# for, and it never was: the old blocking behaviour is what people routed around
# with skip flags, which made the gate optional and silent at the same time.
#
# Exit is always 0. Nothing here can fail a deploy.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"

WHICH=()

usage() {
  cat <<'EOF'
Usage: bash scripts/ecr_quality_gate.sh [options]

  --audit data           Summarise only the data-integrity report
  --audit perf           Summarise only the performance report

With no --audit, both are summarised. Audits are not run from here; produce them
with /data-audit and /perf-audit, or:

  bash scripts/audit_background.sh data
  bash scripts/audit_background.sh perf
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --audit)
      shift
      case "${1:-}" in
        data|perf) WHICH+=("$1") ;;
        *) echo "--audit takes data or perf" >&2; exit 1 ;;
      esac
      ;;
    --audit=*) WHICH+=("${1#*=}") ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
  shift
done

ARGS=()
for w in ${WHICH[@]+"${WHICH[@]}"}; do
  ARGS+=(--audit "$w")
done

python3 "${REPO_ROOT}/scripts/audit_report.py" ${ARGS[@]+"${ARGS[@]}"}

exit 0
