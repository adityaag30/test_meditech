# Video QA: ABS Coder Capacity (`/test/abs-coder-capacity`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-coder-capacity (7 screenshots, 7 states)
- Clone: http://localhost:3000/test/abs-coder-capacity · 2026-12-05 · Viewport 1512×829 (shared Chrome window; not resized so parallel QA tabs are not disturbed — 1920 checked in an off-screen 1920 px iframe)
- Result: ✅ 22 Match · ❌ 1 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: E logo + Return To, title, More/Help/User/Close tiles | present | present, same order | ✅ |
| 2 | UI | Green context banner, centred 2-line caption | "Turnaround" / "2026" centred | same | ✅ |
| 3 | UI | Date-range grid (≈30% width, 2 cols × 3 rows, + × controls) | left of centre, 3 rows, "+ ×" below | same layout; + × appear when a cell is active | ✅ |
| 4 | UI | Capacity grid (≈56% width, 4 cols, ~7 rows, title strip) | blue "Capacity" strip, grey date/weekday cols, white override col | same structure and 7 rows | ✅ |
| 5 | UI | Right rail items Daily…Preferences, faded vs. active | Yearly, Detail, Coder Capacity on full-width light-grey bars (#a2a2a4); others faded | only Coder Capacity on a light bar; Yearly/Detail plain dark text without bar | ❌ |
| 6 | UI | Bottom bar Cancel / Save at right | right end | right end | ✅ |
| 7 | UI | Colours: banner #2e7b45, main #919da7, rail #687d5c (camera-cast) | as listed | banner rgb(60,128,72), main rgb(165,179,192), rail rgb(107,134,96) | ⚠️ main area lighter than measured (camera cast makes exact match unverifiable) |
| 8 | UI | Active cell highlight green | #67b05f | green with dropdown arrow | ✅ |
| 9 | UI | Current Capacity values | blank in every frame | "8" per day (DB value) | ➕ (data-driven; format unknown per spec) |
| 10 | Typography | Family Verdana, loaded, no default fonts on controls | Verdana (plan §1a) | all 35 text nodes Verdana; `document.fonts.check` true; 0 controls off-family | ✅ |
| 11 | Typography | Title bar 17 px, bold product segment | ≈17/700 | 17px 700 "ABS Coder Capacity" + 400 rest | ✅ |
| 12 | Typography | Return To label 13 px bold | 13/700 | 13px 700 | ✅ |
| 13 | Typography | Banner caption bold | ≈17–18 bold | 17px 700 | ✅ |
| 14 | Typography | Grid headers / body / rail / buttons 16 px 400 | 16 (plan scale) | 16px 400, lh 20 | ✅ |
| 15 | Responsive | 1920 | no h-scroll | scrollWidth 1920, 0 clipped controls | ✅ |
| 16 | Responsive | 1440 | no h-scroll | 1440, 0 clipped | ✅ |
| 17 | Responsive | 1280 | no h-scroll | 1280, 0 clipped | ✅ |
| 18 | Responsive | 1024 | no h-scroll | 1024, 0 clipped | ✅ |
| 19 | Responsive | 768 | no h-scroll, panel → menu | 768, 0 clipped | ✅ |
| 20 | Responsive | 390 | no h-scroll | 390, 0 clipped | ✅ |
| 21 | Text | All spec strings (title, banner, grid headers, 9 rail items, Cancel/Save, toolbar) | present | all present; extra "Recalculate Capacity" rail item fills the spec's "Re…" | ✅ |
| 22 | Function | From Date cell → Date modal | modal-date opens | cell activates (green + arrow); arrow opens Date modal (month grid, << < Today > >>, *Date, Cancel/OK greyed) | ✅ |
| 23 | Function | Date modal OK greyed until date chosen, fills cell | yes | OK enabled after picking a day; value written "12/16/26" | ✅ |
| 24 | Function | Date modal size/position | ≈620 px wide, centred lower over grids | ≈40% of viewport, sits higher (over capacity grid) | ⚠️ |
| 25 | Function | Thru Date → range fills capacity grid with weekday rows | Thursday/Friday rows | Wednesday/Thursday rows for 12/16–12/17 | ✅ |
| 26 | Function | Typing a date straight into the active cell | not observed | typed text ignored (picker only) | ⏭️ not in video |
| 27 | Function | Override Capacity cell → Keypad/Calculator modal, 9 9 OK writes "99" | "99" in row 1, next row becomes active | "99" in row 1; row 1 stays active | ⚠️ |
| 28 | Function | Cancel → Abstracting Statistical Desktop | page changed to statistical desktop | in-app "Changes will not be saved. Exit anyway?" Yes/No, then navigates to `/test/abstracting-statistical-desktop` | ⚠️ (confirmation not visible in video; may be the 3 s gap) |
| 29 | Function | Opened from Other Productivity Statistics (banner "Other Productivity Statistics / 2025-2026") | state seen 00:04:32 | not exercised here (qa/video-flows.md #197/#198 pass) | ⏭️ |
| 30 | Data | Save persists override | not observed | not exercised (shared-data write avoided) | ⏭️ |
| 31 | A11y | Names on all links/buttons; rail faded items disabled | — | 0 unnamed controls; faded items `disabled` buttons; Return To link /test | ✅ |
| 32 | Console | No errors | — | none during checks | ✅ |

## Top mismatches
1. Right rail: Yearly and Detail should sit on full-width light-grey bars like Coder Capacity (video #a2a2a4) — `frontend/components/CoderCapacityRoutines/` (`statisticsActions`) / shared action-panel styling.
2. After Keypad OK the next Override Capacity row should become active — `frontend/components/CoderCapacityRoutines/CapacityOverride*`.
3. Cancel shows an exit confirmation not seen in the recording — `frontend/components/CoderCapacityRoutines/CoderCapacityScreen.tsx` (L67).
4. Date modal sits higher / narrower than the recording — `frontend/components/common/DateModal/DateModal.tsx`.

## Not verified
- Exact pixel geometry at 1920 in a real 1920 window (shared window not resized; iframe used for overflow checks only).
- Save round-trip (avoided shared-data writes); Other Productivity Statistics variant; keypad Calculator tab.
