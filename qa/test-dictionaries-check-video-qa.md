# Video QA: Check Dictionary (`/test/dictionaries/check`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/check (2 screenshots, 3 states; drawer-afgar / drawer-claim-data-sclaim-data / drawer-name are mislabelled frames — drawer-name is the dimmed screen behind the Check lookup)
- Clone: http://localhost:3000/test/dictionaries/check and /test/dictionaries/check/ABS%20CODER · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Check Dictionary (EF2 TEST - TEST)" + header tiles | present | present | ✅ |
| 2 | UI | Green title band: caption "ABS CODER - Abstract Coder Required" left, "Last Edit: …" right on the same line | one line | caption on line 1, Last Edit dropped to a second line at the right | ⚠️ |
| 3 | UI | Tab strip Main / Standard Instructions / Customer Instructions / State Subm Fields, centred | present | present | ✅ |
| 4 | UI | Form column width ≈62% (x 286→1475 of 1920) | 286→1475 | 267→1533 at 1920 | ✅ |
| 5 | UI | Check selector framed box; green lookup field with arrow when empty | present | present | ✅ |
| 6 | UI | Identity block Mnemonic / Active / Name / Source / Reg Type Class with values | present | present | ✅ |
| 7 | UI | State list with header, 3 rows, scroll arrows | scroll arrows visible | rows present, no scroll arrows | ⚠️ |
| 8 | UI | Check Level checklist; "Field" only in empty form; Final + File ticked for ABS CODER | as described | exactly as described | ✅ |
| 9 | UI | Effective date grid, "01/01/99" highlighted, + × below | present | present (selected text highlight) | ✅ |
| 10 | UI | Fail Action "Warning", Fail Message "Coder is missing." | present | present | ✅ |
| 11 | UI | Applies to All Programs "No", Applicable Programs list with "Statuses" | present | present (below fold, scrolls in main) | ✅ |
| 12 | UI | Right rail View / Edit / Report | present | present, current item highlighted | ✅ |
| 13 | UI | Bottom bar History (centre), Cancel / Save (right) | Cancel + Save in edit mode | History + Cancel in view mode (Save appears in Edit mode) | ✅ |
| 14 | UI | Checkbox styling | dark square boxes with ticks | native checkboxes, blue accent when ticked | ⚠️ |
| 15 | Text | "Last Edit: 11/20/25 10:10" | 10:10 | "11/20/25 19:40" (stored UTC rendered in local timezone per repo rule) | ✅ |
| 16 | Typography | Verdana, body/labels 16 px 400 | ≈16 px | 16px/400/20px | ✅ |
| 17 | Typography | Title 17 px 700 | — | 17px/700/22px | ✅ |
| 18 | Typography | Tabs 16 px regular | 16–18 px | 16px/400 | ✅ |
| 19 | Typography | Bar buttons / rail 16 px | 14–18 px | 16px/400 | ✅ |
| 20 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll | ✅ |
| 24 | Responsive | 768 | panel → menu | panel hidden, menu button present | ✅ |
| 25 | Responsive | 390 | one column | no h-scroll; one label overflows its box | ⚠️ |
| 26 | Function | Check lookup arrow → Check Lookup (`search`) | observed | "Check Lookup" opens with Mnemonic/Active/Name, Identifier/Mnemonic/Name, Active/Inactive/Both, Prior/Next/Cancel/OK | ✅ |
| 27 | Function | Pick ABS CODER → record loads | observed | loads, URL /check/ABS%20CODER | ✅ |
| 28 | Function | Standard Instructions tab → instruction text "Coder is required if the DRG has a status of final" | observed | rich-text view with that text; bottom bar switches to other tab buttons | ✅ |
| 29 | Function | Source "Standard" → "Modified" after edit | observed | not exercised (write) | ⏭️ |
| 30 | Function | Edit → Save | not observed | not exercised (shared data) | ⏭️ |
| 31 | A11y | Tabs, rail items, lookup named | — | named buttons / dialog labelled "Check Lookup" | ✅ |
| 32 | Console | errors | — | none seen | ✅ |
| 33 | Data | persisted edit | — | not exercised | ⏭️ |
| 34 | UI | Lookup Mnemonic column | — | values ellipsised ("ABS CODE…", "ABS ATT…") | ✅ (no video reference) |

## Top mismatches
1. "Last Edit" stamp wraps to a second line instead of sitting on the caption row — `frontend/components/Dictionary/DictionaryChrome.tsx` / `Dictionary.module.css` (title band flex).
2. List grids lack scroll arrows shown in the recording — `frontend/components/Dictionary/GridEditor.tsx`.
3. Native checkbox/radio accent styling — shared form CSS.
4. A label overflows at 390 px — `frontend/components/Dictionary/FormBody.tsx` label column.

## Not verified
- Edit/Save, Source change and the Customer Instructions / State Subm Fields tab content not exercised (no writes to shared data).
- 1920 measured in an iframe (window shared, not resized).
