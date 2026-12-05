# Video QA: Transfer to Permanent Storage Report (`/test/transfer-to-permanent-storage-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/transfer-to-permanent-storage-report (8 screenshots, 8 states — `drawer-hca`, `drawer-nttps-…`, `modal-more` are mislabelled form-fill states, identified by image)
- Clone: http://localhost:3000/test/transfer-to-permanent-storage-report · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 7 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, title, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Title text | "… (HCA EF2 TESTN - Test) Facility: COCKNAMB" | "… (MCH EF2 TESTN - Test) Facility: MCCHAMB" (fictionalised) | ⚠️ deliberate rename |
| 3 | UI | Navy shell, centred form window ≈61% wide, green title band, green right column, green bottom bar | present | present | ✅ |
| 4 | UI | Prompt group centred: *From Date / *From Time / *Thru Date / *Thru Time, inputs ≈90 px | present (00:11:23) | present, same geometry | ✅ |
| 5 | UI | On load "*From Date" focused (green) | focused | no field focused on load | ⚠️ |
| 6 | UI | Focused input green with ▼; selected text blue | yes | yes (green, ▼, blue outline) | ✅ |
| 7 | UI | Footer Cancel / OK + icon row | present | present | ✅ |
| 8 | UI | Time picker: title "Time", red ×, Hour (00–23 in two columns) / Min (00–55), Time field, Now / Cancel / Ok | present (00:10:12) | present | ✅ |
| 9 | UI | Print Destination: Printer / Description / Copies, right menu Preview/Print/Download/Mail/Archive/Fax(dim)/Schedule/Preferences/Refresh, Cancel/OK | present (00:10:50) | present (Preferences/Refresh dim in clone) | ✅ |
| 10 | UI | Print → printer-selection list replaces body | list (~00:11:03) | only the Printer value changes to "Print" | ⚠️ |
| 11 | UI | Archive → archive panel with one green button | panel (~00:11:07) | only the Printer value changes to "Archive" | ⚠️ |
| 12 | UI | Edit Report Schedule: General Info / Run Date/Time / Action tabs; Mnemonic (green ▼); *Active/*Description; Database/MIS Date/MIS Time; Application Time; Report Title/Program; *Audit Trail Purge Delay; View Report Criteria (dim), Close, Save (dim) | present (00:10:54) | all present; Mnemonic white (not focused green); Run Date/Time and Action tabs dim | ⚠️ |
| 13 | UI | Edit Report Schedule size | ≈990 px wide, fields ≈540 px | ≈850 px wide, fields ≈290 px | ⚠️ |
| 14 | UI | Scheduled Reports Lookup: Search, "No matches found", Identifier/Mnemonic/Name, Active/Inactive/Both, Prior/Next dim, Cancel | present (00:11:13) | present; extra OK | ➕ OK button |
| 15 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 16 | Typography | Title 17 px bold name/facility | §1a | 17 px 700/400 | ✅ |
| 17 | Typography | Prompt labels 16 px regular dark | ≈16–18 px #2f3943 | 16 px 400 #2e3540 | ✅ |
| 18 | Typography | Cancel / OK 16 px #1f3c42 | ≈15–18 px | 16 px | ✅ |
| 19 | Typography | Dialog titles 17 px bold light | ≈18–22 px | bold light on dark | ✅ |
| 20 | Text | "*From Date", "*From Time", "*Thru Date", "*Thru Time", "Time", "Hour", "Min", "Now", "Print Destination", "Printer", "Description", "Copies", "Document Manager Preview", "Edit Report Schedule", "General Info", "Run Date/Time", "Action", "Scheduled Reports Lookup", "No matches found" | as spec | present | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 22 | Responsive | 1280 | — | ok | ✅ |
| 23 | Responsive | 1024 | — | ok | ✅ |
| 24 | Responsive | 768 | — | ok | ✅ |
| 25 | Responsive | 390 | — | ok, More/Help hidden | ✅ |
| 26 | Function | Time lookup opens picker; hour + minute fill Time; OK writes "0600"-style value into From Time | picker, values "0700" | works (wrote 0600) | ✅ |
| 27 | Function | Typed dates/times stay in fields | 01/05/26, 0700, 02/07/26, 1000 | stay | ✅ |
| 28 | Function | OK with all fields → Print Destination | opens | opens | ✅ |
| 29 | Function | Schedule → Edit Report Schedule; Mnemonic ▼ → Scheduled Reports Lookup | opens | opens | ✅ |
| 30 | Function | Esc on Scheduled Reports Lookup closes only the lookup | returns to Edit Report Schedule (00:11:15) | Esc also leaves the Schedule view (back to Print Destination body) | ⚠️ |
| 31 | Function | Print Destination Cancel closes | — | closes | ✅ |
| 32 | Console | no errors | — | none | ✅ |
| 33 | Data | Print Destination OK (run report) / schedule Save | not confirmed | not exercised (would queue a report) | ⏭️ |
| 34 | Function | Return To / Close | not observed | not exercised | ⏭️ |

## Top mismatches
1. Print Destination "Print" and "Archive" items only change the Printer value; the video swaps the body for a printer list / archive panel — `frontend/components/common/PrintDestinationModal`.
2. Edit Report Schedule is narrower with short fields; Mnemonic not focused green; Run Date/Time and Action tabs dim — PrintDestinationModal schedule view.
3. Esc in Scheduled Reports Lookup also exits the Schedule view (event propagates to the parent dialog) — LookupModal / PrintDestinationModal key handling.
4. "*From Date" is not focused on load — report prompt on `frontend/app/test/transfer-to-permanent-storage-report/page.tsx`.
5. Lookup footer has an extra OK button — `frontend/components/common/LookupModal`.

## Not verified
- Running the report / saving a schedule (would create data); Return To / Close; pixel-exact geometry; `resize_window` not used (shared window, iframe used).
