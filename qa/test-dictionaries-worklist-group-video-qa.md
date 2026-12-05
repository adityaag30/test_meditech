# Video QA: ABS Worklist Group Dictionary (`/test/dictionaries/worklist-group`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-worklist-group-dictionary (7 screenshots, 3 states: `modal-worklist-group-lookup` ×3)
- Clone: http://localhost:3000/test/dictionaries/worklist-group, `/worklist-group/.GENERAL` (+ `/history`), `/worklist-group/report` · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 2 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS Worklist Group Dictionary (EF2 TEST - TEST)", bold name | present | present | ✅ |
| 2 | UI | Band ".GENERAL - General Worklists" + "Last Edit: 12/10/25 11:28" | present | same text; "20:58" = same instant in viewer's local zone | ✅ |
| 3 | UI | Worklist Group field box (x≈530–1020) | present | present (x≈497–) | ✅ |
| 4 | UI | Mnemonic/Active/Name grid: blue label ≈273 px, values to x≈1300 | present | label 273 px, values end at x=1303 | ✅ |
| 5 | UI | Sidebar View / Report; footer History centre, Cancel right | present | present | ✅ |
| 6 | UI | History view: Activity / CMS System Status toggles; CMS queue grid Main/Mass/Prio/Retr, Pending Transactions, "No Custom Flags Exist", "Edit Controls Using Default Definition"; Back | present | present, same values | ✅ |
| 7 | UI | Report criteria panel: Active (Yes/No/All, horizontal), Include (All/Selected/Range, horizontal) stacked, Worklist Group list (5 rows) with +×, From/Thru Mnemonic, all in one bordered box; OK bottom right | present | identical layout | ✅ |
| 8 | UI | Report Include default | "Selected" chosen, first list row green | "All" chosen, no green row | ⚠️ |
| 9 | UI | Report "Format" (Summary/Detail) group | not present | present below the panel | ➕ |
| 10 | UI | Lookup: "Worklist Group Lookup", Search, Name/Active/Mnemonic, rows Daily/General/My Saved Worklists (first green), Identifier/Mnemonic/Name + Active/Inactive/Both, Prior/Next dim, Cancel | present | present (Mnemonics .DAILY/.GENERAL/.MYSAVED) | ✅ |
| 11 | UI | Lookup footer | Cancel only | Cancel + OK | ➕ |
| 12 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 13 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 14 | Typography | Band 16 px bold | bold | 16/700 | ✅ |
| 15 | Typography | Labels 16 px | ≈17 | 16/20 | ✅ |
| 16 | Typography | Footer buttons 16 px | 16 | 16/20 | ✅ |
| 17 | Responsive | 1440 | — | no h-scroll | ✅ |
| 18 | Responsive | 1280 | — | no h-scroll | ✅ |
| 19 | Responsive | 1024 | — | no h-scroll | ✅ |
| 20 | Responsive | 768 | — | no h-scroll, menu | ✅ |
| 21 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 22 | Function | Worklist Group arrow → lookup; pick General Worklists → record | observed | `/worklist-group/.GENERAL` | ✅ |
| 23 | Function | History → History view; CMS System Status toggle | observed | `/.GENERAL/history`, CMS view | ✅ |
| 24 | Function | Report → criteria view, Report highlighted | observed | `/report`, Report highlighted | ✅ |
| 25 | Text | Spec strings | — | present ("My Saved Worklists" for OCR "My SavehWorklists") | ✅ |
| 26 | A11y | Lookup button "Look up Worklist Group"; radios labelled | — | correct | ✅ |
| 27 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ⚠️ |
| 28 | Function | Report OK / Cancel / Back | none observed | not exercised | ⏭️ |
| 29 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Report form has an extra "Format" (Summary/Detail) group not in the recording: worklist-group screen definition in `frontend/lib/dictionaries/*.ts` / `frontend/components/Dictionary/ReportFields.tsx`.
2. Report Include defaults to "All"; recording shows "Selected" with the list's first row active (may be a user choice).
3. Lookup has an extra OK button: `frontend/components/common/LookupModal`.
4. Accessible names "EReturn To" / "HBUser": `frontend/components/TitleBar`.

## Not verified
- Report OK, console errors.
- Window not resized; widths measured in a same-origin iframe.
