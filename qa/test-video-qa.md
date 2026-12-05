# Video QA: Main Menu (EFS TEST) (`/test`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/main-menu-efs-test (1 screenshot, 40 state images; ~30 are browser/bookmark-bar recording noise and are N/A)
- Clone: http://localhost:3000/test · 2026-12-05 · Viewport 1920×990 (same-origin iframe at 1920 CSS px; the shared Chrome window is 1512 px and was not resized so parallel QA tabs are not disturbed)
- Result: ✅ 30 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Section order | title bar, green context strip, canvas with cascade at left/mid-height, right green rail, bottom bar with centred Subdivisions | same order and placement (cascade vertically centred, rail at x≈1800) | ✅ |
| 2 | UI | Title bar colour | #211d1e | rgb(35,31,32) #231f20 | ✅ |
| 3 | UI | Context strip colour | #387643–#3f7746 | #3c8048 | ✅ |
| 4 | UI | Canvas background | #98a2ab (other recordings #8f9da8–#9ba7b1) | #a5b3c0, lighter than every measured sample | ⚠️ |
| 5 | UI | Right rail / bottom bar | green ≈#667b5a | #6b8660 | ✅ |
| 6 | UI | Menu rows | grey #a7a8ac, open path green bold, last-used row bright green (#70c165/#70b26e) | rows #a7a8ac, open path green bold, last-used row #70b26e | ✅ |
| 7 | UI | Subdivisions button | #a2afbf | #b4c0ce | ✅ (camera tolerance) |
| 8 | UI | Header tiles More / Help / User (HB) / Close, Return To logo tile | present with icons | present with icons | ✅ |
| 9 | Typography | Family | Verdana (BUILD_PLAN 1a) | Verdana, `document.fonts.check` true | ✅ |
| 10 | Typography | Title bar title | 17 px / 22 lh, bold product/values, width 536 | 17 px / 22 px, bold segments, width 536 | ✅ |
| 11 | Typography | Tile labels (More, Help, User, Close) | 13 px 700 #a7a5a6 | 13 px 700 rgb(167,165,166) | ✅ |
| 12 | Typography | "Return To" label | 13 px 700, ~72 px | 13 px 700, 72 px; colour #d4d2d3 (plan says #a7a5a6) | ⚠️ |
| 13 | Typography | Context strip | 16 px / 18, #143818 | 16 px / 18 px rgb(20,56,24) | ✅ |
| 14 | Typography | Menu rows | 16 px / 20, #2e3540, open path 700 | 16 px / 20 px rgb(46,53,64); "Administrative" 700 | ✅ |
| 15 | Typography | Rail items | 16 px #22331d | 16 px rgb(34,51,29) | ✅ |
| 16 | Typography | Subdivisions | 16 px #1f3c42, ~100 px | 16 px rgb(31,60,66), 100 px | ✅ |
| 17 | Text | Context strip timestamp | "08/01/26 08:13 EDT" | "12/05/26 22:50" (local time, no zone suffix, per the repo timestamp rule) | ⚠️ |
| 18 | Text | Column 1 | Clinical, Administrative, Ancillary, Info Systems, Emulate Person | identical | ✅ |
| 19 | Text | Column 2 (Administrative) | Abstracting/Case Mix, Health Information Management, Medical Records Management, Registration | identical | ✅ |
| 20 | Text | Column 3 (Abstracting/Case Mix) | 8 items, Abstracting Coder Desktop … System Management | identical 8 items ("Submission" spelled correctly) | ✅ |
| 21 | Text | Dictionaries submenu | 28 items Parameters … Worklist | 28 identical items | ✅ |
| 22 | Text | Coding submenu | 24 items | 24 items, Abstracting Code Edit … | ✅ |
| 23 | Text | Grouper Version Update submenu | Load Annual DRG Update … List Complication/Comorbidity | 11 items, same | ✅ |
| 24 | Text | HIM submenu | MPI Desktop … Echart Desktop, rule, Reports, System Management, Dictionaries | same 10 items | ✅ |
| 25 | Text | MRM → System Management | View Locks … List Parameters (8) | same 8 | ✅ |
| 26 | Text | Audit Trails and Reports | 6 reports incl. Folder/User, Current Scan Status | same 6 ("Transfer to MRM Storage") | ✅ |
| 27 | Function | Cascade open on click (Administrative → Abstracting/Case Mix → Dictionaries → Coding) | columns open rightwards, open item bold green | opens, `aria-expanded=true` on each | ✅ |
| 28 | Function | Risk Adjustment Models (state drawer-chat) | 6th column, cascade scrolls left | 6th column with 4 HCC items, canvas scrollLeft 207 | ✅ |
| 29 | Function | Other Vendor Encoder submenu | single "Other Vendor Encoder Parameters" | opens | ✅ |
| 30 | Function | "View Background Jobs" | opens a further submenu | plain button, no `aria-haspopup`, nothing opens | 🚫 |
| 31 | Function | Last-used item highlighted on return | yes | cascade reopens on the last launched item (from Recent) | ✅ |
| 32 | Function | Rail Back / Home / Recent | Back closes a column, Home collapses, Recent lists recent routines | Back 4→3 cols, Home → 1 col, Recent lists launched routines | ✅ |
| 33 | Function | Leaf links (APGAR Score, Custom Output, Patient Class, Hold Reason) | open the dictionaries | hrefs /test/dictionaries/<slug> | ✅ |
| 34 | Function | Session prompt + MIS Facility / HIM Department lookups | shown on first entry | only shown when the session context is unconfigured; context is configured, not exercised (would write) | ⏭️ |
| 35 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width (scrollWidth = innerWidth); 390: title wraps, ☰ menu, columns stack | ✅ |
| 36 | A11y | Menu semantics | — | `role=menu`/`menuitem`, `aria-haspopup`, `aria-expanded` kept in sync; Return To is a link to /test | ✅ |
| 37 | Console | Errors on load / during checks | — | none | ✅ |
| 38 | Function | Loading dim before routine opens | dim backdrop | not exercised (a launch writes to the Recent/Frequent log) | ⏭️ |
| 39 | Data | Writes persist | — | not exercised (shared data) | ⏭️ |

## Top mismatches
1. "View Background Jobs" has no submenu (spec: "has a further submenu"). Likely file: the menu tree definition used by `frontend/components/MainMenu/MainMenuScreen.tsx` (menu data, `frontend/lib/` main-menu tree).
2. Canvas background #a5b3c0 is lighter than every measured sample (#8f9da8–#9ba7b1). Likely file: AppScreen / design tokens (`frontend/app/globals.css`).
3. Timestamp lacks the "EDT" suffix shown in the video (repo rule forbids zone labels; deliberate deviation candidate). `frontend/components/MainMenu/MainMenuScreen.tsx` context fields.
4. "Return To" label colour #d4d2d3 vs plan #a7a5a6 (TitleBar).

## Not verified
- Session prompt and its two lookups (only shown when the session context is unconfigured; would require a write).
- Launch dim transition and Recent/Frequent recording (each launch writes a usage row).
- Recording width check at 1920 used an iframe; Chrome window itself was not resized (shared with other agents).
