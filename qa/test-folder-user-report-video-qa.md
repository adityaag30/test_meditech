# Video QA: Folder/User Report (`/test/folder-user-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/folder-user-report (7 screenshots, 7 states: `drawer-https-ehrefl2-exp-hca` = Error modal; `dropdown-report-type` ×3 = focused field; `drawer-hca`, `drawer-nca-cloud-test-…`, `modal-lexp-nca-cloud-test` = recording noise, N/A)
- Clone: http://localhost:3000/test/folder-user-report · 2026-12-06 · Viewport 1920×990 (same-origin iframe; real clicks/typing)
- Result: ✅ 21 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Layout | dark slate page, centred work area (~54%) with green top band, pale body, green right column, bottom bar Cancel / OK + icon row | same | ✅ |
| 2 | UI | Form block | centred x≈483–1300: full-width Report Type row; below, "Restrict to User" list panel (4 rows + scrollbar) left and date/time panel right | same structure; block x≈445–1305 | ✅ |
| 3 | UI | Date/time panel | 5 right-aligned short fields, row pitch ≈21–23 px | same, pitch 22 px; "Include Trailer Summary Report" is a dropdown field | ✅ |
| 4 | UI | Report Type focused on entry | empty + green focused field | empty, not focused on load (turns green when opened) | ⚠️ |
| 5 | Typography | Family | Verdana | Verdana | ✅ |
| 6 | Typography | Title | bold "Folder/User Report" + regular context + bold facility | 17 px 700 / 400 | ✅ |
| 7 | Typography | Field labels | ≈16 px #2e3948–#4a5564 | 16 px rgb(46,53,64) | ✅ |
| 8 | Typography | Cancel / OK | ≈16–18 px | 16 px rgb(31,60,66) | ✅ |
| 9 | Text | Title context | "(HCA EF2 TESTN - Test)  Facility: COCKNAMB" | "(MCH EF2 TESTN - Test)  Facility: MCCHAMB" (fictionalised, consistent app-wide) | ✅ |
| 10 | Text | Labels | Report Type, Restrict to User, *From Date, *From Time, *Thru Date, *Thru Time, Include Trailer Summary Report | identical | ✅ |
| 11 | Function | Report Type list | FOLDER (options not captured in this page's evidence) | FOLDER, USER; selecting sets the field | ✅ |
| 12 | Function | Typing into time fields | "0700", "0745" | typed values kept | ✅ |
| 13 | Function | OK with both dates empty → Error modal | "Error", red X icon, "2 required fields are missing!", green footer Close | identical title, icon, message and Close | ✅ |
| 14 | UI | Error modal size | body ≈357 px wide, message on one line | ≈256 px wide, message wraps to two lines | ⚠️ |
| 15 | Function | Error Close | closes | Close dismisses, focus back on OK | ✅ |
| 16 | Function | Restrict to User greyed for FOLDER | greyed | list rows grey (disabled look) | ✅ |
| 17 | Function | Focused field turns green | yes | yes (Report Type green when open) | ✅ |
| 18 | Function | Filled + OK → Print Destination → "Message: No records found." | Message modal | built in the shared ReportPromptScreen; not exercised (writes a report run) | ⏭️ |
| 19 | Function | Return To / Cancel → Main Menu | yes | Return To /test; Cancel present | ✅ |
| 20 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 21 | A11y | Labels / alert dialog | — | labelled fields, Error dialog with title, focus restored to OK | ✅ |
| 22 | Console | Errors | — | none | ✅ |
| 23 | UI | Date input fields when empty | thin bordered white fields | white bordered fields | ✅ |
| 24 | UI | Error modal Close button colour | green footer, light-green Close (#6ca875) | green footer, green Close | ✅ |
| 25 | UI | Header tile placement | More / Help / User / Close at right | same | ✅ |
| 26 | Data | Report run persisted | — | not exercised | ⏭️ |
| 27 | UI | Restrict to User list width | ≈365 px rows | ≈370 px rows | ⚠️ (scrollbar arrows smaller) |

## Top mismatches
1. Error dialog is narrower than the recording, so "2 required fields are missing!" wraps onto two lines (shared message dialog in `frontend/components/ReportPrompt/ReportPromptScreen.tsx` / common Modal width).
2. Report Type field is not auto-focused (green) when the prompt opens. `frontend/components/ReportPrompt/ReportPromptScreen.tsx`.
3. Restrict to User scrollbar arrows smaller than the recording (cosmetic).

## Not verified
- Full run → Print Destination → "No records found." (writes a report run).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
