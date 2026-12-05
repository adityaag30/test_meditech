# Video QA: Ambulatory Patient Grouping Dictionary (`/test/dictionaries/[dictionary]` → `apg`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/ambulatory-patient-grouping-dictionary (2 screenshots, 2 states)
- Clone: http://localhost:3000/test/dictionaries/apg (Report: /test/dictionaries/apg/report) · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, title, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Title "Ambulatory Patient Grouping Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" (name + SEFHIM bold) | as spec | same text, bold segments | ✅ |
| 3 | UI | Green record band, empty | present | present | ✅ |
| 4 | UI | Version row: grey panel, label, bright-green dropdown with arrow | present (focused) | present, green field with ▼, focused | ✅ |
| 5 | UI | APG row: panel + grey input, 9 px below Version panel | present | present, ≈9 px gap | ✅ |
| 6 | UI | Attribute grid: two groups (Mnemonic/Active/Name, Source/Type/Category), blue label column, grey value column | present, ≈58% of width | present, same proportions | ✅ |
| 7 | UI | Right action sidebar: View (highlighted) / Report | View highlighted mid-panel | View highlighted #d6dce2 at same height | ✅ |
| 8 | UI | Bottom bar: "Change Version" left, "History" centre (dim) | present | present | ✅ |
| 9 | UI | Report form: *Version dropdown, Include (All/Selected/Range) + Active (Yes/No/All) side by side, APG list panel with From/Thru Mnemonic, Format (Summary/Detail) | present (s2_00-11-08) | present, same order and grouping | ✅ |
| 10 | UI | Report form Version field focused green with ▼ | green, arrow | grey, no arrow until focused | ⚠️ |
| 11 | UI | APG list in Report form has ▲/▼ scrollbar | present | 5 grey rows, no scrollbar arrows | ⚠️ |
| 12 | UI | Report defaults All / Yes / Summary selected | selected | selected | ✅ |
| 13 | UI | APG Version Lookup modal: title, red close, Search, "No matches found", Identifier/Mnemonic(highlighted)/Name column, Prior/Next dim, Cancel | present | present; plus an OK button in footer | ➕ OK button |
| 14 | Typography | Verdana loaded | Verdana | Verdana, fonts.check true | ✅ |
| 15 | Typography | Title 17 px 700 / 400 segments #d4d2d3 | §1a | 17 px, 700 name, 400 parenthetical | ✅ |
| 16 | Typography | Field labels "Version"/"APG" | ≈16 px regular | 16 px 400 #1f2a38 | ✅ |
| 17 | Typography | Grid labels | 16 px dark blue on #59729a | 16 px 400 #1d3157 on #7096c8 | ✅ |
| 18 | Typography | Sidebar items | ≈15–16 px | 16 px; View #3a4f73 on #d6dce2, Report #22331d | ✅ |
| 19 | Typography | Header tile labels | 13 px 700 | 13 px 700 | ✅ |
| 20 | Text | "Version", "APG", "Mnemonic", "Active", "Name", "Source", "Type", "Category", "View", "Report", "Include", "All", "Selected", "Range", "Yes", "No", "From Mnemonic", "Thru Mnemonic", "Format", "Summary", "Detail", "APG Version Lookup", "No matches found" | as spec | all present | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 22 | Responsive | 1280 | — | ok | ✅ |
| 23 | Responsive | 1024 | — | ok | ✅ |
| 24 | Responsive | 768 | sidebar → menu | ok; "… modes" menu button | ✅ |
| 25 | Responsive | 390 | More/Help hidden | ok | ✅ |
| 26 | Function | Version arrow opens APG Version Lookup | opens | opens ("Look up Version") | ✅ |
| 27 | Function | Cancel closes lookup, page back to default | closes | closes | ✅ |
| 28 | Function | Report action switches to report-criteria form | switches | navigates to /test/dictionaries/apg/report, Report highlighted | ✅ |
| 29 | Function | Return To / Close → main menu | goes to main menu | not clicked (shared header verified on other routes) | ⏭️ |
| 30 | A11y | Lookup buttons named ("Look up Version", "Look up APG"); dialog named | — | as stated | ✅ |
| 31 | Console | no errors | — | none | ✅ |
| 32 | UI | Header colour / dark backdrop under lookup | #222228 backdrop | dark dimmed backdrop | ⚠️ camera colours, by eye |
| 33 | Data | Writes | none observed | — | ⏭️ read-only |

## Top mismatches
1. Report form: Version field not shown focused/green with ▼ on entry — shared dictionary report form in `frontend/components/Dictionary/` (Report criteria).
2. Report form APG list has no ▲/▼ scrollbar — same component.
3. Lookup footer has an extra OK button not seen in the frame — `frontend/components/common/LookupModal`.

## Not verified
- Return To / Close navigation (shared chrome) not exercised on this route.
- Pixel-exact geometry/colours (camera footage).
- `resize_window` not used (shared Chrome window); widths checked in a same-origin iframe.
