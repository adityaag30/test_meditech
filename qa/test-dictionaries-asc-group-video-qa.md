# Video QA: ASC Group Dictionary (`/test/dictionaries/asc-group`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/asc-group-dictionary (4 screenshots, 3 states)
- Clone: http://localhost:3000/test/dictionaries/asc-group (+ `/report`) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ASC Group Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + Return To / More / Help / User / Close | present | present | ✅ |
| 2 | UI | Empty green record band | present | present | ✅ |
| 3 | UI | View mode: centred form, ASC Group green dropdown + Mnemonic/Active/Name/Source grid | centred, blue labels, grey values | same | ✅ |
| 4 | UI | Right sidebar View / Report, active on light bar | View highlighted (View), Report highlighted (Report) | same | ✅ |
| 5 | UI | Footer in View mode | (not visible in video) | disabled "History" button centred | ➕ |
| 6 | UI | Report mode: Include (All/Selected/Range) + Active (Yes/No/All) side by side, ASC Group list box (5 rows, + ×), From/Thru Mnemonic, Format (Summary/Detail), OK at right of footer | column at ≈39% of main width | all present; column starts at 636 px at 1920 (video ≈700 px) | ⚠️ (≈60–70 px further left) |
| 7 | UI | Default report selections All / Yes / Summary | as listed | same | ✅ |
| 8 | UI | ASC Group Lookup modal: dark title + red ×, green Search, "No matches found", right column Identifier / Mnemonic (highlighted) / Name, footer Prior Next (dim), Cancel, OK | present | identical structure | ✅ |
| 9 | UI | Lookup from Report list adds "Selected Items" and dim "Unselect All" | present | present | ✅ |
| 10 | UI | Lookup OK state when nothing selected | dimmed | dimmed from View mode; **enabled** from the Report list | ⚠️ |
| 11 | Typography | Verdana loaded, no off-family controls | Verdana | 18/18 nodes Verdana; fonts.check true; 0 off-family | ✅ |
| 12 | Typography | Title 17 px bold name / 400 rest; "SEFHIM" bold | as screenshot | 17px 700 / 400 | ✅ |
| 13 | Typography | Tile labels 13 px bold | 13/700 | 13px 700 | ✅ |
| 14 | Typography | Form labels / sidebar / grids 16 px 400 | 16 | 16px 400 lh 20 | ✅ |
| 15 | Typography | Dialog title 17 px bold | 17/700 | 17px 700 | ✅ |
| 16 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 17 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 18 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 19 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped (report column at 196 px) | ✅ |
| 20 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 21 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 22 | Text | All spec strings (title, labels, View/Report, tile labels, report options, "Unselect All" / "Detail" OCR misreads fixed) | present | all present | ✅ |
| 23 | Function | ASC Group dropdown arrow → ASC Group Lookup | opens | opens with focus in Search | ✅ |
| 24 | Function | Lookup Cancel closes | closes | closes | ✅ |
| 25 | Function | Lookup Esc closes | — | closes | ✅ |
| 26 | Function | Report sidebar → Report mode | switches | navigates to `/report`, Report highlighted | ✅ |
| 27 | Function | Include → Selected, Active → No | radios change | change | ✅ |
| 28 | Function | Report list row → active green row with arrow + "+ ×" → lookup | opens | opens | ✅ |
| 29 | Function | Close → Main Menu | page changed to main menu | Close link `/test` | ✅ |
| 30 | Function | Report OK → preview | not exercised | not exercised (empty dictionary, no criteria chosen) | ⏭️ |
| 31 | A11y | Names on all controls; focus restored after modal closes | — | 0 unnamed controls; after Esc focus falls to `<body>` instead of the trigger | ⚠️ |
| 32 | Console | No errors | — | none | ✅ |
| 33 | Data | ASC Group dictionary empty ("No matches found") | empty | empty (matches recording) | ⏭️ no write path observed |

## Top mismatches
1. Report-criteria column sits ≈60–70 px left of the recorded position at 1920 — shared dictionary report layout (`frontend/app/test/dictionaries/[dictionary]/report/` / its report-criteria component).
2. Lookup OK should stay disabled until a row is selected when opened from the Report list — `frontend/components/common/LookupModal/LookupModal.tsx`.
3. Focus is not returned to the trigger after closing the lookup with Esc — `LookupModal` / shared Modal primitive.

## Not verified
- Exact geometry in a real 1920 window; Report OK → preview (no entries to report).
