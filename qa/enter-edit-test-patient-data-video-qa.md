# Video QA: Enter/Edit Test Patient Data (`/test/enter-edit-test-patient-data`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/enter-edit-test-patient-data (8 screenshots, 8 states — `drawer-hca*` are a Date picker / ICD Diagnosis / ICD Procedure lookup by image; `modal-08-12-26` / `modal-08-29-26` are the plain form)
- Clone: http://localhost:3000/test/enter-edit-test-patient-data (Patient tab + Test Case tab; loads the persisted test case) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); responsive widths via borderless iframe
- Result: ✅ 27 Match · ❌ 4 Mismatch · ⚠️ 8 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Enter/Edit Test Patient Data (EF2 TEST - TEST)  Facility: <mnemonic>" | Facility: COCKN | Facility: MCCH (fictional seed facility) | ✅ |
| 2 | UI | No green context band; tab strip Patient / Test Case at top | yes | yes | ✅ |
| 3 | UI | Patient tab: 4 bordered groups (Facility…Patient Class; Admit…Disch Disposition; Grouper versions; Birth Sex / Age) | yes | yes, same order and required "*" marks | ✅ |
| 4 | UI | Input widths | every value bar spans the full group (≈ x 727–1410 video) | short, varied widths (dates ≈130 px, Disch Disposition ≈140 px, Age ≈140 px); Facility group bars ≈60% | ❌ |
| 5 | UI | Grouper group layout | 4 stacked rows: Calculated Grouper Version / Code Set / (gap) / Override Grouper Version / Code Set | 2 rows with "Code Set" side by side | ❌ |
| 6 | UI | Birth Sex control | MEDITECH lookup bar | native `<select>` (appearance auto, OS chevron) "F - Female" | ⚠️ |
| 7 | UI | Focused field green with ▼ | yes | yes (Admit Date / Procedure cell) | ✅ |
| 8 | UI | Form horizontal placement | groups ≈24%–79% of the work area | ≈16%–84% at 1512 | ⚠️ |
| 9 | UI | Bottom bar Patient tab: OK right | yes | yes | ✅ |
| 10 | UI | Test Case: DRG Version "41" | yes | yes | ✅ |
| 11 | UI | Diagnosis Data grid columns Num / Code / Name / Complic/Comorb / HAC / POA; row A00.1 Cholera … No / W | yes, 5 visible rows + scrollbar | same columns and row; 2 rows, no scrollbar; POA is a native select | ⚠️ |
| 12 | UI | Procedure Data grid rows 0016078 / 00160J4 with names | yes | yes | ✅ |
| 13 | UI | Procedure row tools | "+ → ↑ ↓ ×" under the grid, bottom-left | "+ ↑ ↓ ×" in the grid header, top-left | ⚠️ |
| 14 | UI | Grouper results grid (Num / Grouper Name / Code / Cost Wt / Est Reimb / MDC / Source), 3 Medicare rows 983 / 1.6681 / 0.00 / 006 / Meditech | yes | yes | ✅ |
| 15 | UI | Expand/collapse round icons on grouper rows | ⊖ / ⊕ icons | none | 🚫 |
| 16 | UI | DRG detail table | "DRG" caption bar, then DRG Name / MDC Name / Arithmetic LOS 2.7 / Geometric LOS **2** / thresholds | "DRG 983" as a row (no caption bar); Geometric LOS **2.0** | ⚠️ |
| 17 | UI | Test Case bottom bar: Calculate DRG / Print / New Test centred, Back right | Print enabled | Print disabled | ⚠️ |
| 18 | UI | MIS Facility Lookup | single-select; columns Identifier / Mnemonic / Name / HIM Dept / Acct # Prefix; sidebar **Identifier** / Mnemonic / Name; footer Prior/Next/Cancel | multi-select with checkboxes; no Identifier column; sidebar **Mnemonic** selected + Selected Items / Unselect All; OK button | ❌ |
| 19 | UI | Registration Type Lookup (IN Inpatient highlighted, NB Newborn) | yes | yes | ✅ |
| 20 | UI | Date picker (month calendar, Today, Cancel, OK) | yes | "Date" dialog: August 2026 grid, <<  <  Today  >  >>, *Date field, Cancel / OK | ✅ |
| 21 | UI | ICD Procedure Lookup - 41 | columns Mnemonic / Name, names in full; sidebar Identifier / **Mnemonic** / Name / Any Word / Component | same title & rows; extra **Active** column, Name column ellipsised; extra Active/Inactive/Both; Component dimmed | ❌ |
| 22 | UI | Lookup dialogs placement | below title bar / over the form | over the title bar (top ≈36 px; ICD lookup ≈10 px) | ⚠️ |
| 23 | Typography | Verdana | Verdana | Verdana (select too) | ✅ |
| 24 | Typography | Title width "Enter/Edit Test Patient Data" | ≈278 | 271 (−2.5%) | ✅ |
| 25 | Typography | "Medicare Evaluated w/o HAC DRG" width | ≈278 | 273 (−2%) | ✅ |
| 26 | Typography | "Arithmetic LOS" width | ≈124 | 121 (−2%) | ✅ |
| 27 | Typography | Body/labels 16/400 | 16 | 16px/400 | ✅ |
| 28 | Responsive | 1920 (Patient, Test Case) | — | no h-scroll | ✅ |
| 29 | Responsive | 1440 | — | no h-scroll | ✅ |
| 30 | Responsive | 1280 | — | no h-scroll | ✅ |
| 31 | Responsive | 1024 | — | no h-scroll | ✅ |
| 32 | Responsive | 768 (Patient, Test Case) | — | no h-scroll | ✅ |
| 33 | Responsive | 390 (Patient, Test Case) | — | no h-scroll | ✅ |
| 34 | Function | Facility field opens MIS Facility Lookup | yes | yes (Esc closes) | ✅ |
| 35 | Function | Registration Type field opens its lookup | yes | yes | ✅ |
| 36 | Function | Admit Date ▼ opens date picker | yes | yes (Esc closes) | ✅ |
| 37 | Function | Procedure cell ▼ opens ICD Procedure Lookup - 41 | yes | yes | ✅ |
| 38 | Function | Tabs switch Patient ↔ Test Case | yes | yes | ✅ |
| 39 | Console | Errors | — | none observed | ✅ |
| 40 | Data | Values persisted and reloaded | entered values shown on Test Case | Patient/Test Case load a saved case (Newborn, Commercial, 08/12/26–08/29/26, A00.1, 0016078/00160J4, DRG 983) from the API | ✅ |
| 41 | Data | Calculate DRG / New Test / OK save | not observed | not exercised (writes to shared data) | ⏭️ |
| 42 | Function | ABS Financial Class / ICD Diagnosis lookups | shown in video | not exercised (time budget; same LookupModal) | ⏭️ |
| 43 | Function | Close → main menu | page changed to main menu | not re-checked here (shared title-bar link → `/test` on every route) | ⏭️ |

## Top mismatches
1. MIS Facility Lookup is the multi-select variant (checkboxes, Selected Items / Unselect All) without the Identifier column; the video shows a single-select lookup with Identifier / Mnemonic / Name / HIM Dept / Acct # Prefix and Identifier as the default search — `frontend/components/TestPatientData/` (facility field lookup config) / `frontend/components/common/LookupModal`.
2. Patient-tab value bars should all span the full group width; clone uses short per-field widths — `frontend/components/TestPatientData/` form layout CSS.
3. Grouper version group should be four stacked rows (each "Code Set" under its version), not side by side — same component.
4. ICD Procedure Lookup shows an extra Active column and ellipsises the long procedure names the video shows in full — lookup column config for ICD procedure.
5. Test Case: grouper rows lack ⊖/⊕ expand icons, DRG detail lacks its "DRG" caption bar, Geometric LOS shows "2.0" (video "2"), Print disabled, row tools in the header instead of under the grid; native `<select>` for Birth Sex / POA.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- Calculate DRG / Print / New Test / OK (writes avoided).
- ABS Financial Class and ICD Diagnosis lookups.
