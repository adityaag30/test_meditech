# `docs/domain/` — how domain facts are recorded

[`docs/DOMAIN_NOTES.md`](../DOMAIN_NOTES.md) is a **≤150-line index**. This directory
holds the detail: one file per **area** — a surface, a route group, or an entity group —
each owning every fact about its area.

Read this before recording your first fact. The rules below are short because each one
exists to prevent a specific failure that has actually happened in environments built
from this scaffold.

## Why it is split at all

A single append-only truth doc reaches 5,000–20,000 lines within weeks. At that size:

- **It gets silently truncated.** A 2,000-line read cap against a 5,000-line file shows
  the first 38 %. Nothing signals the cut, and because the growth is append-only, the
  *newest* facts are always the ones lost — so an agent proceeds confidently on a
  partial view, which is the exact failure the doc exists to prevent.
- **It is unaffordable when it is read whole** — ~75k tokens at 5k lines, ~300k at 20k;
  more than an entire subagent budget, paid again by every audit that opens it.
- **Every feature branch appends to the same file**, so parallel work conflicts there
  and reviewers cannot see what actually changed.

Per-area files under a size cap fix all three at once.

## Creating an area file

Name it after the area, lowercase, matching the route or entity vocabulary the app
already uses: `orders.md`, `billing.md`, `search.md`. Start it with this header — copy
the block verbatim and fill it in:

```markdown
# <Area> — domain facts

- **Keywords:** `<the words someone would grep for: entity names, route segments, API
  paths, UI labels, error strings>`
- **Last verified:** `<YYYY-MM-DD>`
- **Reference app version verified against:** `<version, build, or the date observed>`
- **Covers:** `<routes / entities this file owns>`
```

**The keywords line is load-bearing.** Retrieval here is grep against a flat namespace.
A heading that reads like a sentence contains none of the terms anyone would search for,
so the fact is unfindable and gets re-derived instead. Put the searchable terms in the
header, whatever the headings say.

Then add a row to the *Surfaces → domain files* table in `../DOMAIN_NOTES.md`. An area
file with no row in the index is invisible.

## The rules

- **Split at 800 lines**, by area — the same rule source files get (`AGENTS.md` ›
  *Code Quality*), for the same reason: a file that no longer fits in one read stops
  being read. Split by responsibility, never by cutting a file in half into `_part2`.
- **Supersede in place.** Correct a wrong fact by **editing** it. Never append a
  correction — an append leaves both versions and a reader cannot tell which is live.
- **A change that invalidates a fact deletes it in the same change.** The same change,
  not a follow-up. A fact that outlives the code it described is worse than no fact.
- **One authority per fact.** If code enforces it, this doc records **the fact plus the
  file path**, and the *why* stays in the code comment. Writing the reasoning in both
  places is how a doc and its code drift into contradicting each other — and the code
  wins that argument silently.
- **Gaps never live here.** Anything not built, any limitation, any TODO goes in
  [`KNOWN_GAPS.md`](KNOWN_GAPS.md). A truth doc containing a backlog invites the next
  agent to implement a documented gap as if it were spec.
- **Re-date the header** in every file you touch. An **area file** carries `Last
  verified` and the reference app version; `KNOWN_GAPS.md` carries only `Last reviewed`
  — a backlog is not verified against a reference app, so do not add those two fields to
  it. A fact with no date cannot be triaged when it conflicts with the code.
- **No measurements.** Timing tables and benchmark runs go in JSON next to the thing
  measured. They are data, they grow without bound, and they are stale the day after.

## Working in a repo scaffolded before this layout existed

Older environments have a single monolithic `docs/DOMAIN_NOTES.md` and no
`docs/domain/`. If that is this repo: create the directory, copy this README into it,
and split out **the area you are already touching** — then keep going. Do not convert
the whole legacy file inside an unrelated PR; a 5,000-line reshuffle buries the change
under review.
