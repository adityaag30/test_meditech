#!/usr/bin/env bash
# Verification entry point — see AGENTS.md § "Validation (tiered)".
#
#   ./scripts/verify.sh --changed   Tier 1 loop check. Lints only the files you
#                                   touched; runs the project type-check only if
#                                   a frontend source actually changed. Seconds.
#                                   This is the edit-loop check and the
#                                   pre-commit hook.
#   ./scripts/verify.sh             Tier 2 full sweep. Whole-repo frontend
#                                   type-check + lint, backend ruff + mypy. On
#                                   demand, and before a push or PR.
#   ./scripts/verify.sh --sync      Refresh backend dependencies first. Normally
#                                   they are synced only when uv.lock changes.
#
# Every step runs even if an earlier one failed, so one pass reports everything.
# Exits non-zero if any step failed.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
FRONTEND_DIR="${REPO_ROOT}/frontend"

MODE="full"
SYNC_ARGS=()
FAILED=()
SKIPPED=()

usage() {
  sed -n '2,16p' "${BASH_SOURCE[0]}" | sed 's/^#\{1\} \{0,1\}//'
}

for arg in "$@"; do
  case "${arg}" in
    --changed|--quick) MODE="changed" ;;
    --sync)            SYNC_ARGS=(--sync) ;;
    -h|--help)         usage; exit 0 ;;
    *) echo "verify: unknown option '${arg}'" >&2; usage >&2; exit 2 ;;
  esac
done

run_step() {
  local label="$1"
  shift
  echo
  echo "──► ${label}"
  if ! "$@"; then
    FAILED+=("${label}")
  fi
}

# Files changed against HEAD, plus staged and untracked ones. Returns non-zero
# when there is no work tree to ask, so the caller can fall back to the full
# sweep instead of silently checking nothing.
changed_files() {
  git -C "${REPO_ROOT}" rev-parse --is-inside-work-tree >/dev/null 2>&1 || return 1
  local base=()
  if git -C "${REPO_ROOT}" rev-parse --verify -q HEAD >/dev/null; then
    base=(HEAD)
  fi
  {
    git -C "${REPO_ROOT}" diff --name-only --diff-filter=ACMR ${base+"${base[@]}"} --
    git -C "${REPO_ROOT}" diff --cached --name-only --diff-filter=ACMR --
    git -C "${REPO_ROOT}" ls-files --others --exclude-standard
  } | sort -u
}

if [ "${MODE}" = "changed" ]; then
  if ! CHANGED_RAW="$(changed_files)"; then
    echo "verify: no git work tree here — falling back to the full sweep."
    MODE="full"
  fi
fi

if [ "${MODE}" = "changed" ]; then
  # Frontend paths stay relative to frontend/ (eslint runs with that cwd);
  # backend paths go absolute so lint.sh can cd into backend/ freely.
  CHANGED=()
  FRONTEND_FILES=()
  BACKEND_FILES=()
  FRONTEND_TYPED=0
  while IFS= read -r file; do
    [ -n "${file}" ] || continue
    [ -f "${REPO_ROOT}/${file}" ] || continue
    CHANGED+=("${file}")
    case "${file}" in
      frontend/*)
        relative="${file#frontend/}"
        case "${relative}" in
          *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx|*.mjs|*.cjs|*.vue|*.svelte|*.gts|*.gjs)
            FRONTEND_FILES+=("${relative}")
            FRONTEND_TYPED=1
            ;;
          *.hbs)
            FRONTEND_TYPED=1
            ;;
        esac
        ;;
      backend/*.py)
        BACKEND_FILES+=("${REPO_ROOT}/${file}")
        ;;
    esac
  done <<< "${CHANGED_RAW}"

  echo "verify: loop check — ${#CHANGED[@]} changed file(s)"

  if [ ! -d "${FRONTEND_DIR}" ]; then
    SKIPPED+=("frontend — no frontend/ directory")
  else
    if [ "${#FRONTEND_FILES[@]}" -gt 0 ]; then
      run_step "frontend lint (${#FRONTEND_FILES[@]} file(s))" \
        pnpm -C "${FRONTEND_DIR}" exec eslint "${FRONTEND_FILES[@]}"
    else
      SKIPPED+=("frontend lint — no frontend sources changed")
    fi
    # No type-checker here scopes to a file list: types are a whole-project
    # property. Incremental caching keeps a warm run to a few seconds, so this
    # runs whenever a frontend source changed and is skipped otherwise.
    if [ "${FRONTEND_TYPED}" -eq 1 ]; then
      run_step "frontend type-check (project-wide, incremental)" \
        pnpm -C "${FRONTEND_DIR}" type-check
    else
      SKIPPED+=("frontend type-check — no typed frontend sources changed")
    fi
  fi

  if [ "${#BACKEND_FILES[@]}" -gt 0 ]; then
    run_step "backend ruff + mypy (${#BACKEND_FILES[@]} file(s))" \
      "${REPO_ROOT}/scripts/lint.sh" ${SYNC_ARGS+"${SYNC_ARGS[@]}"} "${BACKEND_FILES[@]}"
  else
    SKIPPED+=("backend ruff + mypy — no backend sources changed")
  fi
else
  if [ -d "${FRONTEND_DIR}" ]; then
    run_step "frontend type-check" pnpm -C "${FRONTEND_DIR}" type-check
    run_step "frontend lint" pnpm -C "${FRONTEND_DIR}" lint
  else
    SKIPPED+=("frontend — no frontend/ directory")
  fi
  run_step "backend ruff + mypy" "${REPO_ROOT}/scripts/lint.sh" ${SYNC_ARGS+"${SYNC_ARGS[@]}"}
  # After lint.sh, which is what guarantees a synced backend venv.
  run_step "alembic single-head check" "${REPO_ROOT}/scripts/check_migrations.sh"
  run_step "backend startup regressions" env PYTHONPATH="${REPO_ROOT}/backend:${REPO_ROOT}" \
    uv run --project "${REPO_ROOT}/backend" \
    python -m unittest discover -s "${REPO_ROOT}/backend/tests" -p 'test_*.py' -v
fi

echo
if [ "${#SKIPPED[@]}" -gt 0 ]; then
  for note in "${SKIPPED[@]}"; do
    echo "  ○ skipped: ${note}"
  done
fi

if [ "${#FAILED[@]}" -gt 0 ]; then
  echo "✗ verify failed: ${FAILED[*]}"
  exit 1
fi

if [ "${MODE}" = "changed" ]; then
  echo "✓ loop check passed — run ./scripts/verify.sh for the full sweep before pushing"
else
  echo "✓ all checks passed"
fi
