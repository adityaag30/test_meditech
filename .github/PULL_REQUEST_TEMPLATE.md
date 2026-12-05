<!--
  PR title must follow the commit convention — it becomes the squash-merge
  commit on main:  <type>: <concise description>     e.g. feat: add user profile page
  Types: feat, fix, refactor, chore, docs, test, perf, ci, build, revert
-->

## Summary

<!-- What changed and why, in prose a reviewer can read cold. Link the task/issue. -->

## Visual proof

<!--
  Required for any user-visible change. Attach here — never commit media into
  the repo.
    * static change (layout, copy, styling)        -> before/after screenshots
    * anything interactive (form, nav, async, CRUD) -> a short recording showing
      the golden path AND one edge case (empty or error state)
  No user-visible change? Say "N/A — no user-visible change" rather than
  deleting this section, so reviewers know it was considered.
-->

## How this was tested

<!-- Name the scenarios you actually exercised, not the ones you intended to. -->

- [ ] `./scripts/verify.sh` (full sweep) passes — zero type or lint errors, FE + BE
- [ ] Definition of Done in `AGENTS.md` walked for this change
- [ ] Anything not verified is stated below

Not verified: <!-- e.g. "perf under seeded volume — not exercised" · or "nothing" -->

## Reviewer notes

<!-- Delete the lines that don't apply. These are the things a reviewer
     otherwise has to discover by reading the whole diff. -->

- Migrations: <!-- new revision? single linear chain confirmed? -->
- New dependencies:
- Config / env vars:
- Breaking API or schema changes:

## Before requesting review

- [ ] Branch follows `<type>/<short-summary>`; PR title follows `<type>: <description>`
- [ ] Touches a CODEOWNERS path (`/docker/`, `/scripts/`, `/grader/`, `/.github/`, or a new root-level file)? Owning reviewer requested now, not at merge time — noted here: <!-- who -->
- [ ] Every CodeRabbit comment resolved: fixed, or replied to with a one-line reason it won't be
