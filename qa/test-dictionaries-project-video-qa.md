# Video QA: Project Dictionary (`/test/dictionaries/project`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/project-dictionary (6 screenshots, 4 states: `modal-mis-facility-lookup` ×2, `modal-project-lookup` ×2)
- Clone: http://localhost:3000/test/dictionaries/project, `/project/IRF%20PAI`, `/project/report` · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 1 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Project Dictionary (EF2 TEST - TEST)" bold name | present | present, name 700 | ✅ |
| 2 | UI | Band "IRF PAI - IRF PAI Documentation" + "Last Edit: 12/10/25 11:28" | present | same text; time "20:58" = same instant in viewer's local zone | ✅ |
| 3 | UI | Project selector box (x≈238) | present | present (x≈188–) | ✅ |
| 4 | UI | Mnemonic/Active/Name block + "Project CDS" row | present | present, values IRF PAI / Yes / IRF PAI Documentation | ✅ |
| 5 | UI | Query table Mnemonic/Query, numbered rows 1–6, row 1 green, to x≈1380 | present | present, row 1 green, Query header to ≈1392 | ✅ |
| 6 | UI | Default / Default String / Default Rule / Editable (Yes) / Editable Rule / Required (No) / Required Rule block to x≈1580 | present | present | ✅ |
| 7 | UI | Blue "?" help icons beside the three "Rule" labels | visible | absent | 🚫 |
| 8 | UI | Facility list (x≈224–765), 5 visible rows with scrollbar, first row green | first row green, scrollbar | 5 rows, first row not green, no scrollbar track | ⚠️ |
| 9 | UI | Facility names | HCA Florida … hospitals | fictional "Marlowe Coast …" equivalents (BUILD_PLAN §5) | ✅ |
| 10 | UI | Sidebar View/Report; footer History centre, Cancel right | present | present | ✅ |
| 11 | UI | Report form: Active (Yes/No/All), Include (All/Selected/Range), Project list +×, From/Thru Mnemonic, Facility list +×, Format (Summary/Detail), OK right | present | identical sequence | ✅ |
| 12 | UI | Project Lookup: Name/Active/Mnemonic, "Coding Comments" (green) / "IRF PAI Documentation"; Identifier/Mnemonic/Name/Any Word + Active/Inactive/Both; Prior/Next dim; Cancel | present | present (+ OK button) | ➕ |
| 13 | UI | MIS Facility Lookup: checkbox column + Mnemonic/Name/HIM Dept/Acct # Prefix, 18 rows BBKUNIT…PATH, Identifier/Mnemonic/Name, Selected Items, Unselect All (dim), Cancel/OK | present | present, same structure, fictional facilities | ✅ |
| 14 | UI | Facility lookup header checkbox | checked | unchecked | ⚠️ |
| 15 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 16 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 17 | Typography | Labels 16 px | ≈16–17 | 16/20 | ✅ |
| 18 | Typography | Band 16 px bold | bold | 16/700 | ✅ |
| 19 | Typography | Modal titles 17 px bold | bold | 17/700 | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll | ✅ |
| 21 | Responsive | 1280 | — | no h-scroll | ✅ |
| 22 | Responsive | 1024 | — | no h-scroll | ✅ |
| 23 | Responsive | 768 | — | no h-scroll, menu | ✅ |
| 24 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 25 | Function | Project arrow → Project Lookup; pick "IRF PAI Documentation" → record | observed | navigates to `/project/IRF%20PAI` | ✅ |
| 26 | Function | Report → criteria form | observed | `/project/report` | ✅ |
| 27 | Function | Report Facility list → MIS Facility Lookup; Cancel closes | observed | opens; Cancel closes | ✅ |
| 28 | Text | Spec strings (query mnemonics, query names, labels) | — | present | ✅ |
| 29 | A11y | List controls named ("Add Project", "Look up Facility", "Add a Facility row", "Remove the selected Facility row"…) | — | correct | ✅ |
| 30 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ⚠️ |
| 31 | Function | "Coding Comments" record, History, OK print | page → cod-comm-coding-comments | not exercised (other page id) | ⏭️ |
| 32 | Data | Facility lookup OK writes selection | — | not exercised | ⏭️ |
| 33 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Missing "?" help icons next to Default Rule / Editable Rule / Required Rule: project screen definition in `frontend/lib/dictionaries/abstracting-setup.ts` (or wherever `project` lives) + `frontend/components/Dictionary/RecordForm.tsx`.
2. Facility list first row not green-selected, no scrollbar track: `frontend/components/Dictionary/ListTab.tsx` / `RecordGrid.tsx`.
3. Lookups show an extra OK button (Project Lookup is single-select): `frontend/components/common/LookupModal`.
4. MIS Facility Lookup header checkbox unchecked (checked in the recording): `frontend/components/common/FacilityLookup`.
5. Accessible names "EReturn To" / "HBUser": `frontend/components/TitleBar`.

## Not verified
- Coding Comments record (separate page id), History, report OK/print, facility selection OK.
- Window not resized; widths measured in a same-origin iframe.
