# Video QA: View Complication/Comorbidity Exclusion (`/test/view-complication-comorbidity-exclusion`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/view-complication-comorbidity-exclusion (6 screenshots, 13 states; `drawer-hca*` and `drawer-gcn-transition-ma*` are named after the bookmark bar, so they were identified by image: ICD Diagnosis Lookup and Grouper Version Lookup)
- Clone: http://localhost:3000/test/view-complication-comorbidity-exclusion · 2026-12-06 · Viewport 1512×805 (shared Chrome window). The 1920 geometry and the responsive widths were measured in a borderless iframe.
- Result: ✅ 25 Match · ❌ 2 Mismatch · ⚠️ 8 Partial · 🚫 1 Missing in clone · ➕ 2 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "View Complication/Comorbidity Exclusion (EF2 TEST - TEST)  HIM Dept: SEFHIM", with More/Help/User/Close | yes | yes | ✅ |
| 2 | UI | No green context band and no right action panel | yes | yes | ✅ |
| 3 | UI | 4 bordered groups: Version; Prin DX / Prin DX Name / Sec DX / Sec DX Name; Prin DX Exclusion Group / Sec DX Exclusion Index; Complication/Comorbidity | yes | yes, same order | ✅ |
| 4 | UI | Version input width | ≈300 CSS px (video x 455–744) | 78 px | ❌ |
| 5 | UI | DX input widths | Prin DX, Sec DX and both Name bars span the whole group (video x 506–1592, ≈1140 CSS px) | DX 183 px, Name ≈420 px; most of the group is empty | ❌ |
| 6 | UI | Blank spacer row between Prin DX Name and Sec DX | yes | no; the 4 rows are packed | ⚠️ |
| 7 | UI | Group left edge | ≈19% of the width | ≈15.5% at 1512; 368 px at 1920 (video ≈381) | ✅ |
| 8 | UI | Focused DX field is green with ▼ | yes | yes | ✅ |
| 9 | UI | After entry: A01.00 Typhoid fever, unspecified / A01.02 Typhoid fever with heart involvement; Exclusion Group 4; Index A01.02; Complication/Comorbidity No | yes | same values | ✅ |
| 10 | UI | Bottom bar: Change Version (left), Report (centre), Cancel (right) | yes | yes | ✅ |
| 11 | UI | Grouper Version Lookup: Mnemonic / Name / Effective Date / Code Set; rows 43 … 39.1, ICD10; right panel Identifier / **Mnemonic** / Name | yes | same | ✅ |
| 12 | UI | Grouper Version Lookup size and position | compact dialog (≈930×700 video px) below the form, with the Version field cleared to green ▼ behind it | nearly full-height dialog that overlaps the title bar | ⚠️ |
| 13 | UI | Lookup footer | Prior / Next / Cancel | Prior / Next / Cancel + OK | ➕ |
| 14 | UI | ICD Diagnosis Lookup "- 43.1": Mnemonic / Name grid; rows A00 … A02.1 | yes | yes; title, rows and names match | ✅ |
| 15 | UI | ICD Diagnosis Lookup extra controls | Mnemonic / Name only; side options Identifier / Mnemonic / Name / Any Word / Component | extra **Active** column and an extra Active / Inactive / Both group | ➕ |
| 16 | UI | Category (header-code) rows A00, A01, A01.0, A02 are dimmed | greyed text | same colour as the other rows | ⚠️ |
| 17 | UI | ICD lookup position | below the title bar (top ≈ y 200 video) | overlaps the title bar (top 0) | ⚠️ |
| 18 | UI | Report form layout | two separate boxes: Version, and * From / * Thru Principal Dx | one combined box | ⚠️ |
| 19 | UI | Report form initial focus | * From Principal Dx is green with ▼ | no field focused | ⚠️ |
| 20 | UI | Print Destination: Printer Preview / Description Document Manager Preview / Copies 1; rail Preview (selected) / Print / Download / Mail / Archive / Preferences / Refresh; Cancel / OK | yes | yes | ✅ |
| 21 | UI | Print Destination details | placed below the report form (top ≈ y 330 video); Copies not highlighted; "? ⚠" icons at the bottom right | top ≈ y 90; Copies green and focused; no "? ⚠" icons | 🚫 |
| 22 | Typography | Font is Verdana | Verdana | Verdana | ✅ |
| 23 | Typography | Width of the title "View Complication/Comorbidity Exclusion" | ≈412 | 401 (−2.7%), 17px/700 | ✅ |
| 24 | Typography | Width of "Prin DX Exclusion Group" | ≈200 | 195, 16px/400 | ✅ |
| 25 | Typography | Width of "Complication/Comorbidity" | ≈213 | 208, 16px/400 | ✅ |
| 26 | Typography | Dialog titles 17/700 (Error, Print Destination, lookups) | bold | bold | ✅ |
| 27 | Responsive | 1920 | — | no h-scroll; 0 controls off-screen | ✅ |
| 28 | Responsive | 1440 | — | no h-scroll | ✅ |
| 29 | Responsive | 1280 | — | no h-scroll | ✅ |
| 30 | Responsive | 1024 | — | no h-scroll | ✅ |
| 31 | Responsive | 768 | — | no h-scroll | ✅ |
| 32 | Responsive | 390 | — | no h-scroll; fields stack | ✅ |
| 33 | Function | Typing a Prin DX / Sec DX code resolves the name and fills the exclusion result | yes | yes (on blur / Enter) | ✅ |
| 34 | Function | ▼ on a DX field opens the ICD Diagnosis Lookup; Esc closes it | yes | yes | ✅ |
| 35 | Function | Change Version opens the Grouper Version Lookup | yes | yes | ✅ |
| 36 | Function | Report switches to the report form; Change Version is disabled there | yes | yes | ✅ |
| 37 | Function | Thru < From → Error "Cannot be less than From Prin Dx." with OK | yes | yes: the dialog appears when Report is clicked (red ✕ icon, OK) | ✅ |
| 38 | Function | Valid range → Report → Print Destination | yes | yes; Cancel closes it | ✅ |
| 39 | Function | Cancel in report mode goes back to the view, values kept | yes | yes | ✅ |
| 40 | A11y | Focus returns to the trigger after a lookup closes | — | focus lands on `<body>` | ⚠️ |
| 41 | Data | Print Destination OK (runs the report) | preview opened | not exercised (write) | ⏭️ |
| 42 | Console | Errors | — | not checked on this route | ⏭️ |

## Top mismatches
1. The DX value bars (Prin DX, Prin DX Name, Sec DX, Sec DX Name) should span the full width of their group, and the Version input should be ≈300 px. In the clone they are 78–420 px. Likely file: `frontend/components/CcExclusion/` (CcExclusionScreen styles).
2. The ICD Diagnosis Lookup has an extra Active column and an extra Active / Inactive / Both group, and its category rows are not dimmed. Likely files: the ICD diagnosis lookup config and `frontend/components/common/LookupModal`.
3. Shared LookupModal problems, all in `frontend/components/common/LookupModal`:
   - The lookups open over the title bar.
   - The Grouper Version Lookup is near full-height instead of compact.
   - There is an extra OK button.
   - Focus is not restored after close.
4. Report form problems, likely in `CcExclusionScreen`:
   - It should be two boxes: Version, and From / Thru.
   - It should open with * From Principal Dx focused and green.
5. Print Destination problems:
   - It should sit below the report form.
   - Copies should not be focused.
   - The bottom-right "? ⚠" icons are missing.

## Not verified
- Pixel comparison in a 1920×990 visible window. The Chrome window is shared at 1512 px.
- Print Destination OK / report output, because it is a write.
- Console errors.
