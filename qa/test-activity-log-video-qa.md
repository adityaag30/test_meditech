# Video QA: Activity Log (`/test/activity-log`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/facility-cocknamb (4 screenshots; states `drawer-hca` / `drawer-gcn-transition-ma` are the real Date calendar here, used as reference)
- Clone: http://localhost:3000/test/activity-log · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 27 Match · ❌ 2 Mismatch · ⚠️ 9 Partial · 🚫 1 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

Video px → CSS px: s9 frame, app spans video x≈15→1838, CSS ≈ (video x − 15) × 1.053 (estimate).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, "Activity Log (… EF2 TESTN - Test)  Facility: …" with bold title/facility, More / Help / User / Close | HCA / COCKNAMB | MCH / MCCHAMB (deliberate rename, BUILD_PLAN §identity) | ✅ |
| 2 | UI | Centred work area with dark-green top band, pale body, green bottom bar, green right rail | ≈363→1438 + rail to ≈1585 | 335→1413 + rail to 1562 (same width, ≈25 px left) | ✅ |
| 3 | UI | Stack of three small panels (Activity by / dates / Restrict to), ≈295 px wide | ≈760→1055 | 724→1026 | ✅ |
| 4 | UI | Activity by list: SCAN STATUS (green) / SCANNER / USER below the field | yes | yes | ✅ |
| 5 | UI | Restrict to: 4 rows + scrollbar with arrows | white rows on load | grey disabled rows until Activity by = SCANNER / USER (stay disabled for SCAN STATUS) | ⚠️ |
| 6 | UI | Bottom bar Cancel / OK; OK faded until the prompt is filled | OK faded | OK fully enabled | ⚠️ |
| 7 | UI | Date calendar: ≈400 px dialog, boxed day cells ≈46×32 (empty cells boxed too), separate icon nav buttons ⏮ ◀ Today ▶ ⏭, blue "Date" chip, Cancel / Ok | as described | 608 px dialog, flat 47×18 day cells, text nav "<< < Today > >>", "*Date" grey label, OK disabled until a date | ❌ |
| 8 | UI | Scan Station Lookup: Search, "No matches found", Active (selected) / Inactive / Both, Prior / Next disabled, Cancel | yes | yes | ✅ |
| 9 | UI | Scan Station Lookup rail / footer extras | Active / Inactive / Both only; Cancel only | + Identifier / Mnemonic / Name, Selected Items / Unselect All, + OK | ➕ |
| 10 | UI | Lookup placement / size | left-aligned with work area (≈382 px), ≈1036 px wide | centred at 470, 980 px wide | ⚠️ |
| 11 | UI | Lookup Search field sits in a framed box | framed | bare label + input | ⚠️ |
| 12 | UI | Print Destination: Printer / Description / Copies blue-label table (Preview / Document Manager Preview / 1), destination rail Preview (selected) / Print / Download / Mail / Archive, Preferences / Refresh | yes | yes | ✅ |
| 13 | UI | Print Destination rail rows "Fax" (faded) and "Schedule" | present | missing (report def has no `schedule`) | 🚫 |
| 14 | UI | Print Destination size / value column | same frame as the lookup (≈1036 px), value cells ≈345 px | 856×627 centred, value cells ≈190 px | ⚠️ |
| 15 | Text | Print table labels end with a colon | "Printer:", "Description:", "Copies:" | "Printer", "Description", "Copies" | ❌ |
| 16 | UI | Preferences / Refresh look enabled | enabled | disabled (faded) | ⚠️ |
| 17 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 18 | Typography | Title 17/700 "Activity Log" | ≈112 px | 113 px | ✅ |
| 19 | Typography | "Activity by" 16/400 | ≈80 px | 85 px (+6%) | ⚠️ |
| 20 | Typography | "Restrict to" 16/400 | ≈78 px | 82 px (+5%) | ⚠️ |
| 21 | Typography | Option list / lookup / print table text 16 px | ≈16 px | 16 px | ✅ |
| 22 | Responsive | 1920 | no h-scroll | no overflow | ✅ |
| 23 | Responsive | 1440 | — | no overflow | ✅ |
| 24 | Responsive | 1280 | — | no overflow | ✅ |
| 25 | Responsive | 1024 | — | no overflow | ✅ |
| 26 | Responsive | 768 | fits | no overflow, More / Help kept | ✅ |
| 27 | Responsive | 390 | one column | no overflow; Return To label visually hidden | ✅ |
| 28 | Function | Activity by opens the list; click picks a value | 00:05:51 | yes | ✅ |
| 29 | Function | From Date ▾ opens the Date calendar on the current / typed month; Esc and Cancel close it | 00:05:54 | yes (opens August 2026 after typing 08/01/26) | ✅ |
| 30 | Function | Typed dates accepted (08/01/26) | — | yes | ✅ |
| 31 | Function | Restrict to lookup with SCANNER → Scan Station Lookup "No matches found" | 00:06:06 | yes | ✅ |
| 32 | Function | Lookup Cancel closes it, focus back on the row | gone by 00:06:21 | yes | ✅ |
| 33 | Function | OK → Print Destination, default Preview, Copies 1 | 00:06:21 | yes | ✅ |
| 34 | Function | Print Destination Cancel closes it and stays on the prompt | cursor on Cancel | yes | ✅ |
| 35 | A11y | Activity by dropdown labelled (`aria-labelledby`), lookup buttons named "Look up …", calendar days named "December 17, 2026", nav "Previous year" … | — | yes | ✅ |
| 36 | A11y | Focus after Esc on the calendar returns to the date field | — | goes to `<body>` | ⚠️ |
| 37 | Console | Errors | — | none on this route | ✅ |
| 38 | UI | Calendar dims the page behind it | yes | yes | ✅ |
| 39 | UI | Field focus turns green with ▾ | yes | yes | ✅ |
| 40 | UI | Bottom-bar icon row (? link lock mail warning) right of OK | yes | yes | ✅ |
| 41 | Function | Print Destination OK (runs the report) | not shown | not exercised (creates a report run) | ⏭️ |
| 42 | Function | Return To / Close / header tiles | not observed | not exercised | ⏭️ |

## Top mismatches
1. Date calendar is a wide, flat grid (608 px, 18 px rows, text nav, "*Date") instead of the recording's compact ≈400 px dialog with boxed 32 px day cells, icon nav buttons and a blue "Date" chip — `frontend/components/common/DateModal/DateModal.tsx` (shared by every report prompt).
2. Print Destination lacks "Fax" (faded) and "Schedule", labels lack colons, and the dialog / value column are smaller than the recording — `frontend/components/ReportPrompt/reports.ts` (activity-log def has no `schedule`) and `frontend/components/common/PrintDestinationModal/PrintDestinationModal.tsx`.
3. Restrict to rows grey/disabled until Activity by is SCANNER / USER, and bottom-bar OK is not faded while the prompt is incomplete — `frontend/components/ReportPrompt/ReportPromptScreen.tsx` / `RestrictList.tsx`.
4. Scan Station Lookup adds Identifier / Mnemonic / Name, Selected Items and an OK button, and is centred instead of left-aligned — shared `LookupModal`.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- Report output (Print Destination OK) not run, to keep shared data unchanged.
- Scan Station Lookup with data rows (seed has none for this facility, matching the recording's "No matches found").
