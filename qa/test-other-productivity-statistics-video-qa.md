# Video QA: ABS Coder Capacity — Other Productivity Statistics (`/test/other-productivity-statistics`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/other-productivity-statistics (3 screenshots, 3 states: `modal-date` ×2; `drawer-microsoft-loop` = Date modal fading out, N/A)
- Clone: http://localhost:3000/test/other-productivity-statistics · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS Coder Capacity (EF2 TEST - TEST)", bold name | present | present | ✅ |
| 2 | UI | Green banner, centred two lines "Other Productivity Statistics" / "2025 - 2026" | present | present, bold | ✅ |
| 3 | UI | Date-range panel (x≈350–930, ≈30%): "* From Date" / "* Thru Date", 3 rows, first cell green with arrow, "+ ×" | present | present, same proportions | ✅ |
| 4 | UI | Capacity grid (x≈378–1453, ≈56%): blue "Capacity" strip, Date / Day / Current Capacity / Override Capacity, 7 rows | present | present (371–1472) | ✅ |
| 5 | UI | Right rail: Yearly / Detail / Coder Capacity (current, light) + faded items | rail ≈171 px wide; "Coder Capacity" on one line | rail 119 px; "Coder Capacity" and "Recalculate Capacity" wrap to two lines | ⚠️ |
| 6 | UI | Footer Cancel / Save at right | present | present | ✅ |
| 7 | UI | Date modal: "Date", month, Sun–Sat, day grid, << < Today > >>, *Date (green), Cancel/OK (OK greyed until a date is picked) | present | present; OK disabled before pick | ✅ |
| 8 | UI | Keypad / Calculator modal: Backspace, Clear, digits, Keypad/Calculator tabs, Cancel, OK (greyed while empty) | present | present; OK disabled while empty | ✅ |
| 9 | UI | Confirmation dialog: title, red ×, ? icon, "Changes will not be saved." / "Exit anyway?", Yes / No | present | present | ✅ |
| 10 | UI | Current Capacity column | blank | filled from the coder's weekly capacity (2/8/8/8) | ⚠️ |
| 11 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 12 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 13 | Typography | Banner 17 px bold | bold | 17/19/700 | ✅ |
| 14 | Typography | Grid headers 16 px | ≈17 | 16/20 | ✅ |
| 15 | Typography | Rail / footer 16 px | ≈16–19 | 16/20 | ✅ |
| 16 | Responsive | 1440 | — | no h-scroll | ✅ |
| 17 | Responsive | 1280 | — | no h-scroll | ✅ |
| 18 | Responsive | 1024 | — | no h-scroll | ✅ |
| 19 | Responsive | 768 | — | no h-scroll; rail → "Statistical Desktop views" menu button | ✅ |
| 20 | Responsive | 390 | — | no h-scroll, menu button | ✅ |
| 21 | Function | From Date cell → Date modal; pick day + OK fills date | observed | fills "12/19/26" | ✅ |
| 22 | Function | Thru Date → Date modal; range fills Capacity rows with weekdays | observed (08/19–08/23) | rows 12/19–12/23 with Saturday…Wednesday | ✅ |
| 23 | Function | Override Capacity cell → Keypad; digits + OK fill cell | "555,555,555" in row 1 | "55" in row 1 | ✅ |
| 24 | Function | Cancel with unsaved edits → Confirmation; No keeps the screen | observed | works, focus on Yes | ✅ |
| 25 | Function | Confirmation Yes → next page | page → `recalculate-capacity` (trigger unconfirmed) | navigates to `/test/abstracting-statistical-desktop` | ⚠️ |
| 26 | Text | Spec strings | — | present | ✅ |
| 27 | A11y | Cells named ("From Date …", "Override Capacity 12/19/26 …"); dialogs role; disabled rail items are buttons | — | correct | ✅ |
| 28 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ✅ (logged on other routes; not recounted) |
| 29 | Data | Save persists | not observed | not exercised (shared seed) | ⏭️ |
| 30 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Right rail is 119 px; the recording's rail on this screen is ≈171 px so "Coder Capacity" fits on one line: `frontend/components/CoderCapacityRoutines` (`panelWidth` prop on `AppScreen`).
2. Confirmation "Yes" returns to the Statistical Desktop; the recording next shows Recalculate Capacity (trigger unconfirmed — may be the rail item rather than Yes).
3. Current Capacity is filled where the recording shows blanks (data choice).

## Not verified
- Save round trip (shared seed), console errors.
- Window not resized; widths measured in a same-origin iframe.
