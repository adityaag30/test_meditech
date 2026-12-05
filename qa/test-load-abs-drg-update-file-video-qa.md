# Video QA: Load ABS DRG Update File (`/test/load-abs-drg-update-file`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/load-abs-drg-update-file (3 screenshots, 3 states; `drawer-hca` here is the real Warning dialog, not recording noise)
- Clone: http://localhost:3000/test/load-abs-drg-update-file · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 17 Match · ❌ 7 Mismatch · ⚠️ 8 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

Video px → CSS px: s4 frame, app spans video x≈50→1868, CSS ≈ (video x − 50) × 1.056 (estimate).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Load ABS DRG Update File (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles; empty right rail; green bottom bar with Cancel / Load at right | yes | yes | ✅ |
| 2 | UI | Centred column starts at x≈581, intro box ≈741 px wide | 581→1322 | 540→1260 (720 px) | ⚠️ |
| 3 | UI | Intro paragraph wraps to 3 lines | 3 lines | 4 lines | ❌ |
| 4 | UI | Info grid narrower than the intro (≈545 px, label ≈1/3) | 581→1126 | full column 540→1260 | ❌ |
| 5 | UI | Include Version frame ≈532 px wide | 581→1113 | 540→1260 | ⚠️ |
| 6 | UI | Grouper Update list ≈349 px wide with scroll arrows, centred blue header, first row green | narrow, arrows, centred header | full column width, no arrows, left-aligned header, no row highlight | ❌ |
| 7 | UI | Checkboxes: 3 ticked, "Load GEMs if available" unticked | yes | yes (native blue-accent checkboxes vs grey MEDITECH boxes) | ⚠️ |
| 8 | UI | Include Version active (green with ▾) on load; Load disabled until a version is chosen | yes | field not green on load; Load disabled until filled | ⚠️ |
| 9 | UI | "Grouper Versions Found on WEB" dialog: single list "WEB Grouper Versions" 43.1 → 26, Prior / Next / Cancel | yes | **crashes** — Next.js runtime error `(data ?? []).map is not a function` | ❌ |
| 10 | UI | Warning dialog ≈650 px wide, yellow ⚠ triangle, "All steps must be completed in the TEST system first, and then in the LIVE system." / "Proceed?", Yes / No | 657→1342 | 832→1088 (256 px, text wraps), blue "?" icon | ❌ |
| 11 | UI | Warning default button | "No" highlighted green | focus on "Yes" | ⚠️ |
| 12 | Data | Info grid values | HCAEF2 / EF2 TEST / 39 / 43.1 | MCHEF2 (deliberate rename, BUILD_PLAN §identity) / EF2 TEST / 39 / 43.1 | ✅ |
| 13 | Text | Intro paragraph wording | as quoted | identical | ✅ |
| 14 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 15 | Typography | Title 17/700 "Load ABS DRG Update File" | ≈258 px | 250 px (−3%) | ✅ |
| 16 | Typography | "From Universe" | ≈115 px | 117 px | ✅ |
| 17 | Typography | "Include Version" | ≈121 px | 124 px | ✅ |
| 18 | Typography | "Download Grouper programs and files" | ≈296 px | 305 px (+3%) | ✅ |
| 19 | Typography | Warning body ≈16 px | 16 | 14 px | ⚠️ |
| 20 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll | ✅ |
| 24 | Responsive | 768 | panel hidden | panel hidden, no h-scroll | ✅ |
| 25 | Responsive | 390 | one column | no h-scroll | ✅ |
| 26 | Function | Include Version picker opens the version list | 00:00:09 | crashes the page (API returns `{items: […]}`, component maps the object) | ❌ |
| 27 | Function | Typing 41.1 enables Load | 41.1 shown at 00:00:13 | yes | ✅ |
| 28 | Function | Load → Warning "Proceed?" | 00:00:15 | yes | ✅ |
| 29 | Function | No closes the Warning without running | — | closes, stays on page | ✅ |
| 30 | A11y | Lookup button name | "Look up Include Version"-style | "Grouper Versions Found on WEB" | ⚠️ |
| 31 | A11y | Focus after Warning closes returns to Load | — | goes to Return To | ⚠️ |
| 32 | Console | Errors | — | runtime TypeError when opening the version list | ❌ (counted in 9/26) |
| 33 | Function | Yes → load runs, buttons grey, then main menu | 00:00:17–00:00:24 | not exercised (would write a load run) | ⏭️ |
| 34 | Function | Cancel / Close | not shown | not clicked | ⏭️ |

## Top mismatches
1. Opening the Include Version list crashes the page: `GET /api/grouper-updates/web-versions` returns `{"items": [...]}` but `frontend/components/GrouperRoutines/WebVersionsModal.tsx:36` does `(data ?? []).map` on it (typed `WebVersion[]`). Fix the shape in `frontend/components/GrouperRoutines/api.ts` / the modal, or the backend response — whichever side drifted.
2. Warning dialog is 256 px wide instead of ≈650, with a "?" icon instead of the yellow warning triangle, and focuses Yes instead of No — `frontend/components/GrouperRoutines/LoadDrgUpdateScreen.tsx` (dialog props) / `frontend/components/common/ErrorDialog`.
3. Info grid, Include Version frame and Grouper Update list all stretch to the 720 px column; the recording has a 545 px grid and a 349 px scrollable list with a centred header and green first row — `LoadDrgUpdate*.module.css`.
4. Intro text wraps to 4 lines (column 720 px vs ≈741 px).
5. Native checkboxes instead of the MEDITECH grey boxes.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- The web-versions list content (43.1 … 26) could not be compared because the dialog crashes.
- The load run (Yes) was not exercised to keep shared data unchanged.
