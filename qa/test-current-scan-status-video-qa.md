# Video QA: Current Scan Status (`/test/current-scan-status`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/current-scan-status (5 screenshots, 1 state: `drawer-https-ehrefl2-exp-hca` = "Message / No records found.")
- Clone: http://localhost:3000/test/current-scan-status · 2026-12-06 · Viewport 1920×990 (same-origin iframe; real clicks through the scaled frame)
- Result: ✅ 21 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Layout | dark slate page, centred work area (~53% wide) with green top band, pale body, green right column, bottom action bar with Cancel / OK + icon row | same structure; work area ≈ x 480–1560 incl. right column | ✅ |
| 2 | UI | Page background | #2c3a52 (camera-darkened) | rgb(51,69,106) | ✅ |
| 3 | UI | Top band / body / right column / action bar | green band, light blue-grey body, light green column and bar | rgb(59,154,79) / rgb(182,199,211) / rgb(143,187,137) / rgb(134,177,127) | ✅ |
| 4 | UI | Field groups | "*Report Type" and "*Sort by" bordered groups side by side, mid-height, x ≈ 518–889 and 896–1256 | same, group 1 ≈ x 481–871 | ✅ |
| 5 | UI | Focused field | green fill with dropdown arrow | green fill, arrow | ✅ |
| 6 | UI | Header | Return To tile, title, More / Help / User (HB) / Close | same | ✅ |
| 7 | Typography | Family | Verdana | Verdana | ✅ |
| 8 | Typography | Title | bold "Current Scan Status" + regular "(… EF2 TESTN - Test)", bold facility value | 17 px 700 / 400 segments | ✅ |
| 9 | Typography | Field labels | ≈16 px #3b454e | 16 px rgb(46,53,64) | ✅ |
| 10 | Typography | Option list | upper case ≈16 px, dark | 16 px upper case | ✅ |
| 11 | Typography | Cancel / OK | ≈16 px #24324a on #8698ae | 16 px rgb(31,60,66) | ✅ |
| 12 | Text | Title context | "(HCA EF2 TESTN - Test)  Facility: COCKNAMB" | "(MCH EF2 TESTN - Test)  Facility: MCCHAMB" (fictionalised org / facility, consistent with the main menu) | ✅ |
| 13 | Text | Report Type options | "SCAN FORMS", "ASSIGN FORM ID" (list never shown in full) | SCAN FORMS, ASSIGN FORM ID | ✅ |
| 14 | Text | Sort by options | FOLDER NUM … SCAN STATUS (10) | same 10 in the same order | ✅ |
| 15 | Text | Initial values | Report Type "SCAN FORMS", Sort by "PATIENT NAME" already filled when first seen | both fields start empty | ⚠️ |
| 16 | Function | Sort by list opens under the field, current value highlighted green | yes | opens under the field, first/current row green | ✅ |
| 17 | Function | Selecting an option sets the field | yes | ASSIGN FORM ID / PATIENT NAME set by click | ✅ |
| 18 | Function | OK with a required field empty | not observed | Error "1 required field is missing!" dialog, Esc closes | ✅ |
| 19 | Function | OK → Print Destination | Print Destination dialog: Printer / Description / Copies, side panel Preview, Print, Download, Mail, Archive, Fax (disabled), Schedule, Preferences, Refresh | dialog opens with Printer "Preview", Description "Document Manager Preview", Copies 1; side panel lacks **Fax** and **Schedule**, and Preferences / Refresh are disabled (enabled in the video) | ❌ |
| 20 | Text | Print Destination labels | "Printer:", "Description:", "Copies:" (with colons) | "Printer", "Description", "Copies" | ⚠️ |
| 21 | Function | Print Destination Esc / close | closes | Esc closes, focus returns to OK | ✅ |
| 22 | Function | Print Destination OK → "Message: No records found." (state) | modal with info icon, centred Close | built ("No records found." dialog on 0 records) but not exercised: OK writes a report run | ⏭️ |
| 23 | Function | Close / Return To → Main Menu | yes | Return To link /test | ✅ |
| 24 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 25 | A11y | Comboboxes named | — | `role=combobox` labelled "*Report Type" / "*Sort by" via aria-labelledby | ✅ |
| 26 | UI | Sort-by list width | list ≈ field width, wider rows (DISCHARGE/SERVICE DATE fits) | fits field width, same | ⚠️ (list is slightly narrower than the video's ≈250 px) |
| 27 | Console | Errors | — | none | ✅ |
| 28 | Data | Report run persisted | — | not exercised (would add a report run) | ⏭️ |

## Top mismatches
1. Print Destination side panel: missing "Fax" (disabled) and "Schedule"; "Preferences" and "Refresh" are disabled but enabled in the video. File: `frontend/components/common/PrintDestinationModal`.
2. Print Destination field labels lack the trailing colon ("Printer:", "Description:", "Copies:"). Same file.
3. Report prompt opens with empty fields; the video shows "SCAN FORMS" / "PATIENT NAME" already filled (may be user-entered before the clip). `frontend/components/ReportPrompt/ReportPromptScreen.tsx` (scan-status definition).

## Not verified
- Print Destination OK → run → "No records found." message (would write a report run row).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
