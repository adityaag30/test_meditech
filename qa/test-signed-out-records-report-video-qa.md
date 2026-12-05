# Video QA: Signed Out Records Report (`/test/signed-out-records-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/signed-out-records-report (6 screenshots, 10 states). Identified by image: modal-location-lookup = Location Lookup; drawer-hca = Person Lookup; drawer-gcn-transition-ma = Person Lookup with "bad" typed; modal-print-destination = Print Destination.
- Clone: http://localhost:3000/test/signed-out-records-report · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 8 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Signed Out Records Report (EF2 TEST - TEST)  HIM Dept: SEFHIM" | present | present | ✅ |
| 2 | UI | Header tiles Return To / More / Help / User (HB) / Close | present | present | ✅ |
| 3 | UI | Light grey-blue body, green right column, green bottom bar | present | present | ✅ |
| 4 | UI | Location list: 5 rows, title "Location" | inside a framed group box with vertical scroll arrows | no group-box frame and no scroll arrows; label sits above the bare grid | ⚠️ |
| 5 | UI | User list: 5 rows, "+ ×" icons, wider than Location | framed box with scroll arrows and "+ ×" | "+ ×" present; no frame and no scroll arrows | ⚠️ |
| 6 | UI | "+ ×" icons under Location | not visible in frames (Location box has none) | shown | ⚠️ |
| 7 | UI | Block position | left edge ≈30% of width, User box to ≈69% | left edge ≈20%, User box to ≈70% at 1512 px | ⚠️ |
| 8 | UI | Parameters box: "* Signed Out On/Before" date, "* Page Break for New Location/User" Yes | date 08/01/26 (recording day) + plain "Yes" field | today's date (12/06/26) + a native select showing "Yes" | ⚠️ |
| 9 | UI | Sort By group: Location/User (selected), Name, Terminal Digit, EMR Number | present | present, Location/User selected | ✅ |
| 10 | UI | Footer Cancel / OK | present | present | ✅ |
| 11 | UI | Location Lookup: title, red X, green "Types: Department, Inpatient, Outpatient" band | present | present | ✅ |
| 12 | UI | Location Lookup Search + grid (checkbox / Name / Mnemonic / Type), first row green | present | present. Long names are cut off with "…" (e.g. "1 CARDIAC CATH LAB HO…"); the video shows full names | ⚠️ |
| 13 | UI | Location Lookup right list Identifier / Mnemonic / Name / Any Word / Selected Items / Unselect All | Identifier, Mnemonic and Any Word greyed; Name selected | all present; Name selected; Identifier / Mnemonic / Any Word not greyed | ⚠️ |
| 14 | UI | Location Lookup footer Prior (greyed) / Next / Filter / Cancel / OK | Filter button present | Prior / Next / Cancel / OK; **no Filter** | 🚫 |
| 15 | UI | Person Lookup: Search, grid (checkbox / i / Name / Mnemonic), first row green | present | present (fictional seed names) | ✅ |
| 16 | UI | Person Lookup right list All / Provider / Identifier / Mnemonic / Name / Phone / Selected Items / Unselect All | Phone normal; Unselect All greyed | all present; Phone greyed | ✅ |
| 17 | UI | Person detail block Other First Name / Other Last Name / Phone / Is User a Provider | visible under the 20-row grid | present, but below the fold at 805 px until the list is filtered (the modal body scrolls 950/650) | ✅ |
| 18 | UI | Person Lookup footer Prior / Next / Filter / Remove Filter / Cancel / OK | Prior and Remove Filter greyed; Next and Filter enabled | all four of Prior / Next / Filter / Remove Filter greyed; the whole list is loaded at once | ⚠️ |
| 19 | UI | Print Destination: Printer / Description / Copies, menu Preview…Archive, gap, Preferences / Refresh, Cancel / OK | Preferences and Refresh normal | layout matches; Preferences and Refresh greyed | ✅ |
| 20 | Typography | Verdana used everywhere | Verdana (BUILD_PLAN §1a) | only Verdana; 0 controls on another font | ✅ |
| 21 | Typography | Title | 17px / 700 / 22px | 17px / 700 / 22px | ✅ |
| 22 | Typography | Header tile captions | 13px / 700 / 16px | 13px / 700 / 16px | ✅ |
| 23 | Typography | Body labels, Sort By, buttons | 16px / 400 / 20px | 16px / 400 / 20px ("Location" title 19px line-height) | ✅ |
| 24 | Responsive | 1920 / 1440 / 1280 / 1024 | no horizontal scroll | none; nothing past the right edge | ✅ |
| 25 | Responsive | 768 | no horizontal scroll | none ("Return To" caption overflows its tile by ~1 px) | ✅ |
| 26 | Responsive | 390 | one column, no horizontal scroll | none (same "Return To" overflow) | ✅ |
| 27 | Behaviour | Location row active → Location Lookup opens | 00:04:28–00:04:29 | clicking the row turns it green with ▾; ▾ opens the lookup | ✅ |
| 28 | Behaviour | Location Lookup with all checked → OK fills the list | list shows 1 CARDIAC CATH LAB HOLD, 1 CVICU, … | select-all + OK fills the same first 5 names | ✅ |
| 29 | Behaviour | User row → Person Lookup opens | 00:04:39 | opens from the ▾ on the green row | ✅ |
| 30 | Behaviour | Typing in Person Lookup Search | typed "bad"; the list did not change in those frames | typing "bra" + Enter filters to 2 people | ✅ |
| 31 | Behaviour | Pick a person → User list holds the name | "Bachu,Harikrishna" in row 1 | checking Bramley,Gina + OK puts "Bramley,Gina" in row 1 | ✅ |
| 32 | Behaviour | Form OK → Print Destination | 00:04:56 | opens (Preview / Document Manager Preview / 1) | ✅ |
| 33 | Behaviour | Print Destination OK → report preview window | preview opened by 00:05:02 | not exercised: it posts a report run (`mutationFetcher`), then goes to `/test/signed-out-records-report/preview/{id}` | ⏭️ |
| 34 | Behaviour | Close → record-locator-desktop | changed to record-locator-desktop by 00:05:08 | Close link href = `/test/record-locator-desktop?mode=reports` (href checked, not clicked) | ✅ |
| 35 | Behaviour | Print Destination Cancel | not observed | closes the dialog and keeps the entries | ✅ |
| 36 | Behaviour | Sort By radios / "+ ×" / Next / Filter | none observed | not exercised | ⏭️ |

## Top mismatches
1. Location Lookup has no "Filter" button. In the Person Lookup, Next and Filter are disabled and the whole list loads at once, so the grid overflows and the detail block drops below the fold.
2. The Location and User lists are not drawn as framed group boxes with vertical scroll arrows, and Location shows "+ ×" icons that the video does not show.
3. "Page Break for New Location/User" is a native select, not a plain field. Location Lookup cuts off long names with "…", and its greyed sort options (Identifier / Mnemonic / Any Word) are not greyed.

## Not verified
- Pixel comparison at 1920×990 (shared window not resized).
- The report-preview page was not exercised, because Print Destination OK posts a report run.
- Close was checked through its href only; the link was not clicked.
- Console: no errors after the interactions; page-load messages were not captured.
