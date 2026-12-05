# Video QA: Chart Document Error Report (`/test/chart-document-error-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/chart-document-error-report (2 screenshots, 11 states, 8 of them recording noise)
- Clone: http://localhost:3000/test/chart-document-error-report · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: Return To, title, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Title text | "Chart Document Error Report (HCA EF2 TESTN - Test) Facility: COCKNAMB" | "Chart Document Error Report (MCH EF2 TESTN - Test) Facility: MCCHAMB" (fictional org/facility per repo seed policy) | ⚠️ deliberate rename |
| 3 | UI | Slate page background, centred work area ≈53% wide, dark-green top band, pale body | present | present, same proportions (s9_00-02-48) | ✅ |
| 4 | UI | Narrow green column right of the work area | present | present | ✅ |
| 5 | UI | Bordered grid panel centred in body, 3 columns × 5 rows, scrollbar arrows | present | present, ▲/▼ scrollbar | ✅ |
| 6 | UI | Required-column asterisk | only on the focused column (Database at 02:33; From/Thru at 02:48) | asterisk on all three headers always | ⚠️ |
| 7 | UI | Focused cell filled green with dropdown arrow, blue focus | yes | yes (green fill, ▼, blue outline) | ✅ |
| 8 | UI | Bottom action bar with Cancel / OK at right + small icon row | present | present | ✅ |
| 9 | UI | Application Database Lookup modal: dark title bar, red close, Search field, "No matches found", Prior/Next disabled, Cancel | present (02:35) | present; plus right panel Identifier/Mnemonic/Name, Active/Inactive/Both and an OK button | ➕ extra side panel / OK not seen in the frame |
| 10 | UI | Lookup Search pre-filled with the typed value | "ALL" | empty when opened from the empty cell | ⏭️ depends on typed value |
| 11 | UI | Date calendar modal: title "Date", month caption, Sun–Sat, day grid, << < Today > >>, Date input, Cancel / Ok | present (August 2026) | present (current month December 2026) | ✅ |
| 12 | UI | Warning modal: triangle icon, text, Yes (green, default) / No centred | present | present, Yes focused + green | ✅ |
| 13 | Typography | Verdana loaded on all roles | Verdana | Verdana, fonts.check true | ✅ |
| 14 | Typography | Title 17 px; product segment bold, "Facility:" regular, facility value bold | per §1a | title 17 px 700 / parenthetical 400 / value bold | ✅ |
| 15 | Typography | Header tile labels 13 px 700 | 13 px | 13 px 700 #d4d2d3 / #a7a5a6 | ✅ |
| 16 | Typography | Grid column headers | ≈16 px dark #3c4957 | 16 px 400 #2e3540 | ✅ |
| 17 | Typography | Cancel / OK buttons 16 px #1f3c42 | 16 px | 16 px 400 #1f3c42 on #b4c0ce | ✅ |
| 18 | Typography | Warning text | ≈18 px #475c6f | visually ≈ body size, matches screenshot proportion | ⚠️ not measured exactly |
| 19 | Text | "Database", "From Date", "Thru Date", "Cancel", "OK", "Application Database Lookup", "No matches found", "Prior", "Next", "Warning! Using ALL databases or BEGINNING->END date range can take a long time. Continue?", "Yes", "No", "Today" | as spec | all present exactly | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 21 | Responsive | 1280 | — | ok | ✅ |
| 22 | Responsive | 1024 | — | ok | ✅ |
| 23 | Responsive | 768 | — | ok, no h-scroll | ✅ |
| 24 | Responsive | 390 | More/Help hidden | ok, More/Help hidden | ✅ |
| 25 | Function | Database lookup arrow opens Application Database Lookup | opens | opens, focus in Search | ✅ |
| 26 | Function | Lookup closes on Esc / Cancel | closes | Esc closes | ✅ |
| 27 | Function | From/Thru lookup arrow opens Date calendar; Esc closes | opens | opens; Esc closes | ✅ |
| 28 | Function | Typing ALL / BEGINNING / END in row 1 then OK → Warning modal | Warning (02:50) | Warning modal shown | ✅ |
| 29 | Function | OK with empty grid | not shown | "Error — 3 required fields are missing!" dialog | ✅ sensible |
| 30 | Function | Warning "No" closes | not observed | closes | ✅ |
| 31 | Function | Warning "Yes" runs report | not shown | not exercised (would queue a report) | ⏭️ |
| 32 | A11y | Grid inputs named "Database row 1" etc.; lookup buttons "Look up Database row 1"; dialogs role=dialog with names | — | as stated | ✅ |
| 33 | Console | No errors | — | none | ✅ |
| 34 | Data | Report write | — | not exercised | ⏭️ |

## Top mismatches
1. Asterisk shown on all three column headers; in the video it follows the focused column — grid header rendering in the report-prompt component (`frontend/app/test/chart-document-error-report/page.tsx` → shared RoutineFields / report grid).
2. Application Database Lookup shows a side panel (Identifier/Mnemonic/Name, Active/Inactive/Both) and OK not visible in the 02:35 frame — `frontend/components/common/LookupModal` (shared; may be correct for other lookups).
3. Title org/facility renamed (HCA/COCKNAMB → MCH/MCCHAMB) — deliberate fictionalisation, listed for awareness only.

## Not verified
- "Yes" on Warning (report run) not exercised to avoid creating data.
- Exact pixel positions (camera footage); colours compared by eye against camera-shifted values.
- `resize_window` not used (shared Chrome window); widths checked in a same-origin iframe.
