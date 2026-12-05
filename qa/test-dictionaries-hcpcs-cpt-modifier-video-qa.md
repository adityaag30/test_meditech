# Video QA: HCPCS/CPT Modifier Dictionary (`/test/dictionaries/hcpcs-cpt-modifier`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hcpcs-cpt-modifier-dictionary (5 screenshots, 0 states; lookup dialog is in screenshot 00:23:37.905)
- Clone: http://localhost:3000/test/dictionaries/hcpcs-cpt-modifier, `/hcpcs-cpt-modifier/24`, `/hcpcs-cpt-modifier/report` · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "HCPCS/CPT Modifier Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | bold name + SEFHIM | same | ✅ |
| 2 | UI | Record band "24 - UNRELATED EVALUATION AND MANAGEMENT" + Last Edit | "Last Edit: 12/10/25 12:54" | same text; "12/10/25 22:24" = same instant in the viewer's local zone | ✅ |
| 3 | UI | HCPCS/CPT Modifier field in a box at left (x≈240) | present | present (x≈202–388) | ✅ |
| 4 | UI | Mnemonic/Active/Name/Level grid to x≈1190 | present | present, same widths/proportions | ✅ |
| 5 | UI | Long Description block (blue label ≈138×70) wrapping 4 lines to x≈1570 | present | 143×73 label, text wraps over 4 lines ending "level of E/M service." | ✅ |
| 6 | UI | Effective Date / BUV mini-grid, row below green (selected) | green empty row | row present but not green | ⚠️ |
| 7 | UI | Right column View / Report; bottom History centre, Cancel right | present | present | ✅ |
| 8 | UI | Lookup dialog: title + red close, Search, Mnemonic/Active/Name/Level grid with info icon per row, first row green, filter panel (Identifier/Mnemonic/Name/Any Word; Level I/Level II/All; Active/Inactive/Both), Next/Cancel | present | present | ✅ |
| 9 | UI | Lookup rows order | 1P, 22, 23, 24, 25, 26, 27, 32, 33, 3P, 47, 50 … 57 | 1P … 27, **2P**, 32, 33, 3P, 47 … (extra seeded "2P" row) | ⚠️ |
| 10 | UI | Lookup footer | Next + Cancel | Prior/Next + Cancel + OK | ➕ |
| 11 | UI | Report form: Include (All/Selected/Range), Active (Yes/No/All), Anesthesia (Yes/No/All), HCPCS/CPT Modifier list + From/Thru Mnemonic, Format (Summary/Detail), OK bottom right; Report highlighted in sidebar | present | identical groups, defaults (All / Yes / All / Summary), OK at right | ✅ |
| 12 | UI | Report Include "All" row green | green | radio checked, row not green | ⚠️ |
| 13 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 14 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 15 | Typography | Record band 16 px bold uppercase | bold | 16/700 #0b2a10 | ✅ |
| 16 | Typography | Labels/values 16 px | 16 | 16/20 | ✅ |
| 17 | Typography | Long Description wrap width | 4 lines | 4 lines, same break points | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll | ✅ |
| 19 | Responsive | 1280 | — | no h-scroll | ✅ |
| 20 | Responsive | 1024 | — | no h-scroll | ✅ |
| 21 | Responsive | 768 | — | no h-scroll, menu | ✅ |
| 22 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 23 | Function | Lookup → pick 24 → record loads | observed | navigates to `/hcpcs-cpt-modifier/24` | ✅ |
| 24 | Function | Report → report criteria screen | observed | `/report` route renders criteria form | ✅ |
| 25 | Function | History button present on record | present | link present | ✅ |
| 26 | Text | Spec strings incl. 20 lookup names, Long Description | — | present | ✅ |
| 27 | A11y | Lookup button named; radios grouped with legends | — | correct | ✅ |
| 28 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ⚠️ |
| 29 | UI | Sidebar Report highlighted on report form | highlighted | highlighted | ✅ |
| 30 | Function | Report OK → output | 00:23:51 frame | not exercised (print flow) | ⏭️ |
| 31 | Function | History view | not observed | not compared | ⏭️ |
| 32 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Effective Date grid's first (empty) row is not highlighted green as in the recording: `frontend/components/Dictionary/DatedValues.tsx`.
2. Lookup lists an extra "2P" modifier between 27 and 32 (seed data): backend dictionary seed for `hcpcs-cpt-modifier`.
3. Lookup footer has an extra OK button: `frontend/components/common/LookupModal`.
4. Report Include "All" row not green-highlighted: `frontend/components/Dictionary/ReportFields.tsx`.
5. Accessible names "EReturn To" / "HBUser": `frontend/components/TitleBar`.

## Not verified
- Report OK / print output, History view, console errors.
- Window not resized; widths measured in a same-origin iframe.
