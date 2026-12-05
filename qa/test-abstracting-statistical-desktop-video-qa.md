# Video QA: Abstracting Statistical Desktop (`/test/abstracting-statistical-desktop`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abstracting-statistical-desktop (8 screenshots, 4 states)
- Clone: http://localhost:3000/test/abstracting-statistical-desktop · 2026-12-06 · live tab 1512×805 (shared window, not resized); 1920 and responsive widths measured in an off-screen same-origin iframe
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 4 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar, title "Abstracting Statistical Desktop (EF2 TEST - TEST)", More/Help/User/Close | present (Close cut off by camera) | present | ✅ |
| 2 | UI | Green banner, two-line centred caption "Unfinalized Accounts" / "06/26/26 - 07/31/26" | present | present, bold, centred | ✅ |
| 3 | UI | Status tabs Unfinalized (selected) / Finalized / Other ABS Statuses | 3 equal tabs | 3 equal tabs, Unfinalized selected | ✅ |
| 4 | UI | Group-by tabs 6 + 5, bordered | all look enabled | same labels/order; Specialty, Coder, Worklist User, Worklist Status, Provider rendered disabled | ⚠️ |
| 5 | UI | Facility × date grid: blue first column, day columns, Range Total, Total row | present | present, sticky first column, scrolls horizontally | ✅ |
| 6 | UI | Grid scroll position: first visible day column directly right of Facility | 07/26/26 adjoins Facility | grid scrolled to end (scrollLeft 3904); a partial 07/25/26 column shows numbers (e.g. "442") between Facility and 07/26/26 with its header hidden | ⚠️ |
| 7 | UI | Selected cell green | #69b060 behind 523 | green cell on click | ✅ |
| 8 | UI | Drill-down tabs (Patient Class selected) 6 + 4 | present | present, same order; same disabled subset as #4 | ⚠️ |
| 9 | UI | Drill-down table Patient Class × facility + Total | present | present, values 96/166/106/23/86/19/27/523 match | ✅ |
| 10 | UI | Bar chart panel title "<Facility> Unfinalized Patient Class Count For 07/28/26", blue horizontal bars | present | present | ✅ |
| 11 | UI | Line chart "Total Unfinalized Count" when Total row selected (state dropdown-5k) | present | default view shows it | ✅ |
| 12 | UI | Right rail groups Daily/Monthly/Yearly; Summary/Detail; Coding/Productivity; Coder Capacity/Recalculate Capacity; Preferences, selected items on light bars | present | present; Daily/Detail/Coding selected | ✅ |
| 13 | UI | "Recalculate Capacity" rail label | one line | wraps "Recalculate / Capacity" (rail narrower than recording) | ⚠️ |
| 14 | UI | Bottom bar Criteria, Print/Download; Download Details, Display Details (right, two-line) | present | present | ✅ |
| 15 | UI | Facility names | HCA Florida … | fictional "Marlowe Coast …" (seed policy) | ✅ |
| 16 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 17 | Typography | Title width | 472 video px | 461 (−2.3%) | ✅ |
| 18 | Typography | Banner "Unfinalized Accounts" bold | 199 video px | 17px/700, 200 px | ✅ |
| 19 | Typography | Tabs / grid text | ≈16 px | 15px/18px (tabs 400, headers 700) | ✅ |
| 20 | Typography | "Range Total" header width | 106 | 101 (−5%) | ⚠️ |
| 21 | Typography | Rail items, bar buttons 16 px 400 | 14–16 px | 16px/400/20px | ✅ |
| 22 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | panel narrows | no h-scroll | ✅ |
| 26 | Responsive | 768 | panel → menu | panel hidden; "Statistical desktop views" menu button | ✅ |
| 27 | Responsive | 390 | one column | no h-scroll; title wraps; menu button | ✅ |
| 28 | Function | Click a day cell → drill-down for that facility/date | observed | drill-down table + bar chart "For 07/28/26" | ✅ |
| 29 | Function | Total row selected → line chart | observed | line chart | ✅ |
| 30 | Function | Monthly → month columns, banner date range changes | observed | "Feb 2026"…"Jul 2026", banner 02/01/26 - 07/31/26 | ✅ |
| 31 | Function | Return To → main menu | observed | link to /test | ✅ |
| 32 | Function | Other Productivity Statistics empty view | observed (entry not shown) | not located | ⏭️ |
| 33 | Function | Criteria / Print/Download / Download Details / Display Details | not observed | not exercised | ⏭️ |
| 34 | Console | errors | — | none seen during checks | ✅ |
| 35 | A11y | Group-by tabs exposed as buttons/tabs with names | — | named | ✅ |
| 36 | Data | read-only screen | — | — | ⏭️ |
| 37 | Function | Facility row selection → "<Facility> Unfinalized Count" chart | observed | not exercised | ⏭️ |

## Top mismatches
1. Daily grid scroll offset leaves a headerless partial 07/25/26 column next to Facility — `frontend/components/StatisticalDesktop/StatGridTable.tsx` (initial scrollLeft / sticky first-column width; header and body sticky cells differ).
2. Several group-by / drill-down tabs disabled where the recording shows all enabled — `frontend/components/StatisticalDesktop/TabRow.tsx`.
3. Rail too narrow: "Recalculate Capacity" wraps — panel width in `StatisticalDesktop.tsx` (recording rail ≈171 px).
4. Grid header text a little narrow (15 px vs recorded ≈16 px) — `StatisticalDesktop.module.css`.

## Not verified
- Live 1920 viewport not used (shared window); 1920/responsive measured in iframes.
- Other Productivity Statistics view, Criteria dialog, Download/Display Details not exercised.
