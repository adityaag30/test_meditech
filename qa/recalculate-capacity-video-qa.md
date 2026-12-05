# Video QA: Recalculate Capacity (`/test/recalculate-capacity`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/recalculate-capacity (2 screenshots, 3 states — `drawer-microsoft-loop` is the ABS Coder Lookup by image)
- Clone: http://localhost:3000/test/recalculate-capacity · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths via borderless iframe
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Recalculate Capacity (EF2 TEST - TEST)" | yes | yes | ✅ |
| 2 | UI | Green banner, centred bold "Other Productivity Statistics" / "2025 - 2026" | yes | yes | ✅ |
| 3 | UI | Date panel: "* Begin Date" / "* End Date", long fields | yes | yes | ✅ |
| 4 | UI | Empty state: Begin Date active (green, ▼) | yes | yes, focused on load | ✅ |
| 5 | UI | Coder list panel geometry | x≈586–1150 at 1920 | x 584–1148 at 1920 | ✅ |
| 6 | UI | Coder list vertical scrollbar | ▲/▼ scrollbar | none | ⚠️ |
| 7 | UI | Right rail: Daily / Monthly (faded) Yearly; Summary (faded) Detail; Coding Productivity (faded); Coder Capacity (faded); **Recalculate Capacity** highlighted; Preferences (faded) | rail ≈171 px wide, "Recalculate Capacity" on one line | same items and highlight; rail 120 px so "Recalculate Capacity" and other labels wrap to two lines | ⚠️ |
| 8 | UI | Bottom bar Cancel / OK at right | yes | yes | ✅ |
| 9 | UI | Date modal: dark title "Date" + red ×, month header, Sun–Sat grid, << < Today > >>, green *Date field, Cancel / OK (OK greyed until a date) | yes | yes | ✅ |
| 10 | UI | End-date picker opens on the begin-date month with earlier days greyed | July 2026, days before 22 greyed | opens on the current month (December 2026), no greyed days | ⚠️ |
| 11 | UI | Active coder row green with ▼ and "+ ×" glyphs under the list | yes | yes | ✅ |
| 12 | UI | ABS Coder Lookup: title + red ×, Search, Mnemonic / Name grid with checkboxes, right panel Mnemonic / Selected Items / Unselect All, Prior/Next, Cancel / OK | yes | yes (+ "Name" option; 5 fictional coders) | ✅ |
| 13 | UI | Lookup position | below title bar | overlaps title bar (top ≈36 px) | ⚠️ |
| 14 | Typography | Verdana | Verdana | Verdana | ✅ |
| 15 | Typography | Title width "Recalculate Capacity" | ≈201 | 197 (−2%) | ✅ |
| 16 | Typography | Banner bold 17 px; "Other Productivity Statistics" width | ≈260 | 270 (+4%) | ⚠️ |
| 17 | Typography | Labels / list header 16/400 | 16 | 16px/400 | ✅ |
| 18 | Typography | Dialog title 17/700 | bold | 17px/700 | ✅ |
| 19 | Responsive | 1920 | — | no h-scroll | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll | ✅ |
| 21 | Responsive | 1280 | — | no h-scroll | ✅ |
| 22 | Responsive | 1024 | — | no h-scroll | ✅ |
| 23 | Responsive | 768 | — | no h-scroll | ✅ |
| 24 | Responsive | 390 | — | no h-scroll | ✅ |
| 25 | Function | Begin Date ▼ opens Date picker; typed date + OK fills the field | 07/22/26 | 07/22/26 filled | ✅ |
| 26 | Function | End Date picker → 07/31/26 | filled | filled | ✅ |
| 27 | Function | Coder row ▼ opens ABS Coder Lookup | row first turns green with ▼, then ▼ opens lookup | clicking the row opens the lookup directly; after Cancel the row is green with ▼ and + × | ✅ |
| 28 | Function | Lookup Cancel closes it | yes | yes | ✅ |
| 29 | Function | OK → back to Other Productivity Statistics | page changed to `other-productivity-statistics` | not exercised (recalculation is a write) | ⏭️ |
| 30 | A11y | Dialogs named, close controls named | — | yes | ✅ |
| 31 | Console | Errors | — | none observed | ✅ |
| 32 | Text | All spec strings present | — | yes | ✅ |
| 33 | Data | Recalculate (OK) persists capacity | not shown | not exercised (write) | ⏭️ |
| 34 | Function | Date fields accept typed dates (field-level) | — | picker *Date accepts typed value | ✅ |

## Top mismatches
1. Right rail is 120 px; in this screen the video rail is ≈171 px so "Recalculate Capacity" and the other two-word items fit on one line — `frontend/components/CoderCapacityRoutines/` (`panelWidth` on `AppScreen`).
2. End Date picker should open on the Begin Date's month and grey earlier days — `frontend/components/common/` date picker (min date / initial month).
3. Coder list lacks its scrollbar — `CoderCapacityRoutines` coder list.
4. Lookup dialog overlaps the title bar — `frontend/components/common/LookupModal`.
5. Banner text ≈4% wider than the video (minor).

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- OK / Recalculate result (write).
