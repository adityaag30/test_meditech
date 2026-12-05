# Video QA: Product Line Dictionary (`/test/dictionaries/product-line`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/product-line-dictionary (3 screenshots, 1 state)
- Clone: http://localhost:3000/test/dictionaries/product-line and /report · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Product Line Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | present | present | ✅ |
| 2 | UI | Green band; centred narrow form column | present | present, centred | ✅ |
| 3 | UI | View: "Product Line" framed label + green dropdown with arrow | present | present | ✅ |
| 4 | UI | View: blue label block Mnemonic / Active / Name + empty value bars | present | present | ✅ |
| 5 | UI | View: Facility table, blue header, 5 striped rows, scroll arrows | arrows ▲▼ | 5 rows, no scroll arrows | ⚠️ |
| 6 | UI | Right column View / Report, active highlighted | present | present | ✅ |
| 7 | UI | View footer: dimmed History centre, dimmed right button | two dim buttons | History only | ⚠️ |
| 8 | UI | Report: Include All/Selected/Range + Active Yes/No/All boxes | present | present | ✅ |
| 9 | UI | Report: selected "All" shown as green pill (focused option) | green pill | no green highlight | ⚠️ |
| 10 | UI | Report: Product Line panel (5-row list + ▲▼, + ×), From/Thru Mnemonic | present | present (no arrows) | ✅ |
| 11 | UI | Report: Facility panel 5 rows | present | present | ✅ |
| 12 | UI | Report: Format Summary (selected) / Detail | present | present | ✅ |
| 13 | UI | Report footer OK at right | present | present | ✅ |
| 14 | UI | Product Line Lookup: title, red close, Search green, "No matches found", Identifier/Mnemonic/Name (Name highlighted), Active (highlighted)/Inactive/Both, Prior/Next dimmed, Cancel | present | all present | ✅ |
| 15 | UI | Lookup footer | Cancel only | Cancel + dimmed OK | ➕ |
| 16 | Typography | Verdana, labels 16 px 400 | ≈16–19 px | 16px/400 | ✅ |
| 17 | Typography | Title width | 532 video ×1.052 ≈ 560 | 576 (+2.9%) | ✅ |
| 18 | Typography | Report labels (Include, From Mnemonic, Format) | ≈19 px | 16px/400 | ✅ |
| 19 | Typography | OK 16 px | ≈16 px | 16px | ✅ |
| 20 | Responsive | 1920 | recorded | no h-scroll (both modes) | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll | ✅ |
| 24 | Responsive | 768 | panel → menu | menu button | ✅ |
| 25 | Responsive | 390 | one column | menu button, no h-scroll | ✅ |
| 26 | Function | Product Line arrow → Product Line Lookup | observed | opens; Esc closes | ✅ |
| 27 | Function | Report rail item → report criteria | observed | /product-line/report | ✅ |
| 28 | Function | Return To / Close → main menu | observed | tiles present | ✅ |
| 29 | A11y | Named controls, dialog labelled | — | yes | ✅ |
| 30 | Console | errors | — | none seen | ✅ |
| 31 | Function | OK → Print Destination | not observed | not exercised | ⏭️ |
| 32 | Data | no write | — | — | ⏭️ |

## Top mismatches
1. Selected radio not shown as the green focused pill in Report mode — shared report radio CSS (`frontend/components/Dictionary/Report.module.css`).
2. View footer missing the dimmed right-hand button — `frontend/components/Dictionary/DictionaryScreen.tsx`.
3. Grid scroll arrows absent — `frontend/components/Dictionary/GridEditor.tsx`.
4. Lookup adds OK — `frontend/components/common/LookupModal`.

## Not verified
- OK / print flow not exercised. Window not resized (shared); 1920/responsive in iframes.
