---
name: video-flows
description: >-
  Wire and verify every user flow observed in the recording (video-scoper flows.json): each
  click, click-outside, dismiss, back or automatic change between pages and overlay states is
  mapped to the built routes, its trigger element resolved (low-confidence ones checked against
  the video frames), missing navigation / overlay behaviour implemented, and every flow clicked
  through in Chrome. Writes qa/video-flows.md. Run after video-page. Triggers on
  "/video-flows <scope-dir>", "wire the flows", "make the navigation work like the video".
---

# video-flows: make the clone behave like the recording

`$ARGUMENTS` = `<scope-dir>`. The pages must be built (`/video-page`). Follow the **Shared
rules** in `.claude/skills/video-clone/SKILL.md`.

## Step 1: Load the flows

1. `python3 .claude/skills/video-clone/reference/scope_index.py <scope-dir> --json`: the
   `flows_by_page` list (with `review` flags) and the page -> route map.
2. `<scope-dir>/flows.json` for the full records: `click_point` (video px, full frame),
   `page_point` (page coordinates, comparable with `elements.json` `page_box`),
   `from_state` / `to_state`, `reason`.
3. `docs/video-scope/BUILD_PLAN.md` for which record id each page id was seeded as.

Merge repeats (same from/to/trigger) into one flow with several timestamps.

## Step 2: Resolve each trigger

For each flow decide **which element triggers it**, in this order:

1. `element_id` given and confidence ≥ 0.6, and the element plausibly causes the change
   (a link to that page, a button that opens that overlay): accept it.
2. Otherwise find the element whose `page_box` contains `page_point` (or is nearest on the
   same row), in the source page's `elements.json` (state elements use `viewport_box`
   against `click_point` minus `content_top`).
3. Still unclear, or the named element can't cause it (a text input "navigating" to another
   page, a filter button "opening" a profile): look at the frames. In
   `<scope-dir>/frames/index.json` find the last keyframes of the source page before
   `timestamp` and the first after; view them, and the cursor position at `click_point`.
   Identify what was clicked (a name link in a list row, a company logo, a tab).
4. `auto`: no click seen. Usually a tab switch, browser navigation or redirect. Build it only
   if it is in-app behaviour (e.g. a redirect after save); otherwise record it as "not in-app".
   `back`: the browser back button; make sure the history entry exists (real navigations,
   not replaced URLs). `click-outside` / `dismiss`: the overlay closes on backdrop click /
   Esc (the primitives already do this; verify).

Record each decision in `docs/video-scope/FLOWS.md`: flow, timestamps, trigger chosen,
evidence (element match / frame look / reasoning), confidence.

## Step 3: Implement what is missing

For each resolved flow, check the code and add only what is missing:

- Page -> page: the trigger is a `<Link>` (or `router.push` after an action) to the target
  route with the right record id. Links to external pages stay inert.
- Page -> overlay state: the trigger opens the right Modal / Drawer / Menu / Toast with the
  state's content.
- Overlay -> page/state: the overlay's button closes it and/or navigates; Save/Done buttons
  persist via the API first (see video-page Step 3.6).
- Search, filter, tab changes that reach another route: update the URL (query string) so
  back/forward and reload work.

Keep `./scripts/verify.sh --changed` green after each batch.

## Step 4: Click through every flow in Chrome

With the dev servers running, for each flow (in video order, as one continuous session where
possible, like the recording):

1. Open the source route (seeded record) and state.
2. Perform the trigger (click, Esc, click outside, browser back).
3. Check the result: URL matches the target route + record, or the target overlay is open with
   the expected title; focus is sensible.

Write `qa/video-flows.md`:

```
# Video flows: <scope name>
- Source: <scope-dir>/flows.json (<n> flows, <m> after merging repeats)
- Clone: http://localhost:3000 · Date · Viewport 1920×<h>
- Result: ✅ n Pass · ❌ n Fail · ⚠️ n Partial · ⏭️ n Not in-app

| # | Seen at | From (route · state) | Action | Trigger | Expected | Clone | Status |
```

Then `## Failures` (what is wrong, file to fix) and `## Decisions to review` (every flow whose
trigger you chose in Step 2 points 2–3).

Fix failures and re-test, at most 2 rounds; report what still fails.
