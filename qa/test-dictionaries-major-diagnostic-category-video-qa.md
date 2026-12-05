# Video QA: Major Diagnostic Category Dictionary (`/test/dictionaries/major-diagnostic-category`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/major-diagnostic-category-dictionary (5 screenshots, 4 states: `modal-grouper-version-lookup` ×2, `modal-print-destination`; `drawer-chut` = half-painted loading frame, N/A)
- Clone: http://localhost:3000/test/dictionaries/major-diagnostic-category (`?version=42.1`, `/8?version=42.1`, `/report?version=42.1`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Major Diagnostic Category Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | bold name + SEFHIM | same | ✅ |
| 2 | UI | Green band; right sidebar View / Report | present | present | ✅ |
| 3 | UI | Bottom bar "Change Version" left, OK right (report) | present | Change Version left; OK on report; History centre on view | ✅ |
| 4 | UI | View mode: Version row (≈434 px field) at left x≈176 | "Version" + field only | Version + an extra "Code Set ICD10" line in the same box | ➕ |
| 5 | UI | Version field initial state | empty, green (00:27:46) | pre-filled "Version 43.1" (green) | ⚠️ |
| 6 | UI | Major Diagnostic Category field row | present | present | ✅ |
| 7 | UI | Mnemonic/Active/Name block (blue label ≈279 px, wide grey values to x≈1630), Source row with short value | present | label 278 px, values to ≈1668, Source short | ✅ |
| 8 | UI | Record "8" values | DISEASES & DISORDERS OF THE MUSCULOSKELETAL SYSTEM & CONN TISSUE | same, Active Yes, Source Standard; band shows the name | ✅ |
| 9 | UI | Grouper Version Lookup: Mnemonic/Name/Effective Date/Code Set, rows 43 → 39.1, first green, Identifier/Mnemonic/Name panel | present | present (43 Version 43 10/01/25 ICD10 first) | ✅ |
| 10 | UI | MDC Lookup titled with version ("… Lookup - 42.1"), Mnemonic/Active/Name rows | present | "Major Diagnostic Category Lookup - 42.1", 1… rows | ✅ |
| 11 | UI | Report mode: Version 42.1, Include (All/Selected/Range) + Active (Yes/No/All) side by side, MDC list with +×, From/Thru Mnemonic, Format (Summary/Detail); Report highlighted | present, Include "Selected" | identical, defaults Selected / Yes / Summary | ✅ |
| 12 | UI | Print Destination: Printer=Preview, Description=Document Manager Preview, Copies=1; menu Preview(hl)/Print/Download/Mail/Archive/Preferences/Refresh; Cancel/OK | present | identical | ✅ |
| 13 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 14 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 15 | Typography | Labels 16 px | ≈15–16 | 16/20 | ✅ |
| 16 | Typography | Sidebar / bottom buttons 16 px | ≈14–16 | 16/20 | ✅ |
| 17 | Typography | Modal titles 17 px bold | bold | 17/700 | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll | ✅ |
| 19 | Responsive | 1280 | — | no h-scroll | ✅ |
| 20 | Responsive | 1024 | — | no h-scroll | ✅ |
| 21 | Responsive | 768 | — | no h-scroll, menu | ✅ |
| 22 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 23 | Function | Version arrow → Grouper Version Lookup; pick 42.1 → "Version 42.1", focus moves to MDC field | observed | works (`?version=42.1`, MDC focused) | ✅ |
| 24 | Function | MDC arrow → MDC Lookup; pick 8 → record | observed | `/8?version=42.1` loaded | ✅ |
| 25 | Function | Report → report criteria | observed | `/report?version=42.1` | ✅ |
| 26 | Function | Report: enter 12 in list, OK → Print Destination; Cancel closes | observed | works; OK with an empty list shows "A field needs to be filled in." error | ✅ |
| 27 | Text | Spec strings | — | present | ✅ |
| 28 | A11y | Lookup buttons named ("Look up Version", "Look up Major Diagnostic Category"); list input "Add Major Diagnostic Category"; dialogs role | — | correct | ✅ |
| 29 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ⚠️ |
| 30 | Function | Preview output after Print Destination OK; Change Version | not shown | not exercised | ⏭️ |
| 31 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. View mode shows an extra "Code Set ICD10" line under Version (not in the recording): version-picker config in `frontend/lib/dictionaries/drg.ts` / `frontend/components/Dictionary/VersionLookup.tsx`.
2. Version field opens pre-filled with "Version 43.1"; the recording starts empty and green.
3. Accessible names "EReturn To" / "HBUser": `frontend/components/TitleBar`.

## Not verified
- Preview output, Change Version, console errors.
- Window not resized; widths measured in a same-origin iframe.
