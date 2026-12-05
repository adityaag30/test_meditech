---
name: video-clone
description: >-
  Build the whole product clone (UI, backend data and the observed user flows) from a
  video-scoper output folder: pages/<id>/spec.md + elements.json + screenshots, and flows.json.
  Checks the scope, writes docs/video-scope/BUILD_PLAN.md (route map, entities, shared chrome,
  build order, flow checklist), then runs video-shell, video-page for every route, video-flows
  and video-qa in order. Use in a Next.js + FastAPI project with the rl_* structure. Triggers on
  "/video-clone <scope-dir>", "build the app from the video scope", "clone the app from the
  recording", "start coding from the video-scoper output".
---

# video-clone: build the app from a screen recording

The input is a **video-scoper output folder** (the "scope dir"). Everything in it was measured
from the recording: exact OCR text, sampled colours, detected boxes, per-page specs and the flows
between pages. Your job is to turn it into working code in this repository, following its
`AGENTS.md`.

Arguments: `$ARGUMENTS` = `<scope-dir> [--only plan|shell|pages|flows|qa] [page-id ...]`
(`--only plan` stops after Step 2).

`<scope-dir>` is the **absolute path of a video-scoper output folder**, e.g.
`/Users/<you>/Projects/work/video-scoper/output/<name>`. It stays where it is: read it in
place, never copy it into this repo, never write into it. Run this skill from the root of the
project being built (the clone repo), not from the video-scoper repo. If no scope dir is given,
ask for it. Record it at the top of `docs/video-scope/BUILD_PLAN.md`, and pass the same path to
every sub-skill.

## Shared rules (every video-* skill)

- **The scope is the source of truth for looks and observed behaviour.** Text is copied exactly
  from `spec.md` / `evidence.md` (OCR typos included only when they are real data; fix obvious OCR
  misreads of UI copy such as "Savim" -> check the screenshot and use what it shows). Colours only
  from measured hex values. Sizes from box coordinates.
- **Units:** evidence is in video pixels. CSS px = video px / DPR (DPR printed by
  `scope_index.py`, 2 for a 3840-wide video). Subtract `content_top` (browser chrome) from frame
  y coordinates. Page coordinates in `page_box` are already below the chrome.
- **Responsive by default.** The recording shows one viewport width; the clone must work at
  every width. The measured px values are the design *at the recorded width* (video width / DPR,
  e.g. 1920 CSS px), not fixed sizes. Turn the geometry into fluid CSS:
  - Per region, decide from the screenshots whether content is **centred with a max-width**
    (empty gutters left and right at the recorded width → `max-width: <measured content
    width>px; margin-inline: auto; padding-inline: clamp(16px, <gutter as vw>, <measured>px)`)
    or **full-bleed** (touches both edges → `width: 100%`).
  - Columns → CSS grid / flex with `fr`, `%` or `minmax()` from the measured proportions. Fixed
    px only for things that really are fixed: side nav width, icon / avatar sizes, header
    height, button heights.
  - No fixed `width` / `height` on text containers; `min-width: 0` on flex and grid children;
    images and media `max-width: 100%`; long text wraps or ellipsises the way the screenshot
    shows.
  - Breakpoints (the video doesn't show them, so use these): **≥1280** the recorded layout;
    **1024–1279** gutters and side columns shrink; **768–1023** secondary columns stack under
    the main one and a side nav collapses to a menu button; **<768** one column, header items
    collapse into a menu (the Menu primitive), tables scroll inside their own container.
    The page never scrolls horizontally.
  - At the recorded width the result must still match the screenshots pixel for pixel.
  - Check widths for every skill: **1920 (or the recorded width), 1440, 1280, 1024, 768, 390.**
- **Typography matches the video exactly.** Every text element takes its size from the
  evidence `font px` column / DPR (round to the nearest whole CSS px), its colour from the
  measured `color`, its line-height from the spacing between consecutive lines of the same
  block (next line y0 − this line y0, / DPR), and its weight from the screenshot (compare
  `stroke_px` with body text of the same size: clearly thicker = 600/700). Do not round sizes
  into a small token set if that moves any text by ≥ 1 px. The font family is **identified**
  from the screenshots (see `video-shell` Step 2), never left as a default. Rendered string
  width at the recorded width must be within ±3% of the evidence box width / DPR.
- **Never build loading UI** (spinners, skeleton rows) unless a spec lists it under "States
  observed". video-scoper already dropped loading frames.
- **Repo rules win over convenience:** read `AGENTS.md` first. Next.js App Router + TS + SWR via
  `frontend/lib/fetcher.ts`, relative `/api/...` only, never edit `next.config.mjs`; FastAPI +
  SQLAlchemy + Alembic; no mock or hardcoded domain data (seed it); OpenAPI metadata on every
  endpoint/field; strict a11y; `keyboards.json` for shortcuts; no `any`; files < 800 lines.
  Run `./scripts/verify.sh --changed` after each change set. Never run `pnpm build`, never
  restart servers you did not start, never commit.
- **Reuse first:** grep `frontend/components`, `frontend/lib`, `backend/app/services` before
  creating anything.
- **Unknowns are not guessed.** Anything a spec lists under Unknowns that you cannot see in a
  screenshot goes to `docs/domain/KNOWN_GAPS.md`.
- **Known scope limits** (handle, don't copy):
  - OCR merged some neighbouring links into one label (e.g. "Home Projects Settings"):
    build them as separate links, split by the screenshot.
  - Colours measured under a modal backdrop are darkened: use the value from a frame without the
    overlay.
  - A page whose evidence says the content offset is wrong (e.g. the macOS menu bar was
    visible) has unreliable y positions: rely on its screenshot.
  - Some `flows.json` element ids are wrong attributions (a text input "causing" a page change).
    `video-flows` handles them.
- If the repo also has rl_scope output (a `<domain>/03-blueprint/` folder, see CLAUDE.md),
  read it on demand: it wins for **API paths and payload shapes**, the video wins for **visuals
  and observed behaviour**.

## Step 1: Check the scope (hard gate)

```bash
python3 .claude/skills/video-clone/reference/scope_index.py <scope-dir>
```

Stop and report if it fails, or if it lists pages without `spec.md`:
> The video scope is not finished. In video-scoper run stages 1–4 (`./run.sh`), then
> `/write-specs`, then retry.

**Several recordings:** if the scope has `sources.json` (made from a folder of videos, or
grown with `/video-add`), `scope_index.py` lists them under "Recordings merged". Before
planning, fold every `pages/<id>/additions/<tag>/` that is not yet in its page's spec (no
`(added from <tag>)` lines): follow `.claude/skills/video-add/SKILL.md` Step 4 for each.

## Step 2: Write the build plan

Create `docs/video-scope/BUILD_PLAN.md` (link it from `docs/DOMAIN_NOTES.md`; don't `@`-import):

1. **Units** from the script, and the recorded viewport width in CSS px.
1a. **Typography** (filled in by `video-shell`): the identified font family with the samples
   it was matched on, and the type scale table (role, CSS px, line-height, weight, colour,
   example evidence id).
1b. **Responsive plan** (filled in by `video-shell` / `video-page`): per region / page, centred
   max-width or full-bleed, and what changes at 1279 / 1023 / 767.
2. **Route map:** `route -> frontend/app/... -> page ids`. Pages that share a route template
   are different records of the same page (e.g. 4 profile pages -> `/profile/[id]` with 4
   seeded records). A page id whose URL looks like an OCR-garbled variant of another (e.g. an
   anchor merged into the id) is the same record: note it, don't seed a duplicate.
   Exception: pages with a `screen` title (one URL that shows several screens, e.g. MEDITECH)
   are different screens, not records. The script already gives each one its own route
   (`/<prefix>/<page-id>`), so build each as its own page.
3. **External pages:** not built; links to them render visible and inert (`aria-disabled`,
   no navigation), unless the repo already has a convention (grep `og-blocked`).
4. **Shared chrome:** the labels the script lists, grouped into regions (header, side nav,
   secondary bar, floating buttons) and built once by `video-shell` in the script's
   `route_group_dir` layout.
5. **Entities:** read every spec's Components and the seeded text, list the domain objects and
   their fields with one example value each (copied from the OCR). The nouns the UI repeats
   are the entities: record pages (a profile, a project, an order), the rows of lists and
   tables, list/collection names, settings. Mark which pages read/write each one.
6. **Build order:** shell -> detail/record pages with the most incoming flows -> list and
   search pages that link to them -> the start/home page -> anything left.
7. **Flow checklist:** every flow from the script, grouped by page, with the review flags.

Show the user the route map and entity list, then continue (ask only if two routes conflict).

## Step 3: Build

Run in this order, each as its own skill invocation, finishing one before starting the next:

1. `/video-shell <scope-dir>`
2. `/video-page <scope-dir> <page-id>` for every page id of every route, in build order.
   Pages sharing a route: run it for the page with the most elements first, then the others
   (they only add seeded records and any extra sections or states).
3. `/video-flows <scope-dir>`
4. `/video-qa <scope-dir> <page-id>` for one page per route.

If `--only` is given, run just that part. If page ids are given, limit steps 2 and 4 to them.

## Step 4: Report

A table per route: route, pages, sections built, elements implemented / total, states built,
flows passing / total (from `qa/video-flows.md`), QA result line (including the Typography and
Responsive rows), open gaps. Then the
`./scripts/verify.sh` result as-is.
