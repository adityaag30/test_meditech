---
description: Run validation on demand. Bare = the Tier 2 full sweep (whole-repo type-check + lint + ruff + mypy). Add `deep` for the Tier 3 passes — CRUD lifecycle, visual + a11y, perf proof, data-integrity round-trip — or name specific ones. This is the explicit handle for the checks AGENTS.md deliberately keeps out of the edit loop.
---

Follow AGENTS.md's **Public app output and seed data** policy for UI/API output and
new API/schema/storage/MCP names. Use product meaning, preserve legitimate product
terms and existing contracts, and keep gap/source/deviation notes in `docs/` only.


You are running **/validate**. The developer is asking for validation *now*.
Everything below is opt-in by design: AGENTS.md § *Validation (tiered)* keeps
these out of the per-change loop precisely so they can be requested here.

`$ARGUMENTS` selects the scope. Parse it loosely:

| Argument | Scope |
|---|---|
| *(empty)* | Tier 2 only — the full sweep |
| `deep` / `all` | Tier 2, then every Tier 3 pass relevant to what changed |
| `crud`, `visual`, `a11y`, `perf`, `data` | Tier 2, then just the named pass(es) |
| `audit` | Tier 2, then the `data-audit` and/or `perf-audit` skills |

---

## Step 1 — Full sweep (always)

```bash
./scripts/verify.sh
```

Fix what it reports before going further; a Tier 3 pass over code that does not
type-check wastes the developer's time. If failures are outside the scope of
recent work, say so and ask before fixing.

## Step 2 — Scope the deep passes

Stop here if `$ARGUMENTS` was empty. Report the sweep result and note which Tier
3 passes were *not* run, so nothing reads as verified that wasn't.

Otherwise, work out what actually changed (`git diff --stat` against the merge
base, or the working tree) and run only the passes that touch it. A backend-only
change does not need a visual pass; a copy tweak does not need a perf proof. Say
which passes you skipped and why.

## Step 3 — Run the requested passes

Each is defined in AGENTS.md § *Validation (tiered)*, Tier 3:

- **crud** — for every endpoint touched: create → read → update → delete → 404,
  confirming the UI renders the real response shape. Needs the dev servers up
  (`./run.sh --dev`).
- **visual + a11y** — screenshot each affected route (golden path plus at least
  one edge case) against the reference, capture the accessibility snapshot,
  and tab through the change. **Delete the screenshots when done.**
- **perf** — for features touching growing data: seeded volume, `EXPLAIN` or
  query logs, and the resulting rows scanned / response bytes / query count.
- **data** — round-trip proof: mutate a row → UI reflects it; save through the
  form → survives a hard reload; query the table directly → the write landed.
- **audit** — invoke the `data-audit` and/or `perf-audit` skills. These are
  repo-wide and slow; confirm with the developer before starting one unless they
  named it explicitly.

## Step 4 — Report

One compact summary:

- What passed, with the evidence that makes it a pass (not just "looks right").
- What failed, with the specific file/endpoint and the observed-vs-expected.
- **What was not run.** Be explicit. An unrun pass is a known unknown, and
  silence about it is the one outcome this command exists to prevent.

Do not fix Tier 3 failures silently — report first, then fix what the developer
confirms, unless the fix is unambiguous and inside the change you just made.
