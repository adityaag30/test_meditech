---
name: video-qa
description: >-
  Report-only QA of ONE built page against the recording: compares the local clone with the
  page's video-scoper screenshots, overlay states, spec text and observed flows, section by
  section, clicks every element with an observed behaviour, and writes
  qa/<route-slug>-video-qa.md (Description | Video | Clone | Status). Never edits code.
  Triggers on "/video-qa <scope-dir> <page-id>", "QA this page against the video",
  "compare the clone with the recording".
---

# video-qa: does the page match the recording?

`$ARGUMENTS` = `<scope-dir> <page-id>`. **Report only: never edit code.** Follow the
**Shared rules** in `.claude/skills/video-clone/SKILL.md`.

## Step 1: Inputs

- `P = <scope-dir>/pages/<page-id>`: `spec.md`, `elements.json`, `screenshots/`, `states/`;
  `P/evidence.md` for exact text/colour lookups.
- The route and seeded record id from `docs/video-scope/BUILD_PLAN.md`.
- The page's flows from `scope_index.py <scope-dir>` and, if present, `qa/video-flows.md`.
- Dev servers must be up: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/<route>`.
  If not 200, stop and say to run `./run.sh --dev`.

## Step 2: Compare (Chrome at 1920 px wide; Claude-in-Chrome tools in one ToolSearch call)

For each screenshot (scroll to its `scroll_y` / DPR from `<scope-dir>/frames/index.json`) and
each state image, compare section by section. One table row per check:

- **UI**: section present and in order; layout (columns, widths as % of page); spacing
  (gaps ≈ spec / DPR, tolerance ±4 CSS px); colours (the measured hex vs the clone's computed
  style via `javascript_tool` / `getComputedStyle`); borders, radius, icons, images.
- **Typography** (one row per text role, plus one per mismatching string): computed
  `font-family` = the family in `BUILD_PLAN.md` § Typography and actually loaded
  (`document.fonts.check`); `font-size` = evidence `font px` / DPR ±0.5 px; `font-weight` as
  the screenshot; `line-height` ±1 px of the measured line spacing; rendered string width
  within ±3% of the evidence box width / DPR; no browser-default fonts on buttons / inputs.
- **Responsive** (one row per width: 1440, 1280, 1024, 768, 390, via `resize_window`): no
  horizontal page scroll (`scrollWidth <= innerWidth`), nothing overlapping or clipped, the
  layout follows `BUILD_PLAN.md` § Responsive plan, nav reachable, states open and fit the
  viewport.
- **Text**: every quoted string in the spec appears exactly (OCR-quirk strings: compare with
  the screenshot, not the OCR).
- **Function**: every element with an observed behaviour does it; every state opens from its
  trigger and closes (Esc, close button, click outside where the video showed it).
- **Data**: writes persist: perform it, reload, check it is still there (then undo it if the
  app allows, so the seed stays as recorded).
- **A11y**: the element's accessible name equals its `label`; icon buttons have names;
  modals trap focus.
- **Console**: no errors on load and during the checks.

Status per row: ✅ Match · ❌ Mismatch · ⚠️ Partial · 🚫 Missing in clone · ➕ Extra (in clone,
not in the video) · ⏭️ Skipped (with reason).

## Step 3: Write the report

`qa/<route-slug>-video-qa.md` (route slug: the route without `[id]` parts, slashes as dashes, e.g. `/projects/[id]/board` -> `projects-board`), never a file
called `audit.md` or `perf-audit.md`:

```
# Video QA: <page name> (`<route>`)
- Video scope: <scope-dir>/pages/<page-id> (<n> screenshots, <m> states)
- Clone: http://localhost:3000/<route with record id> · Date · Viewport 1920×<h>
- Result: ✅ n Match · ❌ n Mismatch · ⚠️ n Partial · 🚫 n Missing in clone · ➕ n Extra · ⏭️ n Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |

## Top mismatches
(up to 10, most visible first, each with the likely file to change)

## Not verified
(what could not be checked and why)
```

Report the Result line and the top mismatches to the user.
