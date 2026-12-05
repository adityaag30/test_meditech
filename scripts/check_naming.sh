#!/usr/bin/env bash
# Branch / commit / PR-title naming conventions — ONE regex, three callers.
#
#   ./scripts/check_naming.sh commit .git/COMMIT_EDITMSG   commit-msg hook
#   ./scripts/check_naming.sh branch feat/user-profile     CI + local
#   ./scripts/check_naming.sh pr-title "feat: add ..."     CI
#
# Kept deliberately dependency-free (no commitlint, no node) so the commit-msg
# hook stays instant and works in a fresh clone before `pnpm install`.
#
# Why the PR title matters as much as the commits: `main` is squash-merged, so
# the PR TITLE — not your commits — becomes the permanent commit message.
set -uo pipefail

# The closed set. "etc." cannot be linted, so if you need another type, add it
# here and to AGENTS.md § "Branch, Commit & PR Conventions" in the same change.
TYPES='feat|fix|refactor|chore|docs|test|perf|ci|build|revert'

# Branches that are not feature work and are exempt from the naming rule:
# long-lived trunks, release/hotfix trains, and machine-generated branches
# (dependabot, and GitHub's own "Revert" button, which names them revert-<n>-<x>).
BRANCH_EXEMPT='^(main|master|develop|release/.+|hotfix/.+|dependabot/.+|revert-[0-9]+-.+)$'

# Commit subjects git itself writes. Rejecting these does not improve history,
# it just breaks `git merge`, `git revert`, and `git commit --fixup` — the exact
# "hook that fights the developer" failure this check must not become.
COMMIT_EXEMPT='^(Merge |Revert |fixup! |squash! |amend! )'

SUBJECT_SOFT_LIMIT=72

usage() {
  sed -n '2,9p' "${BASH_SOURCE[0]}" | sed 's/^#\{1\} \{0,1\}//'
}

fail() {
  echo "✗ $1" >&2
  shift
  for line in "$@"; do
    echo "  ${line}" >&2
  done
  exit 1
}

# feat: add user profile page
# feat(api)!: drop legacy ticket payload
check_subject() {
  local subject="$1" label="$2"

  if printf '%s' "${subject}" | grep -Eq "${COMMIT_EXEMPT}"; then
    return 0
  fi

  if ! printf '%s' "${subject}" | grep -Eq "^(${TYPES})(\([a-zA-Z0-9._/-]+\))?!?: .{5,}"; then
    fail "${label} does not follow the convention: \"${subject}\"" \
      "" \
      "Expected:  <type>: <concise description>" \
      "Types:     ${TYPES//|/, }" \
      "Examples:  feat: add user profile page" \
      "           fix(api): return 404 for missing ticket" \
      "           refactor!: drop legacy ticket payload" \
      "" \
      "The description must be at least 5 characters."
  fi

  if [ "${#subject}" -gt "${SUBJECT_SOFT_LIMIT}" ]; then
    # Warning, not a failure: a long-but-correct subject is a style preference,
    # and blocking a commit over it is how hooks get bypassed with --no-verify.
    echo "⚠ ${label} is ${#subject} chars (soft limit ${SUBJECT_SOFT_LIMIT}); consider shortening." >&2
  fi
}

check_branch() {
  local branch="$1"

  if printf '%s' "${branch}" | grep -Eq "${BRANCH_EXEMPT}"; then
    return 0
  fi

  if ! printf '%s' "${branch}" | grep -Eq "^(${TYPES})/[a-zA-Z0-9][a-zA-Z0-9._/-]+$"; then
    fail "branch name does not follow the convention: \"${branch}\"" \
      "" \
      "Expected:  <type>/<short-kebab-summary>" \
      "Types:     ${TYPES//|/, }" \
      "Examples:  feat/user-profile" \
      "           fix/ticket-404" \
      "           chore/PROJ-123-bump-deps"
  fi
}

MODE="${1:-}"
shift || true

case "${MODE}" in
  commit)
    TARGET="${1:-}"
    [ -n "${TARGET}" ] || fail "usage: check_naming.sh commit <message-file|message>"
    # The hook passes a file path; a human debugging passes the string itself.
    if [ -f "${TARGET}" ]; then
      MESSAGE="$(cat "${TARGET}")"
    else
      MESSAGE="${TARGET}"
    fi
    # Comment lines are stripped by git after the hook runs, so a message that is
    # only comments is an abort, not a violation — let git handle it.
    SUBJECT="$(printf '%s\n' "${MESSAGE}" | grep -v '^#' | sed '/./,$!d' | head -n 1)"
    # An empty subject means the developer aborted the commit (git discards it
    # anyway). Return cleanly — a bare `[ -n ... ] && check` here would make the
    # hook exit 1 with no message and look like a mysterious commit failure.
    if [ -n "${SUBJECT}" ]; then
      check_subject "${SUBJECT}" "commit subject"
    fi
    ;;
  branch)
    BRANCH="${1:-}"
    if [ -z "${BRANCH}" ]; then
      BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null)" || \
        fail "no branch given and not inside a git work tree"
    fi
    check_branch "${BRANCH}"
    ;;
  pr-title)
    TITLE="${1:-}"
    [ -n "${TITLE}" ] || fail "usage: check_naming.sh pr-title <title>"
    check_subject "${TITLE}" "PR title"
    ;;
  -h|--help|"")
    usage
    exit 0
    ;;
  *)
    fail "unknown mode '${MODE}'" "" "$(usage)"
    ;;
esac
