# Video QA: ICD Diagnosis Dictionary (`/test/dictionaries/icd-diagnosis`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/icd-diagnosis-dictionary (6 screenshots, 6 states incl. s4 additions)
- Clone: http://localhost:3000/test/dictionaries/icd-diagnosis (+ `?version=41`, `/report?version=41`) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 27 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ICD Diagnosis Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | View tabs Main / Code Edits / View PCS PDPM centred | present | present (View PCS PDPM dimmed) | ✅ |
| 3 | UI | Version / Code Set box and ICD Diagnosis box at left | Version box ≈37% of work width, ICD box ≈29% | ≈47% and ≈37% (≈25% wider) | ⚠️ |
| 4 | UI | Mnemonic/Active/Name/Source block ≈85% wide; Descriptor Only/Descriptor/Confidential block; Exempt from POA row | present | same blocks and proportions | ✅ |
| 5 | UI | Footer: Change Version left, History centre (dim), View/Report right column | present | present | ✅ |
| 6 | UI | Default version on load | "Version 41.1" (s2) / "Version 43.1" (s4) | "Version 43.1", Version field focused | ✅ |
| 7 | UI | Version chosen → ICD Diagnosis field becomes the focused green dropdown | as s4 | same | ✅ |
| 8 | UI | Grouper Version Lookup (Mnemonic/Name/Effective Date/Code Set, 43…39.1, Identifier/Mnemonic/Name) | present | identical rows | ✅ |
| 9 | UI | ICD Diagnosis Lookup - 41: Search, Mnemonic/Active/Name table (A00 Cholera … A02.1 Salmonella sepsis), Identifier/Mnemonic/Name/Any Word/Component + Active/Inactive/Both, Prior/Next/Cancel | present | identical rows/values | ✅ |
| 10 | UI | "Component" search mode | normal text | dimmed | ⚠️ |
| 11 | UI | Report form: Version row, Include/Active/Confidential/Exempt from POA radio groups, ICD Diagnosis list + From/Thru, Include Code Edit, Code Edit list + "+ ×" + From/Thru, Format, OK | present | all present, same defaults (Selected / Yes / All / All / Summary) | ✅ |
| 12 | UI | Abstracting Code Edit Lookup: checkbox column, Name / Mnemonic, 10 rows Dx E-Code … Unacceptable Principal Dx, Identifier/Mnemonic/Name(selected), Selected Items, Unselect All | full names visible ("Manifestation Principal Dx", "PRIN DX NON SPECIFIC") | same rows, but table narrow: names truncated ("Manifestation Principa…", "PRIN DX NON SPECI…", "Unacceptable Principa…") | ❌ |
| 13 | UI | Report OK with empty required lists | not observed (video filled lists first) | Error dialog "2 fields need to be filled in. ICD Diagnosis on Report / Code Edit on Report" | ➕ (validation not in video) |
| 14 | Typography | Verdana loaded; no off-family controls | Verdana | 47/47 nodes; fonts.check true; 0 off-family | ✅ |
| 15 | Typography | Title 17 px bold name; SEFHIM bold | as screenshot | 17px 700 / 400 | ✅ |
| 16 | Typography | Labels / radio groups / grids 16 px 400 | 16 | 16px 400 (lh 19–20) | ✅ |
| 17 | Typography | Dialog titles 17 px bold | 17/700 | 17px 700 | ✅ |
| 18 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 19 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 20 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 21 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 22 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 23 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 24 | Text | All spec strings (labels, radio groups, Change Version, OK, View/Report) | present | all present | ✅ |
| 25 | Function | Version arrow → Grouper Version Lookup; pick 41 → Version 41 / ICD10 | as s4 | same (`?version=41`) | ✅ |
| 26 | Function | ICD Diagnosis arrow → ICD Diagnosis Lookup - 41; Esc closes | opens / closes | same | ✅ |
| 27 | Function | Report → Report form | switches | `/report?version=41` | ✅ |
| 28 | Function | Include Code Edit → Selected; Code Edit row arrow → Abstracting Code Edit Lookup; Cancel closes | as video | same | ✅ |
| 29 | Function | Report OK → Print Destination | Print Destination opens | opens only after both lists are filled (validation dialog otherwise); Print Destination itself verified on grouper-version (shared) | ⚠️ |
| 30 | Function | Choosing a code (A01.05 / PRIN DX MANIFEST) fills the lists | as video | not exercised here (same LookupModal multi-select verified on grouper-version) | ⏭️ |
| 31 | Function | Close → Main Menu | page changed to main menu | Close `/test` | ✅ |
| 32 | A11y / Console | Controls named; no errors | — | 0 unnamed; no errors | ✅ |
| 33 | Data | Read-only in video | — | — | ⏭️ |

## Top mismatches
1. Abstracting Code Edit Lookup table is too narrow; Name/Mnemonic values are truncated with ellipses — column widths in `frontend/components/common/LookupModal/LookupModal.tsx` (or the code-edit lookup column config).
2. Version and ICD Diagnosis boxes ≈25% wider than recorded — ICD Diagnosis view form in the shared dictionary screen.
3. "Component" search mode dimmed in ICD Diagnosis Lookup (enabled in video).

## Not verified
- Exact geometry in a real 1920 window; Code Edits / View PCS PDPM tabs (not exercised in the video); full report run.
