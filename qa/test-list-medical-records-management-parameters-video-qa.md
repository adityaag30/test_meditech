# Video QA: List Medical Records Management Parameters (`/test/list-medical-records-management-parameters`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/list-medical-records-management-parameters (3 screenshots, 3 states: drawer-nttps-ehrefl2-exp-hca = Message dialog; drawer-08-01-26-10 = Main Menu frame, belongs to main-menu; drawer-chat = recording noise, N/A)
- Clone: http://localhost:3000/test/list-medical-records-management-parameters · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 21 Match · ❌ 1 Mismatch · ⚠️ 4 Partial · 🚫 1 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "List Medical Records Management Parameters (… EF2 TESTN - Test)", first part bold | present (HCA) | present (MCH, fictional seed name) | ✅ |
| 2 | UI | Header tiles Return To / More / Help / User (HB) / Close | present | present | ✅ |
| 3 | UI | Navy shell background either side of the form | present | present | ✅ |
| 4 | UI | Form window position / width | form body ≈19–73% of width, green right column to ≈80% | body ≈9–80%, right column to ≈90% at 1512 px | ⚠️ |
| 5 | UI | Green title band, grey-blue body, green right column, green bottom bar | present | present | ✅ |
| 6 | UI | Centred "For Facility" group box (label + input) | present | present | ✅ |
| 7 | UI | For Facility input focused: green with ▾ | green with ▾ | white until focused; green with ▾ on focus | ⚠️ |
| 8 | UI | Footer Cancel / OK tiles + small icons | present | present | ✅ |
| 9 | UI | Facility Lookup: title bar + red X | present | present | ✅ |
| 10 | UI | Lookup Search label + long green input | present | present | ✅ |
| 11 | UI | Lookup grid Facility / Name blue headers, first row green | present | present (BBKUNIT first and green) | ✅ |
| 12 | UI | Lookup footer: Prior / Next greyed, Cancel only | Cancel only | Cancel **and OK** | ➕ |
| 13 | UI | Lookup right-hand sort list (Identifier / Mnemonic / Name) | not shown | shown | ⚠️ |
| 14 | UI | Lookup dialog size | ≈25–68% of width | ≈18–82% of width | ⚠️ |
| 15 | UI | Print Destination: title, red X, Printer / Description / Copies rows | "Printer:", "Description:", "Copies:" (with colons) | "Printer", "Description", "Copies" (no colons) | ❌ |
| 16 | UI | Print Destination right menu | Preview, Print, Download, Mail, Archive, Fax (greyed), Schedule, gap, Preferences, Refresh | Preview, Print, Download, Mail, Archive, gap, Preferences, Refresh (both greyed); no Fax, no Schedule | 🚫 |
| 17 | UI | Print Destination footer Cancel / OK | present | present | ✅ |
| 18 | Typography | Verdana used everywhere | Verdana (BUILD_PLAN §1a) | only Verdana; 0 controls on another font | ✅ |
| 19 | Typography | Title | 17px / 700 / 22px | 17px / 700 / 22px | ✅ |
| 20 | Typography | Header tile captions | 13px / 700 / 16px | 13px / 700 / 16px | ✅ |
| 21 | Typography | Body label "For Facility", footer buttons | 16px / 400 / 20px | 16px / 400 / 20px | ✅ |
| 22 | Responsive | 1920 / 1440 / 1280 / 1024 | no horizontal scroll | no horizontal scroll; nothing past right edge | ✅ |
| 23 | Responsive | 768 | no horizontal scroll | none | ✅ |
| 24 | Responsive | 390 | one column, no horizontal scroll | none | ✅ |
| 25 | Behaviour | For Facility → Facility Lookup opens | 00:11:59.866 | opens from the ▾ "Look up For Facility" button | ✅ |
| 26 | Behaviour | Pick a row → facility fills the input | COCAT appears in input | row click highlights; OK fills "MCCH" | ✅ |
| 27 | Behaviour | Form OK → Print Destination | 00:12:05.945 | opens, Printer = Preview, Description = Document Manager Preview, Copies = 1 | ✅ |
| 28 | Behaviour | Print Destination Cancel closes the dialog | not observed | closes, back to the form | ✅ |
| 29 | Behaviour | Print Destination OK → Message "No records found." → Close | observed | not exercised (posts a report run; avoided writing shared data). Message text exists in `ReportPromptScreen.tsx` | ⏭️ |
| 30 | Behaviour | Header tiles / form Cancel | none observed | not clicked | ⏭️ |
| 31 | Behaviour | Print Destination menu items (Print, Download, …) | none observed | not clicked | ⏭️ |

## Top mismatches
1. Print Destination menu has no "Fax" (greyed) or "Schedule" item, and Preferences / Refresh are greyed (shared Print Destination dialog under `frontend/components/ReportPrompt/`).
2. Print Destination row labels are missing the trailing colon ("Printer:", "Description:", "Copies:").
3. The form window and Facility Lookup are wider than recorded. The lookup also adds an Identifier/Mnemonic/Name sort list and an OK button that the video does not show.

## Not verified
- Pixel comparison at 1920×990 (shared window not resized).
- Print Destination OK → "No records found." Message → Close was not exercised, because it posts to `/api/report-prompts/mrm-parameters/runs`.
- Console was checked after the lookup and dialog interactions only (no errors); page-load messages were not captured.
