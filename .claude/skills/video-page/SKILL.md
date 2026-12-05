---
name: video-page
description: >-
  Build ONE page of the clone end to end from a video-scoper output: backend model, migration,
  schemas, OpenAPI-documented router and seed data from the page's OCR text, then the Next.js
  page with every element from elements.json and every overlay state from states/, the
  recording's exact typography, a fluid layout that works at every width, and the page's
  write actions persisted through the API. Checks the result against the recording's
  screenshots in Chrome. Triggers on "/video-page <scope-dir> <page-id>", "build this page from
  the video scope", "implement page <page-id>".
---

# video-page: one page, data to pixels

`$ARGUMENTS` = `<scope-dir> <page-id>`. Run `/video-shell` first (the shared header, search bar
and primitives must exist). Follow the **Shared rules** in `.claude/skills/video-clone/SKILL.md`.

## Step 1: Read everything for this page

Let `P = <scope-dir>/pages/<page-id>`.

1. `P/spec.md` in full: Purpose, Layout, Components, Interactive elements, States observed,
   Unknowns.
2. `P/elements.json`: every interactive element (`id`, `type`, `label`, `page_box` or
   `viewport_box`, `state`, `styles`, `observed_behavior`).
3. Look at every image: `P/screenshots/*.png` (real viewports, chronological), `P/states/*.png`
   (overlays). Use `P/evidence.md` only to look up an id's exact text, colour or box.
4. This page's flows: `python3 .claude/skills/video-clone/reference/scope_index.py <scope-dir>`
   (section "from <page-id>"), and flows that end on this page.
5. `docs/video-scope/BUILD_PLAN.md` for the route, the entities and the other pages sharing
   this route.
5a. **Added recordings:** if `P/additions/<tag>/` exists (from `/video-add`), look at its
   screenshots and states too, and find the `(added from <tag>)` lines in `P/spec.md`. If the
   route is already built, build **only** those additions. Frame and screenshot names starting
   with `<tag>_` come from that recording: use its DPR / `content_top` (`scope_index.py`
   "Recordings merged") for their coordinates and for `scroll_y` lookups in
   `<scope-dir>/frames/index.json`.
6. The repo: what exists for this route already (another page id of the same route may have
   built it: then **extend**, don't duplicate), `backend/app/api/router.py`, existing models,
   `backend/scripts/seed.py` and `backend/scripts/seeds/`.

Write a short checklist (in your head or a scratch file, not the repo): sections top to bottom,
elements by id, states, flows from and to this page, entities read and written, and the
page's **type table**: every text row of `P/evidence.md` with id, text, `font px` / DPR,
colour, line-height (spacing to the next line of the same block / DPR), weight from the
screenshot, and which token from `BUILD_PLAN.md` § Typography it maps to (or "exact: N px"
when no token is within 0.5 px).

## Step 2: Backend

For every entity this page shows or changes (from BUILD_PLAN.md), if not already present:

1. **Model** `backend/app/models/<entity>.py`: SQLAlchemy 2.0 typed columns,
   `index=True` on foreign keys and on columns used for filtering/sorting.
2. **Migration**: `alembic revision --autogenerate` style file in
   `backend/alembic/versions/YYYY_MM_DD_HHMM-<slug>.py`; check it matches the model.
3. **Schemas** `backend/app/schemas/<entity>.py`: Pydantic v2; every field
   `Field(description=..., examples=[<value copied from the OCR>])` with constraints.
4. **Router** `backend/app/api/<domain>.py`: one `APIRouter` per domain; list endpoints
   paginated (limit/offset or cursor) and filter/sort on the server; each endpoint has
   `summary`, `description`, `response_description`, `responses={...}`, typed
   `response_model`; every `Query()` has a description. Register it in
   `backend/app/api/router.py` and its tag in `OPENAPI_TAGS`. If rl_scope API docs exist,
   use their paths and shapes (with the `/api` prefix).
5. **Seed** `backend/scripts/seeds/seed_<domain>.py`, called from `backend/scripts/seed.py`:
   the records **this page shows, copied from the spec / OCR** (names, headlines, counts,
   dates, list names): this is real captured content, not invented filler. Several page ids
   on one route -> one record each. Idempotent (upsert by natural key).
6. Run the backend checks the repo uses (`./scripts/verify.sh --changed`), then
   `pnpm reset` (migrate + seed) if the repo has it and the user's DB can be reset; otherwise
   run the migration and seed and say so.

## Step 3: Frontend

1. **Route**: `frontend/app/<route>/page.tsx` stays thin: `export const metadata` with the
   page title, renders `<Feature>Page` from `frontend/components/<Feature>/`.
2. **Data**: a client component fetching with `useSWR<T>("/api/...", fetcher)`; TS types mirror
   the Pydantic schemas (`frontend/lib/types.ts` or the repo's convention). Real empty states
   when the API returns nothing; no fallback data.
3. **Layout (fluid, see Shared rules "Responsive by default")**: sections in the spec's
   order. At the recorded width it must match the screenshots exactly, but built fluid:
   - Page container: centred `max-width` (the measured content width / DPR) with
     `margin-inline: auto` and `padding-inline: clamp(...)` if the screenshot has side
     gutters; otherwise `width: 100%`.
   - Columns: `display: grid` with `grid-template-columns` from the measured proportions
     (e.g. `minmax(0, 7fr) minmax(280px, 3fr)`, or a fixed px side column + `minmax(0, 1fr)`
     only when that column is a fixed sidebar). Never fixed px widths on the main content.
   - Gaps from the spec's coordinate differences / DPR; colours from `tokens.css`; radius from
     `radius px` / DPR. Heights come from content and padding, not fixed `height` (except
     truly fixed bars, buttons, avatars, icons).
   - Cards / tiles in a row: `repeat(auto-fill, minmax(<measured card width>px, 1fr))` so they
     reflow; tables: wrap in an `overflow-x: auto` container.
   - Breakpoints: write the page's plan (what shrinks at ≤1279, what stacks at ≤1023, the
     single-column order at ≤767; side columns go below the main column) into
     `BUILD_PLAN.md` § Responsive plan, and implement it with media queries in the section's
     `.module.css`.
   - Fixed/sticky parts (`"fixed": true`) use `position: sticky/fixed`.
   Split large pages into section components named after the spec's sections (`ProfileHeader`,
   `AboutCard`, `ActivityList`, ...), each < 300 lines.
3a. **Typography**: every text element uses its row of the type table: the token, or its
   exact measured size; colour from tokens; line-height and weight as in the table;
   `letter-spacing` where the shell set it for that role. Headings use the right HTML level
   (`h1`… in page order) but are styled by the table, not by browser defaults (reset
   margins). Truncation (`text-overflow: ellipsis`, `-webkit-line-clamp`) and wrapping exactly
   as the screenshots show. Never let a browser default (`16px`, `font-weight: bold` on
   `h2`, `button` system font) leak through: buttons and inputs get `font: inherit`.
4. **Elements**: every entry in `elements.json` with `state` null/default is implemented:
   - `button`, `icon-button` -> `<button>`; `link`, `nav-item` -> `<a>` / Next `<Link>`;
     `input`, `search`, `textarea` -> labelled form controls; `tab` -> the Tabs primitive;
     `select` / `dropdown` -> the Menu primitive or `<select>`; `checkbox`, `toggle`, `radio` ->
     native inputs with labels; `card` -> an `<article>` with one real link or button inside.
   - Accessible name = the element's `label` (copy it; split merged OCR labels into separate
     controls). Icon-only (`label` "") -> `aria-label` from the id (`icon-close` -> "Close").
   - Give each the `id` attribute only when it needs one for a11y; don't add test ids.
5. **States**: every `P/states/<label>.png` / spec "States observed" entry:
   - `modal-*`, `drawer-*`, `dropdown-*`, `toast-*` -> the common primitives, content from the
     state's elements (`"state": "<label>"`, `viewport_box`) and its screenshot.
   - Opened by the trigger in flows (`to_state` = the label); if flows don't name one, pick
     the control the screenshot shows as active and mark it for `video-flows` review.
6. **Writes** (any action that changes data: save, add to list, edit, create, delete, send): call the
   API with `mutationFetcher` / `putFetcher` / `patchFetcher` / `deleteFetcher`, then `mutate`
   every SWR key that shows the changed data. After a reload the change must still be there.
   Only implement writes the video shows or the spec describes.
7. **Links out of the app** (help center, school pages, external sites, from the build plan's
   external list): visible, focusable, inert (`aria-disabled="true"`, no navigation), or the
   repo's existing convention.
8. **Not observed** (hover menus, errors, features the video never showed): don't invent
   them. Unknowns that matter -> `docs/domain/KNOWN_GAPS.md`. This does **not** apply to
   layout: the page is always fluid and responsive per step 3.

## Step 4: Check against the recording

1. `./scripts/verify.sh --changed`; fix everything (no suppressions).
2. Dev servers running (`./run.sh --dev` from the root if not). Open the route in Chrome
   (Claude-in-Chrome; load its tools in one ToolSearch call) at 1920 px wide, for the record
   that matches each screenshot (use the seeded id).
3. For each `P/screenshots/*.png`: scroll the clone to the same position (the frame's
   `scroll_y` from `<scope-dir>/frames/index.json`, / DPR), screenshot, and compare section by
   section: text, order, sizes, spacing, colours, borders, icons. Ignore the recording's
   browser chrome (top `content_top` video px).
4. Open every state and compare it with `P/states/*.png`.
5. Click every element that has an observed behaviour; it must do what the spec says.
6. **Typography** (at the recorded width): with `javascript_tool`, for every text element in
   the type table read `getComputedStyle` (`font-family`, `font-size`, `font-weight`,
   `line-height`, `color`) and `getBoundingClientRect().width`; compare with the table
   (size ±0.5 px, line-height ±1 px, weight exact, width within ±3% of the evidence box
   width / DPR). A width off by more than 3% means wrong family, size or letter-spacing:
   fix the cause, don't force a width.
7. **Responsive:** resize to 1440, 1280, 1024, 768 and 390 (`resize_window`). At each width:
   `document.documentElement.scrollWidth <= window.innerWidth`, no overlapping or clipped
   text, no element wider than its container, images keep their aspect ratio, every element
   still reachable, each state (modal / drawer / menu) opens and fits the viewport.
   Screenshot each width.
8. Fix the largest differences first (layout and geometry, then typography, then
   responsiveness, then colour and detail). At most 4 rounds; then stop and list what is left.

## Step 5: Report

- route, page id, record id used
- backend: models / endpoints / seed records added
- frontend: components created
- elements implemented / total, states implemented / total
- typography: text elements matching the type table / total
- responsive: widths passing / 6 (1920, 1440, 1280, 1024, 768, 390)
- verify.sh result, remaining visual differences, gaps logged
