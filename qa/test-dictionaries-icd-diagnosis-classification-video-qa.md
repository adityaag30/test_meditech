# Video QA: ICD Diagnosis Classification Dictionary (`/test/dictionaries/icd-diagnosis-classification`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/icd-diagnosis-classification-dictionary (2 screenshots, 1 state: drawer-chat = the lookup dialog)
- Clone: http://localhost:3000/test/dictionaries/icd-diagnosis-classification · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ICD Diagnosis Classification Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | present | present | ✅ |
| 2 | UI | Classification row: framed label + green dropdown (≈500 px total) | present | present, focused | ✅ |
| 3 | UI | Blue label strip Class / Active / Name with long grey values | present | present | ✅ |
| 4 | UI | SubClasses grid (single column, 5 rows) | present | present | ✅ |
| 5 | UI | ICD-9 Groupings grid, From / To columns (≈57/17/17%) | present | present, same proportions | ✅ |
| 6 | UI | ICD-10 Groupings grid, From / To | present | present | ✅ |
| 7 | UI | Vertical spacing between grids (header-to-header) | ≈124 CSS px | 140 px | ⚠️ |
| 8 | UI | Grid scroll arrows ▲▼ | present | absent | ⚠️ |
| 9 | UI | Main column ≈63% (x 299→1510) | — | grids 256→≈1540 at 1920 | ✅ |
| 10 | UI | Right panel View (highlighted) / Report | present | present | ✅ |
| 11 | UI | Footer: dimmed History (centre) + dimmed Cancel (right) | two dim buttons | History only | ⚠️ |
| 12 | UI | Lookup dialog: title, red close, green strip, Search green, "No matches found" centred, Identifier/Number/Name (Name highlighted), Active (highlighted)/Inactive/Both, dimmed Prior/Next, Cancel | present | all present and same highlights | ✅ |
| 13 | UI | Lookup footer buttons | Cancel only | Cancel + dimmed OK | ➕ |
| 14 | Typography | Verdana, labels/grid headers 16 px 400 | ≈16–18 px | 16px/400 | ✅ |
| 15 | Typography | Title width | 667 video ×1.052 ≈ 702 | 723 (+3.0%) | ✅ |
| 16 | Typography | "ICD Diagnosis Classification" label | ≈17 px | 16px, 223 px | ✅ |
| 17 | Typography | Rail / footer 16 px | ≈16 px | 16px/400 | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | panel → menu | menu button | ✅ |
| 23 | Responsive | 390 | one column | menu button, no h-scroll | ✅ |
| 24 | Function | Dropdown arrow → ICD Diagnosis Classification Lookup | observed | opens with "No matches found" | ✅ |
| 25 | Function | Esc closes lookup | — | closes | ✅ |
| 26 | Function | Close → main menu | observed | Close tile present | ✅ |
| 27 | A11y | dialog labelled; buttons named | — | yes | ✅ |
| 28 | Console | errors | — | none seen | ✅ |
| 29 | Text | all spec strings | — | present | ✅ |
| 30 | Function | Report rail item | not observed | not exercised | ⏭️ |
| 31 | Data | no write | — | — | ⏭️ |

## Top mismatches
1. Grid-to-grid spacing ~16 px larger than the recording — `frontend/components/Dictionary/Panels.module.css` / `GridEditor.module.css`.
2. Footer lacks the dimmed Cancel at right — `frontend/components/Dictionary/DictionaryScreen.tsx`.
3. Grid scroll arrows absent — `frontend/components/Dictionary/GridEditor.tsx`.
4. Shared lookup adds an OK button the recording does not show for this lookup — `frontend/components/common/LookupModal`.

## Not verified
- Report mode not exercised. Window not resized (shared); 1920/responsive in iframes.
