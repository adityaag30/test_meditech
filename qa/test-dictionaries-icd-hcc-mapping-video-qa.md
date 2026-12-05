# Video QA: ICD Diagnosis Mapping to Hierarchical Condition Category Dictionary (`/test/dictionaries/icd-hcc-mapping`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/icd-diagnosis-mapping-to-hierarchical-condition-category-dictionary (2 screenshots, 2 states — both the version lookup)
- Clone: http://localhost:3000/test/dictionaries/icd-hcc-mapping and `/report` · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 22 Match · ❌ 2 Mismatch · ⚠️ 6 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ICD Diagnosis Mapping to Hierarchical Condition Category Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" | present | present | ✅ |
| 2 | UI | View form horizontal inset | form from x≈168 to ≈1640 (≈9%–93% of the app area) | form flush to both edges (label column at x 4–8 px, grids to the panel edge) | ❌ |
| 3 | UI | HCC/RxHCC Version framed row (green focused dropdown) + ICD Diagnosis framed row | present | present | ✅ |
| 4 | UI | Active / Name blue strip + Effective Thru Date | present | present | ✅ |
| 5 | UI | CMS-HCC Code / Name grid: 3 empty rows + ▲▼ scrollbar; code column ≈18% | 3 row lines, scroll arrows | one tall empty row (no row lines), no scroll arrows; code column ≈18% | ⚠️ |
| 6 | UI | RxHCC Code / Name grid (gap ≈38 px under the first grid) | 3 rows + scroll arrows | 3 rows, no scroll arrows | ⚠️ |
| 7 | UI | Right panel Summary (faint) / View / Report, current highlighted | present | present | ✅ |
| 8 | UI | Bottom bar: Change Version (left, dimmed), History (centre, dimmed), OK (report) | Change Version dimmed | Change Version rendered enabled (rgb(31,60,66) text, not disabled) | ⚠️ |
| 9 | UI | Report: "* Version" field focused green with ▾ | green focused dropdown | plain grey field, not focused, no ▾ | ❌ |
| 10 | UI | Report: Include / Active / CMS-HCC / RxHCC radio groups in a row; defaults All / Yes / All / All | present | present, same defaults | ✅ |
| 11 | UI | Report: ICD Diagnosis list (5 rows + ▲▼) + From/Thru Mnemonic; Format Summary/Detail | list with row lines + arrows | plain grey list box; rest present | ⚠️ |
| 12 | UI | Lookup: HCC/RxHCC Version Lookup with Search, Identifier/Mnemonic/Name, Prior/Next/Cancel | present | present (plus OK) | ✅ |
| 13 | Text | Lookup content with empty search | "No matches found" | 3 seeded versions | ⚠️ |
| 14 | Typography | Verdana loaded and used everywhere | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 15 | Typography | Title (17 px bold), width | ≈641 px (609 video px × 1.052) | 17px / 700, 659 px (+2.8%, within ±3%) | ✅ |
| 16 | Typography | Field labels | 16 px regular | 16px / 400 / 20px | ✅ |
| 17 | Typography | Blue labels / grid headers | dark blue on blue | rgb(29,49,87) on rgb(112,150,200), 16px | ✅ |
| 18 | Typography | Panel / footer | 16 px | 16px / 400 / 20px | ✅ |
| 19 | Text | All spec strings | per spec | present | ✅ |
| 20 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll | ✅ |
| 24 | Responsive | 768 | — | no h-scroll | ✅ |
| 25 | Responsive | 390 | — | no h-scroll | ✅ |
| 26 | Function | Version ▾ → HCC/RxHCC Version Lookup; Esc closes | opened 00:31:47–00:31:51 | opens from ▾; Esc closes | ✅ |
| 27 | Function | Report → report form | report form at 00:31:57 | /report | ✅ |
| 28 | Function | Close tile → main menu | → main-menu-efs-test | Close link href /test | ✅ |
| 29 | A11y / Console | Named controls; no console errors | — | yes / none | ✅ |
| 30 | Function | Lookup opens on field focus/click (not only ▾) | cursor on the arrow — not conclusive | ▾ only | ⚠️ |
| 31 | Data | Report OK run | not observed | not exercised | ⏭️ |
| 32 | Function | Summary / Change Version / More / Help / User | not used | not exercised | ⏭️ |

## Top mismatches
1. View form has no left/right inset; video form spans ≈9%–93% of the work area. `frontend/lib/dictionaries/icd-hcc-mapping.ts` / dictionary form container.
2. Report "* Version" field is a plain grey field; video shows the focused green dropdown with ▾ (lookup field type). Same screen definition.
3. CMS-HCC grid shows one tall blank row instead of 3 row lines; grids/lists lack ▲▼ scroll controls.
4. Change Version footer button looks enabled; video shows it dimmed.
5. Version lookup lists seeded versions; the recording shows "No matches found".

## Not verified
- Pixel comparison at 1920×990 (window not resized).
- Report run not exercised.
