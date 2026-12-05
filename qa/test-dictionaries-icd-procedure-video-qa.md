# Video QA: ICD Procedure Dictionary (`/test/dictionaries/icd-procedure`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/icd-procedure-dictionary (7 screenshots, 3 states; s4 additions folded into spec)
- Clone: http://localhost:3000/test/dictionaries/icd-procedure (report `/report`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 25 Match · ❌ 1 Mismatch · ⚠️ 8 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

Video px → CSS px: s2 framing, CSS = (video x − 45) × 1.052 (BUILD_PLAN §1a).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar + tiles, green band | present | present | ✅ |
| 2 | UI | Four tabs centred (Main / Attributes / Code Edits / Clusters) | present | present; Attributes and Clusters disabled (KNOWN_GAPS `dictionary-him-code-set-sections`) | ✅ |
| 3 | UI | Version / Code Set box, ICD Procedure box | x≈131 | x 138 | ✅ |
| 4 | UI | Empty state: Version empty and green while picking | empty | pre-filled "Version 43.1" / "ICD10" | ⚠️ |
| 5 | UI | Mnemonic…Source grid, label column ≈280 px, right edge ≈1667 | 138→418, →1667 | 138→416, →1668 | ✅ |
| 6 | UI | SNOMED Code / Description block | label to ≈312, right ≈1568 | label to 324, right 1605 | ⚠️ |
| 7 | UI | Descriptor Only / Location / Other Biliary Tract / Confidential block | label to ≈290 | label to 303 | ⚠️ |
| 8 | UI | Action panel View / Report; bottom bar Change Version left, History centre (dimmed), OK right in Report | yes | yes | ✅ |
| 9 | UI | "Change Version" dimmed in the recording | dimmed | enabled colour | ⚠️ |
| 10 | UI | Grouper Version Lookup: Mnemonic / Name / Effective Date / Code Set, 10 rows 43…39.1, first green | yes | yes, values identical | ✅ |
| 11 | UI | Lookup footer | Prior / Next + Cancel | + OK | ➕ |
| 12 | UI | Report column (Version, Include/Active/Confidential, ICD Procedure list, Include Code Edit, Code Edit list, Format) | order as listed, list panel ≈643→1164 | same order, list panel 636→1071 | ❌ (≈93 px narrower) |
| 13 | UI | Report list panels: 5 rows with scrollbar arrows, "+ ×" | arrows | no arrows, "+ ×" present | ⚠️ |
| 14 | UI | Error dialog "Error" — red ⊗ icon, "A field needs to be filled in." / "Code Edit on Report", green OK | yes, ≈845→1103 | yes, 830→1090 | ✅ |
| 15 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 16 | Typography | Title 17/700 "ICD Procedure Dictionary" | ≈237 px | 243 px (+2.5%) | ✅ |
| 17 | Typography | Labels 16/400 "SNOMED Description", "Other Biliary Tract" | 164 / 143 px | 167 / 146 px | ✅ |
| 18 | Typography | Dialog title "Grouper Version Lookup" 17/700 | ≈222 px | 231 px (+4%) | ⚠️ |
| 19 | Typography | Report legends ("Include Code Edit") | ≈135 px | 142 px (+5%) | ⚠️ |
| 20 | Typography | Error message 14 px | ≈14 px | 14 px / 18 lh | ✅ |
| 21 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 22 | Responsive | 1440 | — | no h-scroll | ✅ |
| 23 | Responsive | 1280 | — | no h-scroll | ✅ |
| 24 | Responsive | 1024 | — | no h-scroll, panel shown | ✅ |
| 25 | Responsive | 768 (view + report) | panel → ☰ | panel hidden, modes menu, no h-scroll | ✅ |
| 26 | Responsive | 390 (view + report) | one column | no h-scroll | ✅ |
| 27 | Function | Version lookup opens from Version field | 00:26:46 | opens | ✅ |
| 28 | Function | Report action → report form, defaults All / Yes / All / All / Summary | 00:27:02 | `/icd-procedure/report`, same defaults | ✅ |
| 29 | Function | Include "Selected" → list row active, "+ ×" shown | 00:27:06 | yes | ✅ |
| 30 | Function | List holds "0016076" (typed + Enter) | 00:27:16 | yes | ✅ |
| 31 | Function | Include Code Edit "Selected" with empty Code Edit list + OK → Error dialog | 00:27:21 | yes, identical text | ✅ |
| 32 | Function | Error OK closes dialog | closed by 00:27:23 | closes | ✅ |
| 33 | A11y | Dialogs `role=dialog`, named buttons, list inputs labelled | — | yes; "Add a ICD Procedure row" reads oddly | ✅ |
| 34 | A11y | Focus after error OK returns to the bottom-bar OK | — | lands in a list input | ⚠️ |
| 35 | Console | Errors | — | none | ✅ |
| 36 | Function | ICD Procedure lookup / record page (`icd-procedure-lookup-42-1`, `bypass-…`) | page changes | not exercised (separate page ids) | ⏭️ |
| 37 | Function | Report bottom bar "Next" / "Cancel" seen at 00:27:16 | shown while editing the list | not shown in clone (only OK) | ⏭️ (context unclear) |
| 38 | Data | Writes / report run | none | not exercised | ⏭️ |

## Top mismatches
1. Report list panels ≈93 px narrower than the recording and lack scrollbar arrows — `frontend/components/Dictionary/DictionaryReportScreen.tsx` / `Report.module.css`.
2. View mode opens with Version 43.1 pre-filled; the recording starts empty with the Version field active — `frontend/components/Dictionary/useDictionary.ts` / `RecordForm.tsx`.
3. SNOMED and Descriptor label columns ≈12 px wide, SNOMED grid ≈37 px too wide — `FieldGrid` widths for icd-procedure in `FormBody.tsx`.
4. Extra OK in the Grouper Version Lookup footer — `frontend/components/common/LookupModal/LookupModal.tsx`.
5. "Change Version" not dimmed — `DictionaryChrome.tsx`.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- Report output not run (Detail / preview would create a report run).
