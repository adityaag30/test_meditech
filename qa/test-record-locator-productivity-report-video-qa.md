# Video QA: Record Locator Productivity Report (`/test/record-locator-productivity-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/record-locator-productivity-report (1 screenshot, states modal-supervisor, drawer-hca, drawer-gcn-transition-ma, drawer-3/4, modal-print-destination; browser/bookmark-noise states ignored)
- Clone: http://localhost:3000/test/record-locator-productivity-report · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 22 Match · ❌ 2 Mismatch · ⚠️ 6 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Record Locator Productivity Report (EF2 TEST - TEST) HIM Dept: SEFHIM" + More/Help/User/Close tiles | present | present | ✅ |
| 2 | UI | Form column position | centred in the main area (≈ x 662–1240 of 1920, centre ≈ main centre) | left of centre: 300–883 in a 0–1362 main area (centre 591 vs 681) | ❌ |
| 3 | UI | Supervisor list: caption, 5 rows, "+ ×" icons, vertical scrollbar | scrollbar with ▲▼ at right | 5 rows + icons; no scrollbar | ⚠️ |
| 4 | UI | User list: caption, 5 rows, scrollbar | scrollbar at right | 5 rows; no scrollbar; "+ ×" icons shown under User (none in video) | ⚠️ |
| 5 | UI | Date box: *From Date / *Thru Date, inputs start ≈105 px after the label | inputs at x≈775 (just right of labels), ≈270 px wide | inputs pushed to the right edge (start ≈300 px after label) | ⚠️ |
| 6 | UI | Dates empty on entry | empty (00:03:53, 00:04:03) | prefilled 12/08/25 and 12/06/26 | ❌ |
| 7 | UI | Right green strip, footer Cancel / OK | present | present | ✅ |
| 8 | UI | First Supervisor row active (green + arrow) on load | active on entry | active only after clicking it | ⚠️ |
| 9 | UI | Supervisor Lookup modal: dark title + red ×, green band, Search, grid (checkbox, info icon, Name, Mnemonic), right column All/Provider/Identifier/Mnemonic/Name/Phone/Selected Items/Unselect All, footer Prior/Next/Filter/Remove Filter + Cancel/OK | as described, title "Supervisor Lookup", ≈20 rows then Other First Name / Other Last Name / Phone / Is User a Provider block | same parts, but title "Person Lookup"; the grid runs the full height and pushes the Other First Name block below the fold; Search field is focused green (white in video); Next disabled (enabled in video) | ⚠️ |
| 10 | UI | Lookup data | Aasaithambi,Suriya NAL2993; Abas,Jansy Christian; Abbas,Ashik; Acevedo,Debbie; Adams,Lindsey … | Abara,Tomasz OPT2985; Abbas,Leilani … — none of the recorded names; also lists "Background Daemon BGD" | ⚠️ |
| 11 | UI | Date picker: "Date" title + red ×, month header, Sun–Sat, day grid, << < Today > >>, *Date field, Cancel / OK | opens on today's month (August 2026), empty green *Date, future days greyed, OK disabled | same layout; opens on the prefilled date's month with that date filled, OK enabled | ⚠️ (follows from #6) |
| 12 | UI | Print Destination dialog: Printer Preview / Description Document Manager Preview / Copies 1; right column Preview/Print/Download/Mail/Archive, Preferences/Refresh greyed; Cancel/OK | as described | same content and states; dialog a little wider (≈22–78% vs 30–74%) | ✅ |
| 13 | Typography | Verdana loaded; no off-family controls | Verdana | 22/22 nodes Verdana; fonts.check true; 0 off-family controls | ✅ |
| 14 | Typography | Title 17 px, product name and SEFHIM bold | bold | 17px 700 / 400 | ✅ |
| 15 | Typography | Tile labels 13 px bold | 13/700 | 13px 700 | ✅ |
| 16 | Typography | Captions / rows / date labels ≈16 px regular | 16 | 16px 400 (lh 19–21) | ✅ |
| 17 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 18 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 19 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 20 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 21 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 22 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 23 | Text | All spec strings present; page title | — | all present; "Record Locator Productivity Report - MEDITECH" | ✅ |
| 24 | Function | Click Supervisor row → row turns green with arrow | green + arrow | green + arrow | ✅ |
| 25 | Function | Row arrow → Supervisor Lookup | opens | opens | ✅ |
| 26 | Function | Tick rows + OK → names fill the Supervisor list | list filled | ticked 2 rows → both listed | ✅ |
| 27 | Function | From Date arrow → Date picker; Cancel closes | opens | opens / Cancel closes | ✅ |
| 28 | Function | OK → Print Destination | dialog seen at 00:04:17 | opens; Cancel closes it | ✅ |
| 29 | Function | Cancel → Record Locator Desktop | record-locator-desktop at 00:04:19.788 | `/test/record-locator-desktop?mode=reports` | ✅ |
| 30 | A11y / Console | Controls named; no console errors | — | 0 unnamed controls; no errors | ✅ |
| 31 | Data | Print Destination OK (report output) | not observed | not exercised | ⏭️ |

## Top mismatches
1. Form column is left of centre (centre at 591 px in a 1362 px main area); the recording centres it.
2. From/Thru dates come prefilled (12/08/25, 12/06/26); the recording shows them empty and the picker opens on today's month with an empty *Date and OK disabled.
3. The lookup is titled "Person Lookup" instead of "Supervisor Lookup". Its grid is unbounded, so the Other First Name block drops below the fold. Next is disabled, and the seeded people do not include the recorded supervisors (Aasaithambi,Suriya; Abas,Jansy Christian …). A "Background Daemon" record also appears.
4. The Supervisor and User lists have no scrollbars, and the date inputs sit far right of their labels.

## Not verified
- Exact geometry in a real 1920 window. Report output after Print Destination OK was not exercised.
