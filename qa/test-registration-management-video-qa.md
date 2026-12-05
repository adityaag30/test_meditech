# Video QA: Registration Management (`/test/registration-management`)

- **Scope:** /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/test-s0000371517647171 (recordings s10 and s11. The state `drawer-hca` is the Account Lookup dialog. Its label comes from the bookmark bar, but the state itself is real.)
- **Clone:** http://localhost:3000/test/registration-management (Single Mode, `?view=home`, `?view=register`, and the Account Lookup dialog)
- **Result:** ✅ 28 · ❌ 0 · ⚠️ 5 · ⏭️ 4
  - The measured tab was 1512×805.
  - Responsive checks ran in off-screen same-origin iframes at each width, because the browser window is shared and could not be resized.

## Comparison

| # | Area | Description | Video | Clone | Status |
|---|------|-------------|-------|-------|--------|
| 1 | UI | Title bar | "Registration Management (EF2 TEST - TEST) Facility: … HIM Dept: SEFHIM", plus More / Help / User / Close | Same layout and icons | ✅ |
| 2 | UI | Facility value | COCMHB | MCHL (seeded fictional facility) | ✅ |
| 3 | UI | Green band | Empty in Single Mode and Register; shows the date on Home | Same. Home shows the live date. | ✅ |
| 4 | UI | Single Mode form | Single "Account Identifier" row; the field is green with a dropdown arrow | Same | ✅ |
| 5 | UI | Active field on load | Account Identifier is green and focused | Green and focused | ✅ |
| 6 | UI | Right action panel items | Home, Single Mode / Schedule…Express / Transfer…Discharge / Edit…Intrpt Stay / View…EMR / Reports | Same items, groups and order | ✅ |
| 7 | UI | Selected rows | Single Mode and View are white rows | Single Mode and View are white rows | ✅ |
| 8 | UI | Register form | Registration Type / Questionnaire are active and green; Patient Identifier and Account Identifier are grey | Same | ✅ |
| 9 | UI | Home worklists | General Worklists and Daily Worklists grids; Account List row is green | 10 + 13 rows; Account List is green | ✅ |
| 10 | UI | "Reports" item | Enabled (dark text) | Dimmed | ⚠️ |
| 11 | UI | Account Lookup dialog frame | Dark title bar "Account Lookup", red ×, light body, green right panel, green footer | Same | ✅ |
| 12 | UI | Lookup search modes | Account Num … Accessed (12 modes); the selected mode is a white row | Same 12 modes; Soc Sec / Soundex / CSID are dimmed | ✅ |
| 13 | UI | Visit data detail | Visit Data, Guarantor, Reason / Visit Comment, Insurance / Subscriber / Policy Number, Registration Type History | Same sections, laid out as in the recording | ✅ |
| 14 | UI | Search modes in the detail view | All modes are greyed except Accessed, which is selected | The other modes stay dark (enabled) | ⚠️ |
| 15 | UI | Detail footer | "Select Account" at left-centre, "Back" at the right | Same | ✅ |
| 16 | Typography | Font family | Verdana | Verdana | ✅ |
| 17 | Typography | Title | 17px, bold app name | 17px, weight 700 | ✅ |
| 18 | Typography | Title width | x 103→843 video px (≈778–804 CSS px, depending on the scale factor) | 742 px | ⚠️ |
| 19 | Typography | Action panel links | ≈16px regular | 16px, weight 400 | ✅ |
| 20 | Typography | Form labels | ≈16px dark grey | 16px Verdana | ✅ |
| 21 | Responsive | 1920 | No horizontal scroll; action panel shown | No horizontal scroll; panel 171px | ✅ |
| 22 | Responsive | 1440 | Same as 1920 | No horizontal scroll; panel 171px | ✅ |
| 23 | Responsive | 1280 | Same as 1920 | No horizontal scroll; panel 171px | ✅ |
| 24 | Responsive | 1024 | Panel collapses to the menu button | Menu button shown; no horizontal scroll | ✅ |
| 25 | Responsive | 768 | Menu button; field fits | Menu button; input 704px; no horizontal scroll | ✅ |
| 26 | Responsive | 390 | Menu button; field fits | Menu button; input 326px; no horizontal scroll | ✅ |
| 27 | Behaviour | Click Single Mode | Account Identifier screen | Same | ✅ |
| 28 | Behaviour | Click Register (from Single Mode) | Register form; Registration Type active | Same (`?view=register`) | ✅ |
| 29 | Behaviour | Register while on Home | Greyed | Greyed; clicking it does nothing | ✅ |
| 30 | Behaviour | Open Account Lookup | Opens from the Single Mode Account Identifier field | Dropdown arrow opens the dialog; Account Num is selected and the field is green | ✅ |
| 31 | Behaviour | Switch to Med Rec Num and search | Label changes; "No matches found" | Label changes and "No matches found" shows. However, focus does not return to the field after the mode click, so typing goes nowhere until the field is clicked. | ⚠️ |
| 32 | Behaviour | Accessed mode | Last-accessed account listed, then its Visit Data detail | Lists 3 accessed accounts with a summary; More Detail opens the Visit Data view | ✅ |
| 33 | Behaviour | Select Account | Dialog closes and the Account Identifier screen returns (s11 00:00:46.974) | Dialog closes and the app navigates to the account page `/test/registration-management/V00000001651` (FPOC tabs) | ⚠️ |

## Top mismatches

1. **Select Account opens a different screen.** In the recording, Select Account returns to the Account Identifier screen. The clone navigates to the account's FPOC page instead. The spec marks the trigger as unconfirmed, and the recording shows an account screen earlier, at 00:00:20.
2. **Search field loses focus after a mode change.** After choosing a search mode in Account Lookup, the field is not refocused or highlighted green.
3. **Wrong enabled/dimmed states.**
   - In the detail view, the lookup search modes stay enabled; the recording greys them.
   - The "Reports" action is dimmed; the recording shows it enabled.
   - The title text is about 4–8% narrower than in the recording.

## Not verified

- These were not observed in the video and were not exercised: Schedule, Pre-Register, Express, Edit, History and other action items; the lookup's Back button; Prior / Next / Filter.
- Name, Policy Num and Email searches were not typed. Only the mode switch was checked visually.
- Hover tooltips were not checked.
- No registration was saved. That would be a write to shared data, so it was not exercised.
