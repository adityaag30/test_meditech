# Video QA: MSA/CBSA Code Dictionary (`/test/dictionaries/[dictionary]` → `msa-cbsa`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/msa-cbsa-code-dictionary (3 screenshots, 2 states — `drawer-chat*` is the lookup modal, misnamed)
- Clone: http://localhost:3000/test/dictionaries/msa-cbsa (Report: /test/dictionaries/msa-cbsa/report) · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 21 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, "MSA/CBSA Code Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM", More/Help/User/Close | present | present | ✅ |
| 2 | UI | "MSA/CBSA Code" field focused green with ▼ in a grey panel | present | present | ✅ |
| 3 | UI | Record table Mnemonic / Active / Name | present | present | ✅ |
| 4 | UI | Effective Date / Wage Index grid, 5 empty rows, ▲/▼ scrollbar | scrollbar present; grid ≈5 px under the record table | no ▲/▼ scrollbar; gap ≈18 px | ⚠️ |
| 5 | UI | Sidebar View highlighted / Report; bottom bar History (dim) centre | present | present | ✅ |
| 6 | UI | Report mode: Include (All/Selected/Range) + Active (Yes/No/All), MSA/CBSA Code list panel with From/Thru Mnemonic, Format (Summary/Detail), OK bottom right, Report highlighted | present (00:29:31) | present, same order and positions | ✅ |
| 7 | UI | Report mode: Include "All" focused on green; list ▲/▼ scrollbar | green, scrollbar | not green; no scrollbar | ⚠️ |
| 8 | UI | Lookup modal: focused green Search, right panel Identifier/Mnemonic/Name(highlighted)/Active/Inactive/Both, Cancel | present | present | ✅ |
| 9 | UI | Lookup result area | "No matches found" | seeded list (10180 Abilene, TX; 12060 Atlanta-Sandy Springs-Roswell, GA; …) | ⚠️ data differs from recording |
| 10 | UI | Lookup footer OK button | not seen | present | ➕ |
| 11 | UI | Lookup default "Name" highlighted as lookup-by option | Name highlighted | Mnemonic highlighted (shared default) | ⚠️ |
| 12 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 13 | Typography | Title 17 px bold/regular segments | §1a | 17 px 700/400 | ✅ |
| 14 | Typography | Field label 16 px regular | ≈16 px | 16 px 400 #1f2a38 | ✅ |
| 15 | Typography | Grid / table labels 16 px blue | 16 px | 16 px #1d3157 on #7096c8 | ✅ |
| 16 | Typography | Sidebar items / OK 16 px | ≈15–16 px | 16 px | ✅ |
| 17 | Text | "MSA/CBSA Code", "Mnemonic", "Active", "Name", "Effective Date", "Wage Index", "View", "Report", "Include", "All", "Selected", "Range", "Yes", "No", "From Mnemonic", "Thru Mnemonic", "Format", "Summary", "Detail", "OK" | as spec | all present | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 19 | Responsive | 1280 | — | ok | ✅ |
| 20 | Responsive | 1024 | — | ok | ✅ |
| 21 | Responsive | 768 | — | ok, modes menu | ✅ |
| 22 | Responsive | 390 | — | ok | ✅ |
| 23 | Function | ▼ opens MSA/CBSA Code Lookup | opens | opens | ✅ |
| 24 | Function | Cancel closes lookup, page back to default | closes | closes | ✅ |
| 25 | Function | Report action → Report mode | switches | /msa-cbsa/report, Report highlighted | ✅ |
| 26 | Console | no errors | — | none | ✅ |
| 27 | Function | Close → main menu | navigates | not exercised (shared chrome) | ⏭️ |
| 28 | Data | writes | none | — | ⏭️ read-only |

## Top mismatches
1. Wage Index grid and Report list panel lack the ▲/▼ scrollbar; wage grid sits ≈13 px lower than in the video — `frontend/components/Dictionary/` (grid/list sub-components).
2. Report form does not show "All" (Include) focused green on entry — shared report-criteria form.
3. Lookup shows seeded codes where the recording showed "No matches found", defaults to Mnemonic instead of Name, and adds an OK button — `frontend/components/common/LookupModal` + dictionary lookup config.

## Not verified
- Close navigation; pixel-exact geometry (camera footage); `resize_window` not used (shared window, iframe used).
