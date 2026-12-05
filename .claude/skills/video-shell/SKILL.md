---
name: video-shell
description: >-
  Build the app shell from a video-scoper output: design tokens from measured colours and sizes,
  the exact typography of the recording (identified font family, measured sizes, weights and
  line-heights), the responsive route-group layout with the shared header / search bar /
  floating chat pill that appear
  on most pages, and the common overlay primitives (modal, drawer, dropdown menu, toast, tabs)
  the page states need. Run before video-page. Triggers on "/video-shell <scope-dir>",
  "build the shell from the video scope", "build the shared header and layout".
---

# video-shell: tokens, typography, responsive layout, shared chrome, primitives

`$ARGUMENTS` = `<scope-dir>`. Follow the **Shared rules** in
`.claude/skills/video-clone/SKILL.md` (read that section first).

## Step 1: Inputs

1. `python3 .claude/skills/video-clone/reference/scope_index.py <scope-dir>`: units, routes,
   shared chrome labels.
2. For the shared chrome, read the Layout and Components sections of 2–3 specs where it appears
   (`<scope-dir>/pages/<id>/spec.md`) and look at their `screenshots/*.png`. The header band and
   search row have the same coordinates on every page: confirm that, and note any page where
   they differ (e.g. a sticky compact header after scrolling, or a different search row on
   search pages).
3. Collect colours: every hex in the `color`, `on`, `fill`, `border` columns of the
   `evidence.md` files, with how often each appears. Ignore values measured under an overlay
   backdrop (states) or on photos.
4. Read the repo: `AGENTS.md`, `frontend/app/layout.tsx`, `frontend/app/globals.css`,
   `frontend/lib/`, `frontend/components/` (may not exist yet), `keyboards.json`.

## Step 2: Tokens

Create `frontend/styles/tokens.css` (import it in `frontend/app/layout.tsx`):

- `--color-*`: the measured palette, named by role, from the evidence: text primary/secondary,
  link blue, primary button fill, borders, page background, card background, chip fills, error
  toast. Each with a comment naming the evidence it came from (`/* <page-id> <evidence-id> */`).
  Anti-aliased small-text colours: use the palette value they are closest to.
- `--radius-*`, `--space-*`: from the specs' `≈px` values / DPR, rounded to whole CSS px;
  keep the values that repeat.

### Typography (must match the video)

1. **Type scale table.** From every text row of every `evidence.md`: `font px` / DPR,
   `color`, `stroke_px`, box height, and the line-height (y0 of the next line of the same
   block − this y0, / DPR; for single lines use box height / DPR × ~1.25 and confirm in the
   screenshot). Group by role (page title, section heading, body, secondary/meta text, link,
   button label, nav label, caption). Write it into `BUILD_PLAN.md` § Typography.
2. **Tokens:** `--font-size-<role>`, `--line-height-<role>`, `--font-weight-<role>`, each
   with a comment naming the evidence ids. Keep **every distinct size that occurs ≥ 2 times**
   (don't merge 14 and 15 px). Sizes seen once are set directly in that component, from the
   evidence.
3. **Weight:** from the screenshots (headings and button labels are usually 600/700); use
   `stroke_px` only to compare rows of the same size (clearly thicker than body text = bold).
4. **Font family: identify it, don't default it.**
   - Look at 2–3 crops from `screenshots/*.png`: a heading, a body paragraph and a label with
     telling glyphs (`a g y R G Q 1 t`). Note the shapes: single- or double-storey `a`/`g`,
     `R` leg, `1` flag, `t` top, x-height, width of the string.
   - In Chrome (Claude-in-Chrome; tools in one ToolSearch call) open a scratch page
     (`about:blank` + `javascript_tool`) and render the **same strings at the measured size and
     weight** in candidate families: the product's own font if it is known (e.g. LinkedIn and
     GitHub use the system stack, many SaaS apps use Inter), system stack (SF Pro on macOS),
     Inter, Roboto, Open Sans, Lato, Source Sans 3, Nunito Sans, Poppins, Montserrat,
     IBM Plex Sans, Helvetica/Arial (load Google fonts via a `<link>` on the scratch page).
     Measure each rendered string width (`getBoundingClientRect().width`) and compare with the
     evidence box width / DPR; screenshot and compare glyph shapes with the crop.
   - Pick the family whose glyphs match and whose widths are within ±3%. Load it with
     `next/font/google` (or `next/font/local` if the repo already ships the files) in
     `frontend/app/layout.tsx` and expose it as `--font-family-base`; add
     `--font-family-heading` only if headings are visibly a different family. For a system
     font use its exact stack (`-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI",
     Roboto, "Helvetica Neue", Arial, sans-serif`).
   - Record the choice, the candidates tried and their widths in `BUILD_PLAN.md`. Only if no
     candidate matches, use the closest one and log it in `docs/domain/KNOWN_GAPS.md`.
5. **Letter-spacing:** if, with the right family and size, a string's width still differs by
   more than 3% from its box, set `letter-spacing` for that role (usually headings or
   all-caps labels).
6. **Base styles** in `globals.css`: body background, text colour, `font-family:
   var(--font-family-base)`, body size / line-height from the most common body row,
   `-webkit-font-smoothing: antialiased`, `text-rendering: optimizeLegibility`, box-sizing.
   Remove the scaffold's demo styles (`.card` etc.) only if nothing uses them.

No Tailwind unless the repo already has it configured. Use CSS Modules
(`Component.module.css`) next to each component.

## Step 3: Layout and shared chrome

What the shell contains comes **from this scope**, not from any particular product: the
script's "Shared chrome" labels, grouped by where they sit on the screenshots.

- `frontend/app/page.tsx`: redirect to the app's start route. That is the page the user lands on
  first in the recording, or the one the logo/home link goes to.
- `frontend/app/not-found.tsx`: a simple not-found page in the app's style.
- The shared layout at the script's `route_group_dir` (`<route_group_dir>/layout.tsx`, or
  `frontend/app/layout.tsx` when the prefix is `/`): renders the shared regions found below,
  then `children`.
- Group the shared-chrome elements by position (y and x of their `page_box`, the same on every
  page) into regions, and build one component per region in `frontend/components/<Region>/`:
  - **Top bar / header**: logo / product name (link to the start route), primary navigation,
    icon buttons, avatar or account button.
  - **Side navigation**: a vertical list of nav links down the left edge, if the app has one.
  - **Secondary bar**: a search box, filter buttons and links that sit under the header on most
    pages.
  - **Floating elements**: fixed buttons in a corner (chat, help, feedback).
  Name each by what it is (`AppHeader`, `SideNav`, `SearchBar`, `HelpButton`, ...).
- **Navigation:** every nav item is its own link, even where OCR merged several labels into one
  (split them by the screenshot). Mark the active route with `aria-current="page"` and style it
  the way the screenshots show. Point items at real routes, including routes not built yet
  (they show `not-found` until they are).
- **Icon buttons:** each one gets an `aria-label` describing the icon.
- **Search** (if present): `role="search"` with a labelled input. Submitting goes to the search
  route the flows show, with the keyword in the query string.
- **Only what the video shows:** do not invent menus or panels the recording never opened.
- **Sizes and positions:** spec coordinates / DPR (e.g. a 114 video px header is 57 CSS px)
  at the recorded width. Colours and type come from tokens.
- **Responsive** (Shared rules): decide from the screenshots whether each region's inner
  content is a centred max-width container or full width, and build it fluid. The header
  stays one row down to 1024; below 768 the primary nav and secondary links collapse into a
  menu button (Menu primitive) and the logo, search (icon or shrunk field) and avatar remain.
  A side nav collapses to an icon rail or a Drawer below 1024. The search field shrinks with
  `flex: 1 1 auto; min-width: 0` and a `max-width` equal to its measured width. Floating
  buttons keep their corner offset. Write the decisions into `BUILD_PLAN.md` § Responsive plan.
- **Per-page differences:** if a region differs on some pages (a compact sticky header after
  scrolling, a different secondary bar on search pages), make it a prop or render it per page
  instead of in the layout.

## Step 4: Common primitives

In `frontend/components/common/<Name>/<Name>.tsx` + `index.ts` + `.module.css`, only those
the scope's `states/` need (look at the state labels from the script: `modal-*`, `drawer-*`,
`dropdown-*`, `toast-*`):

- `Modal`: `role="dialog"` `aria-modal`, labelled by its title, focus trap, Esc and backdrop
  click close, returns focus to the trigger.
- `Drawer`: side sheet, same a11y as Modal, slides from the side the screenshot shows.
- `Menu` / `Dropdown`: button with `aria-expanded` / `aria-haspopup`, `role="menu"` items,
  arrow-key navigation, Esc and click-outside close.
- `Toast`: `role="status"`, dismiss button.
- `Tabs`: `role="tablist"` / `tab` / `tabpanel`, arrow keys.
- `Button`: variants seen in the evidence (primary filled, secondary outline, pill, icon).

Add any keyboard shortcut you implement (e.g. Esc to close) to `keyboards.json` in the same
change if the repo's schema expects it.

## Step 5: Check

1. `./scripts/verify.sh --changed`; fix everything it reports.
2. Make sure the dev servers are running (`./run.sh --dev` from the repo root if not; don't
   restart running ones). Open `http://localhost:3000/<home route>` in Chrome (Claude-in-Chrome;
   load its tools in one ToolSearch call) at 1920 px wide.
3. Compare the header and search row with the top `content_top`→`content_top+244` video px of
   a screenshot from the scope (that is the first ~122 CSS px): heights, logo position, nav
   spacing, pill sizes, colours.
4. **Typography:** with `javascript_tool`, read `getComputedStyle` (`font-family`,
   `font-size`, `font-weight`, `line-height`, `letter-spacing`) and
   `getBoundingClientRect().width` of each header / nav / search label; compare with the type
   table and the evidence box width / DPR (±3%). Confirm the web font actually loaded
   (`document.fonts.check('<size> <family>')`).
5. **Responsive:** resize the window (`resize_window`) to 1440, 1280, 1024, 768 and 390 and at
   each width check: `document.documentElement.scrollWidth <= window.innerWidth` (no
   horizontal scroll), no overlapping or clipped labels, every nav item reachable (directly or
   via the menu button), floating buttons inside the viewport. Screenshot each width.
6. Fix and re-check, at most 3 rounds.

Report what was created and any differences left.
