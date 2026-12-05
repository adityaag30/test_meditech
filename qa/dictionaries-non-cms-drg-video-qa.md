# Video QA: Non-CMS Diagnostic Related Group Dictionary (`/test/dictionaries/non-cms-drg`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/non-cms-diagnostic-related-group-dictionary (3 screenshots, 14 states — `drawer-hca`, `drawer-gcn-transition-ma`, `drawer-chat` are lookup modals mislabelled after the bookmark bar; identified by image)
- Clone: http://localhost:3000/test/dictionaries/non-cms-drg (View) and `/report?version=43.1` (Report) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths via borderless iframe
- Result: ✅ 25 Match · ❌ 2 Mismatch · ⚠️ 6 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Non-CMS Diagnostic Related Group Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" | yes | yes | ✅ |
| 2 | UI | View form: Version / Grouper Name / Non-CMS DRG label boxes stacked, Version active (green) | Version green **and empty** | Version green but **pre-filled "Version 43.1"** | ⚠️ |
| 3 | UI | Display groups Mnemonic/Active/Name and Major Diagnostic Category/Class/Source | yes | yes | ✅ |
| 4 | UI | Right panel View / Report | yes | yes | ✅ |
| 5 | UI | Footer: Change Grouper (left, View), centred History (disabled), OK right (Report) | yes; Report footer-left reads Change Grouper (s2) / Change Version (s4) | View: Change Grouper + History; Report: Change Version + OK | ✅ |
| 6 | UI | Grouper Version Lookup: Mnemonic / Name / Effective Date / Code Set, rows 43 … 39.1, first green, right Identifier / **Mnemonic** / Name, Prior/Next/Cancel | yes | same columns, rows, dates, ICD10, highlights | ✅ |
| 7 | UI | Grouper Name Lookup columns | **Name** / Mnemonic / Payer, sorted by Name; right column Identifier / Mnemonic / **Name** / **Payer** | **Mnemonic** / Name / Payer, sorted by Mnemonic; right column Identifier / **Mnemonic** / Name (no Payer option) | ❌ |
| 8 | UI | Grouper Name Lookup rows | Alabama BCBS EAPG (181) … Enhanced APGS (41), 20 rows | same 20 payers/numbers; "COLORADO MEDICAID …" and "Connecticut Medicaid Assist. Pr…" ellipsised; mnemonic "APNY" vs video "AP NY" | ⚠️ |
| 9 | UI | Report form: Version and Grouper Name rows at top | read-only Version 43.1 / Grouper Name (filled or "* Grouper Name" required + green) | Version 43.1, "* Grouper Name" empty | ✅ |
| 10 | UI | Include / Active radio groups | yes | yes | ✅ |
| 11 | UI | List box header "Non-CMS Diagnostic Related Group" on one line + scrollbar | one line, ▲/▼ scrollbar | header wraps to 2 lines (h 40 px even at 1920); no scrollbar | ❌ |
| 12 | UI | Include "Selected" → first row green with ▼; "+ ×" icons under the list | yes | Selected radio + click first row → green row with ▼; "+ ×" present | ✅ |
| 13 | UI | Selected radio filled green | green fill on the radio | standard radio dot, no green fill | ⚠️ |
| 14 | UI | From / Thru Mnemonic inputs (≈85 px) | short inputs | ≈255 px inputs | ⚠️ |
| 15 | UI | Format Summary / Detail | yes | yes | ✅ |
| 16 | UI | Non-CMS DRG Lookup (report variant): title, green Search, "No matches found", Identifier / Mnemonic / Name, Unselect All, Prior/Next, Cancel / OK | title without version suffix | title "Non-CMS Diagnostic Related Group Lookup - 43.1"; extra "Any Word" and "Selected Items" options; Active/Inactive/Both | ➕ |
| 17 | UI | Lookups open below the title bar | yes | overlap title bar (top ≈36 px at 1512, report lookup ≈12 px) | ⚠️ |
| 18 | Typography | Verdana | Verdana | Verdana | ✅ |
| 19 | Typography | Title 17/700 width | ≈428 | 439 (+2.6%) | ✅ |
| 20 | Typography | Labels / radio text 16/400 | 16 | 16px/400 | ✅ |
| 21 | Typography | Dialog titles 17/700 | bold | 17px/700 | ✅ |
| 22 | Responsive | 1920 (View, Report) | — | no h-scroll | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll | ✅ |
| 26 | Responsive | 768 | — | no h-scroll | ✅ |
| 27 | Responsive | 390 | — | no h-scroll | ✅ |
| 28 | Function | Version ▼ → Grouper Version Lookup; Esc closes | yes | yes | ✅ |
| 29 | Function | Grouper Name ▼ → Grouper Name Lookup | yes | ▼ appears when the field is active; opens lookup | ✅ |
| 30 | Function | Report action → report form | yes | `/report?version=43.1`, Report highlighted | ✅ |
| 31 | Function | List row ▼ → Non-CMS DRG Lookup "No matches found" | yes | yes | ✅ |
| 32 | Function | Close → main menu | page changed to main menu | Close → `/test` | ✅ |
| 33 | Console | Errors | — | none | ✅ |
| 34 | Data | Run report (OK) | not observed completing | not exercised (write) | ⏭️ |
| 35 | Function | Picking a version / grouper name fills the form | Version 43.1 / APR All Version shown | not exercised (selection only; covered by sibling lookups) | ⏭️ |

## Top mismatches
1. Grouper Name Lookup column order and default sort are Mnemonic-first; video is Name / Mnemonic / Payer sorted by Name with a fourth "Payer" search option — grouper-name lookup definition in `frontend/lib/dictionaries` (non-cms-drg) / `frontend/components/common/LookupModal`.
2. Report list-box header "Non-CMS Diagnostic Related Group" wraps to two lines and the list has no scrollbar — report criteria list in `frontend/components/Dictionary/`.
3. View mode pre-fills Version 43.1; the video's empty View shows an empty green Version field — non-cms-drg definition default version.
4. Non-CMS DRG report lookup adds "- 43.1" to the title and extra "Any Word" / "Selected Items" options — `LookupModal` multi-select variant.
5. From/Thru Mnemonic inputs ≈3× wider than the video; Selected radio not filled green; lookups overlap the title bar.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- Running the report and selecting values from lookups into the form (writes avoided / time budget).
