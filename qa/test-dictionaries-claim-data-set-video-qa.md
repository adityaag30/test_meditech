# Video QA: Claim Data Set Dictionary (`/test/dictionaries/claim-data-set`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/claim-data-set (0 screenshots — compared against the 2 frames in `view/`, 0 states)
- Clone: http://localhost:3000/test/dictionaries/claim-data-set?mode=edit (video shows Edit mode, empty) · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 22 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Claim Data Set Dictionary (EF2 TEST - TEST)" + tiles | present | present | ✅ |
| 2 | UI | Empty green band | empty | empty | ✅ |
| 3 | UI | Header group: Claim Data Set green lookup with arrow; Mnemonic / Active / Name | present | present | ✅ |
| 4 | UI | Required markers | "* Active" and "* Name" (frame) | "* Active", "Name" without * | ⚠️ |
| 5 | UI | Type group: * Type / Use Dictionary / * Panel Code | present | present | ✅ |
| 6 | UI | Data Values list (header, empty rows, scroll arrows) | header + 4 empty rows + vertical scroll arrows | header + empty rows; no scroll arrows; "+ ×" add/remove icons below | ⚠️ |
| 7 | UI | Data Value Ranges: blue header bar + From / Thru grid | present, grid with scroll arrows | present | ✅ |
| 8 | UI | Form column width / position | ≈62% of app width, header & type groups ≈ half of the column | ≈80% of app width at 1512 px; same internal proportions | ⚠️ |
| 9 | UI | Right panel View / Edit / Report, Edit highlighted | Edit highlighted (others faint) | Edit highlighted, View/Report visible | ✅ |
| 10 | UI | Bottom bar centred History (faint) | faint centred button | faint (disabled) History centred | ✅ |
| 11 | Typography | Verdana loaded and used everywhere | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 12 | Typography | Title | 17 px bold | 17px / 700 / 22px | ✅ |
| 13 | Typography | Field labels | ≈16–18 px regular | 16px / 400 / 20px rgb(31,42,56) | ✅ |
| 14 | Typography | List/grid headers (Data Values, From, Thru) | ≈16–18 px | 16px / 400 | ✅ |
| 15 | Typography | "Data Value Ranges" bar | #1b3156 on #58759f | rgb(29,49,87) on rgb(112,150,200), 16px | ✅ |
| 16 | Typography | Panel + footer | 16 px | 16px / 400 / 20px | ✅ |
| 17 | Text | All spec strings | per spec | all present | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | — | no h-scroll | ✅ |
| 23 | Responsive | 390 | — | no h-scroll, nothing escapes its container | ✅ |
| 24 | Function | Claim Data Set selector opens the lookup (claim-data-set-am-provres) | lookup list appears 00:17:53–00:17:55 | "Claim Data Set Lookup" opens (Search, Name/Active/Mnemonic/Type grid, Identifier/Mnemonic/Name/Type sort, Active/Inactive/Both, Prior/Next/Cancel/OK); Esc closes | ✅ |
| 25 | A11y / Console | Controls named; no console errors | — | named; no errors | ✅ |
| 26 | Extra | "+ ×" add/remove icons under Data Values | not shown (scroll arrows instead) | present | ➕ |
| 27 | Function | Selecting a record from the lookup / Save | not observed on this page | not exercised | ⏭️ |
| 28 | Function | View / Report / History | none observed | not exercised | ⏭️ |
| 29 | Function | Return To / More / Help / User / Close | none observed | not clicked | ⏭️ |

## Top mismatches
1. Form column is wider than recorded (≈80% vs ≈62% of the app width) — `frontend/lib/dictionaries/claim-data-set.ts` layout or the shared dictionary form container.
2. Data Values list shows "+ ×" icons instead of the recorded vertical scroll arrows.
3. "Name" lacks the required "*" marker shown in the frame.

## Not verified
- Pixel comparison at 1920×990 (window not resized). Scope has no `screenshots/` folder; compared with the `view/` frames.
- Record selection / save not exercised (no observed behaviour; shared seed).
