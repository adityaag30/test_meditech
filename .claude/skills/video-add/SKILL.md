---
name: video-add
description: >-
  Add a NEW screen recording of an app that is already cloned: processes the video with
  video-scoper, finds the pages, popups / states, elements and flows the existing scope does not
  have yet, merges them into the existing video-scoper output folder (`video-scoper merge`), folds
  the new details into the specs of pages that already exist, then writes the code for just those
  additions in this clone project (backend, seed data, pages, states, flows) and QAs them. Run in
  a clone project built with /video-clone. Triggers on "/video-add <video> <scope-dir>", "add
  this recording to the clone", "build what is missing from this new video", "I recorded more
  of the app".
---

# video-add: a new recording -> scope additions -> code for them

`$ARGUMENTS` = `<video-path> <scope-dir>`.

- `<video-path>`: the new recording (absolute path; quote it, recordings often have spaces).
- `<scope-dir>`: the **existing** video-scoper output folder this clone was built from (the path
  at the top of `docs/video-scope/BUILD_PLAN.md`). If it is not given, take it from there.

Run from the root of the clone project. Follow the **Shared rules** in
`.claude/skills/video-clone/SKILL.md` (read that section first: responsive layout and exact
typography apply to everything built here). Only things the new video shows are added; nothing
already built is rewritten unless the new video shows it differently.

## Step 1: Gate

1. The video file exists. `docs/video-scope/BUILD_PLAN.md` exists (the clone was built with
   `/video-clone`); if not, stop: "Run `/video-clone <scope-dir>` first."
2. `python3 .claude/skills/video-clone/reference/scope_index.py <scope-dir>` succeeds.
3. The video-scoper repo `VS` = the folder above the scope dir's `output/` (it has `run.sh`), or
   `$VIDEO_SCOPER_DIR`. If neither has `run.sh`, ask for its path.
4. Staging folder: `STAGE = <VS>/output/<scope name>.add-<video stem, lowercased, spaces -> ->`.
   If `STAGE` already exists and `<scope-dir>/sources.json` lists it under `from`, this video was
   already added: stop and say so. If it exists but was not merged, resume it (the commands below
   resume on their own).

## Step 2: Process the new video (in the video-scoper repo)

1. Stages 1–3 (keyframes, pages, evidence). It stops at the spec gate, that is expected:
   ```bash
   cd "<VS>" && ./run.sh run "<video-path>" --out "<STAGE>" --yes
   ```
   Long videos take minutes: run it in the background and wait for it to finish; do not poll.
2. Write the specs of every page in `STAGE` by reading
   `<VS>/.claude/skills/write-specs/SKILL.md` and following it exactly for `<STAGE>` (run its
   `video-scoper` commands from `<VS>` as `./run.sh ...`). Pages that obviously exist in the
   scope already (same `page_id` in `<scope-dir>/pages/index.json`) still need a spec: the merge
   uses it as the list of what the new video shows on that page.
3. Flows: `cd "<VS>" && ./run.sh stage flows "<STAGE>"`.

## Step 3: Merge into the scope

```bash
cd "<VS>" && ./run.sh merge "<STAGE>" "<scope-dir>" --dry-run
```

Read the report. Pages are matched by `page_id`. Before merging, check the "New pages" with
their screenshots against existing pages of the same route: if a "new" page is really an
existing page under a different id (no URL readable, OCR-garbled URL), say so in the final
report and treat it as that existing page in Steps 4–6 (fold its spec in by hand).
Show the user the new pages, enriched pages and new flows in a short list, then run it for real
(same command without `--dry-run`). The tag it prints (`s2`, `s3`, …) is used below as `<tag>`.

After the merge, in the scope:
- new pages are normal `pages/<id>/` folders, with frame names prefixed `<tag>_`;
- existing pages have `pages/<id>/additions/<tag>/` (spec.md, elements.json, evidence,
  screenshots, states of what the new video showed on that page) and any new state images in
  `pages/<id>/states/`;
- `flows.json` has the new flows with `"source": "<tag>"`; `merge-<tag>.md` lists everything;
- `sources.json` lists every recording with its width and `content_top`. If the new video's
  width or `content_top` differs, its evidence uses **its own** DPR / chrome height (printed by
  `scope_index.py` under "Recordings merged"): convert its px with that, not the scope's.

## Step 4: Fold the additions into the existing pages' specs

For every `pages/<id>/additions/<tag>/` (the merge report's "Existing pages with additions"):

1. Read the main `pages/<id>/spec.md` + `elements.json`, then the additions' `spec.md`,
   `elements.json`, `evidence.md` and look at their screenshots / states.
2. In the main `spec.md`, add only what is new, each marked `(added from <tag>)`: new sections or
   components, new states (under States observed), new text / data, new behaviour, URLs
   (e.g. a new tab or query parameter). Where the new video shows the same thing differently,
   note both under Unknowns rather than overwriting.
3. In the main `elements.json`, append the new elements. An addition with the same label and
   about the same position (±20 video px after the DPR conversion) as an existing element is
   the same element: keep the existing id. New ids must not clash with existing ids. Elements of
   new states carry `"state": "<label>"`.
4. Leave the `additions/` folder in place (it is the evidence for the `(added from <tag>)` lines).
5. `cd "<VS>" && ./run.sh check-specs "<scope-dir>" --page <id>` for each page you edited and
   each new page; fix every error it reports. (Do not run `drop-frames` or any stage on the merged
   scope: it holds frames from several videos. Fix frame problems in `STAGE` and merge again.)

## Step 5: Update the build plan

In `docs/video-scope/BUILD_PLAN.md`:

1. Route map: new routes and new page ids on existing routes (a new record of an existing route
   = one more seeded record, not a new page).
2. Entities: new entities and new fields of existing ones (one example value from the OCR).
3. Shared chrome: any change the new video shows in the header / nav / search bar / floating
   buttons (compare its screenshots with the existing layout).
4. Flow checklist: the new flows.
5. A section **Additions from `<tag>`** (`<video-path>`, date): exactly what will be built, as a
   checklist: shell changes, new pages, per enriched page the new sections / states / elements /
   records, new flows.

## Step 6: Build only the additions

Each as its own skill invocation, finishing one before the next, in this order:

1. `/video-shell <scope-dir>` **only** if Step 5 found shared-chrome changes (it extends what
   exists).
2. `/video-page <scope-dir> <page-id>` for each **new** page, in the build-order rules of
   `video-clone` Step 2 (detail pages first, then lists, then the rest).
3. `/video-page <scope-dir> <page-id>` for each **enriched** page: the route exists, so it
   extends it with only the `(added from <tag>)` sections, states, elements, writes and seed
   records (see video-page Step 1 on `additions/`).
4. `/video-flows <scope-dir>`: it checks every flow, so the new ones get wired and older ones are
   re-confirmed.
5. `/video-qa <scope-dir> <page-id>` for each new and enriched page.

## Step 7: Report

- the video, the tag, the staging folder
- pages added (route, record ids), pages enriched (what was added to each)
- states / elements added, entities and seed records added
- flows added / passing (from `qa/video-flows.md`)
- QA result line per page, `./scripts/verify.sh` result as-is
- anything left in `docs/domain/KNOWN_GAPS.md` and pages that may be duplicates (Step 3)
