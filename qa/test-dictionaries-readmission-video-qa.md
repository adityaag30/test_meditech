# Video QA: Readmission Dictionary (`/test/dictionaries/[dictionary]` → `readmission`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/readmission-dictionary (1 screenshot, 1 state)
- Clone: http://localhost:3000/test/dictionaries/readmission · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 19 Match · ❌ 1 Mismatch · ⚠️ 1 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, "Readmission Dictionary (EF2 TEST - TEST)", More/Help/User/Close | present | present | ✅ |
| 2 | UI | Green band under header | present | present | ✅ |
| 3 | UI | "Readmission" panel with short green lookup input + ▼, ≈28% from left | present | present, same position | ✅ |
| 4 | UI | Record table 11 px below: blue labels Mnemonic / Active / Name, empty light value column, ≈40% wide | present | present | ✅ |
| 5 | UI | Right column: View highlighted, Report below | View highlighted, **Report greyed/disabled** | View highlighted; Report enabled (#22331d, clickable) | ❌ |
| 6 | UI | Footer: dim "History" centre; dim button right | History centre + dim right button | History (disabled) centre; no right button | ⚠️ |
| 7 | UI | Readmission Lookup modal: title, red ×, Search, "No matches found", Identifier/Mnemonic/Name, Active/Inactive/Both, Prior(“Prot”)/Next, Cancel | present (00:05:13) | present | ✅ |
| 8 | UI | Lookup footer OK button | not visible | present | ➕ |
| 9 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 10 | Typography | Title 17 px bold name / regular suffix | §1a | 17 px 700 / 400 | ✅ |
| 11 | Typography | "Readmission" label | ≈16 px regular | 16 px 400 #1f2a38 | ✅ |
| 12 | Typography | Table labels | same size as label | 16 px 400 #1d3157 on #7096c8 | ✅ |
| 13 | Typography | Sidebar items | ≈15–16 px | 16 px | ✅ |
| 14 | Text | "Readmission", "Mnemonic", "Active", "Name", "View", "Report", "Readmission Lookup", "Search", "No matches found" | as spec | all present | ✅ |
| 15 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 16 | Responsive | 1280 | — | ok | ✅ |
| 17 | Responsive | 1024 | — | ok | ✅ |
| 18 | Responsive | 768 | panel → menu | ok, "Readmission Dictionary modes" menu | ✅ |
| 19 | Responsive | 390 | — | ok, More/Help hidden | ✅ |
| 20 | Function | Lookup arrow opens Readmission Lookup | opens | opens | ✅ |
| 21 | Function | Lookup closes (Esc / Cancel / ×) | closes | Esc closes | ✅ |
| 22 | Function | Return To / Close → main menu | navigates | not exercised (shared chrome) | ⏭️ |
| 23 | Console | no errors | — | none | ✅ |
| 24 | Data | writes | none | — | ⏭️ read-only |

## Top mismatches
1. "Report" action is enabled in the clone; the video shows it greyed/disabled for this dictionary — per-dictionary action config in `frontend/components/Dictionary/` (dictionary definition for `readmission`).
2. Footer lacks the dim right-hand button seen in the frame (label unreadable) — dictionary footer bar.
3. Lookup has an extra OK button — `frontend/components/common/LookupModal`.

## Not verified
- Return To / Close navigation; pixel-exact geometry (camera footage); `resize_window` not used (shared window, iframe used instead).
