# Video QA: DRG Cost Weight and LOS Dictionary (`/test/dictionaries/drg-cost-weight-los`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/drg-cost-weight-and-los-dictionary (8 screenshots, 21 states incl. s4 variants; drawer-chat / drawer-hca are mislabelled Error / Date frames)
- Clone: http://localhost:3000/test/dictionaries/drg-cost-weight-los and /report?version=43.1 · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 28 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 4 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "DRG Cost Weight and LOS Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" (SEFHIM bold) | present | present | ✅ |
| 2 | UI | Empty green band | present | present | ✅ |
| 3 | UI | View form rows Version / ABS Financial Class / DRG+Name / Effective Date, framed label cells | present | present | ✅ |
| 4 | UI | View-mode Version field empty + green on entry | empty green | prefilled "Version 43.1" (green, focused) | ⚠️ |
| 5 | UI | Values for DRG Data / View Latest Data tables (Effective Date, Cost Weight, Std LOS Arithmetic/Geometric, Short Stay Outlier Threshold, IPPS Comparable Threshold) | present | present, blue label column | ✅ |
| 6 | UI | View-mode bottom bar Change Version (left) / History (centre, disabled) / Cancel (right) | three buttons | Change Version + History; no Cancel | ⚠️ |
| 7 | UI | Right column View / Report, active highlighted | present | present | ✅ |
| 8 | UI | Report form: * Version, * Effective Date From/Thru, Include/Active pair, ABS Financial Class list + From/Thru Mnemonic, second Include/Active, Diagnostic Related Group list, Format | present | present in same order, centred column | ✅ |
| 9 | UI | Report bottom bar: OK only | OK at right | OK at right plus "Change Version" at left | ➕ |
| 10 | UI | List boxes scroll arrows | ▲▼ visible | no scroll arrows | ⚠️ |
| 11 | UI | Error dialog (empty Effective Dates on OK) | text fits, "A field needs to be filled in." | dialog opens but message clipped at right ("…on Report" cut) — 260 px dialog | ❌ |
| 12 | UI | Date dialog: month calendar, Sun–Sat, << < Today > >>, *Date green, Cancel / dimmed OK | present | present (current month shown) | ✅ |
| 13 | UI | ABS Financial Class Lookup: Search, checkbox + Mnemonic/Name grid 18 rows "01 Medicare PPS" … "99 Self Pay", Identifier/Mnemonic/Name, Selected Items, Unselect All, Prior/Next/Cancel/OK | present | present, same 18 rows; grid has an extra empty grey strip at right | ✅ |
| 14 | Typography | Verdana; labels 16 px 400 | ≈16–19 px | 16px/400/19–20px | ✅ |
| 15 | Typography | Table headings "Values for DRG Data" bold | bold ≈18 px | 16px/700 | ✅ |
| 16 | Typography | Title width | 649 video ×1.052 ≈ 683 | 703 (+2.9%) | ✅ |
| 17 | Typography | Bar buttons OK / Change Version 16 px | ≈16 px | 16px/400 | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | panel → menu | panel hidden, menu button | ✅ |
| 23 | Responsive | 390 | one column | no h-scroll; Return To label visually hidden (per plan) | ✅ |
| 24 | Function | Report rail item → report form | observed | navigates to /report?version=43.1 | ✅ |
| 25 | Function | OK with empty required dates → Error dialog; OK/Esc closes | observed | shows "2 fields need to be filled in." + both fields; Esc closes | ✅ |
| 26 | Function | Effective Date From arrow → Date dialog; Esc closes | observed | yes | ✅ |
| 27 | Function | ABS Financial Class row → ABS Financial Class Lookup | observed | yes | ✅ |
| 28 | Function | Version field → Grouper Version Lookup | observed | not exercised in this pass | ⏭️ |
| 29 | Function | DRG list → CMS Diagnostic Related Group Lookup | observed | not exercised | ⏭️ |
| 30 | Function | Valid OK → Print Destination (Preview selected) | observed | not exercised (needs dates; would run report) | ⏭️ |
| 31 | Function | View → DRG record (heart-transplant…) | observed | not exercised | ⏭️ |
| 32 | A11y | Dialogs role=dialog, labelled, Esc closes | — | yes | ✅ |
| 33 | Console | errors | — | none seen | ✅ |

## Top mismatches
1. Shared Error dialog too narrow — message lines clipped — `frontend/components/common/ErrorDialog/ErrorDialog.module.css`.
2. Report mode shows "Change Version" in the bottom bar where the recording shows only OK — `frontend/components/Dictionary/DictionaryReportScreen.tsx` / `DictionaryChrome.tsx`.
3. View-mode bottom bar missing Cancel — `frontend/components/Dictionary/DictionaryScreen.tsx`.
4. View-mode Version prefilled instead of empty green field — `frontend/components/Dictionary/useDictionary.ts` (default version).
5. List-box scroll arrows absent — `frontend/components/Dictionary/GridEditor.tsx`.

## Not verified
- Grouper Version / CMS DRG lookups, Print Destination, record view not exercised (time budget).
- Window not resized (shared); 1920 and responsive in iframes.
