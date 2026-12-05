# Video QA: APG MDC Dictionary (`/test/dictionaries/apg-mdc`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/apg-mdc-dictionary (6 screenshots, 2 states)
- Clone: http://localhost:3000/test/dictionaries/apg-mdc (View) and `/test/dictionaries/apg-mdc/report` (Report) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths measured in a borderless same-origin iframe
- Result: ✅ 24 Match · ❌ 2 Mismatch · ⚠️ 6 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "APG MDC Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" (bold name, bold SEFHIM) | yes | yes | ✅ |
| 2 | UI | Empty green record band under the title bar | yes | yes | ✅ |
| 3 | UI | Version panel with green dropdown + ▼ | x≈373–928 CSS at 1920 | x 358–912 at 1920 | ✅ |
| 4 | UI | APG MDC panel with short grey input, 10 px gap | yes | yes | ✅ |
| 5 | UI | Attribute grid Mnemonic / Active / Name / Source, blue labels, grey values | label col ≈ 398–573, values to ≈1422 (video px) | same rows/colours; proportions match | ✅ |
| 6 | UI | Right panel View (highlight strip) / Report | View highlighted | View highlighted | ✅ |
| 7 | UI | Bottom bar: Change Version (left), History (centre) | both greyed/disabled in empty View mode | History greyed; **Change Version enabled** | ⚠️ |
| 8 | UI | Report mode: "* Version" required dropdown | green dropdown with ▼, focused | plain grey text box, no ▼, not focused | ❌ |
| 9 | UI | Report mode: Include (All/Selected/Range) + Active (Yes/No/All) side by side, All + Yes checked | yes | yes | ✅ |
| 10 | UI | Report mode: APG MDC list box | narrow (~100 px) 5-row list with ▲/▼ scrollbar inside a wider panel | 290 px-wide 5-row list, no scrollbar | ⚠️ |
| 11 | UI | Report mode: From / Thru Mnemonic inputs | under list, right-aligned inputs | present | ✅ |
| 12 | UI | Report mode: Format (Summary / Detail) group | not shown | shown | ➕ |
| 13 | UI | Report mode: OK at bottom-bar right, Report highlighted in panel | yes | yes | ✅ |
| 14 | UI | Report mode: Change Version | greyed | enabled | ⚠️ |
| 15 | UI | APG Version Lookup modal: dark title bar + red ×, green Search, "No matches found", right column Identifier / Mnemonic (highlighted) / Name, Prior/Next dimmed, Cancel | yes | all present | ✅ |
| 16 | UI | Lookup modal footer | Cancel only | Cancel + disabled OK | ⚠️ |
| 17 | UI | Lookup modal position/size | top ≈ workspace top (below title bar), ≈55% of work width | top overlaps title bar (y 36), ≈65% of width | ⚠️ |
| 18 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 19 | Typography | Title 17/700 | 17/700 | 17px/700/22px; "APG MDC Dictionary" 192 vs ≈186 (+3%) | ✅ |
| 20 | Typography | Field labels 16/400 | 16 | 16px/400/20px | ✅ |
| 21 | Typography | "From Mnemonic" width | 116 × 1.052 ≈ 122 | 128 (+5%) | ⚠️ |
| 22 | Typography | Radio labels / legends 16/400 | 16 | 16px/19px/400 | ✅ |
| 23 | Responsive | 1920 (View, Report) | — | no h-scroll | ✅ |
| 24 | Responsive | 1440 | — | no h-scroll | ✅ |
| 25 | Responsive | 1280 | — | no h-scroll | ✅ |
| 26 | Responsive | 1024 | — | no h-scroll | ✅ |
| 27 | Responsive | 768 | — | no h-scroll | ✅ |
| 28 | Responsive | 390 | — | no h-scroll | ✅ |
| 29 | Function | Version dropdown opens APG Version Lookup | modal appeared (trigger likely the dropdown) | ▼ opens lookup; typing "Q" → "No matches found" | ✅ |
| 30 | Function | Lookup closes | Cancel closed it | Esc closes | ✅ |
| 31 | Function | Report action switches to report criteria | Report highlighted, criteria form | navigates to `/report`, Report highlighted | ✅ |
| 32 | Function | Close → main menu | page changed to main menu | Close → `/test` | ✅ |
| 33 | Function | Report-mode Version dropdown opens lookup | modal appeared from report form | no ▼ control on the report Version field | ❌ |
| 34 | A11y | Lookup restores focus on close | — | focus goes to `<body>` after Esc (not back to the ▼ trigger) | ⚠️ |
| 35 | Console | Errors | — | none | ✅ |
| 36 | Data | Writes | none on this page (OK would run a report) | not exercised | ⏭️ |
| 37 | Text | All spec strings present | — | all present | ✅ |
| 38 | Function | Selecting an APG MDC record | not observed | not exercised | ⏭️ |

## Top mismatches
1. Report-mode "* Version" is a plain grey box; video shows the green required dropdown with ▼ that opens APG Version Lookup — `frontend/components/Dictionary/` report criteria form (version field).
2. Format (Summary / Detail) group shown on the APG MDC report form but absent in the video — dictionary report definition in `frontend/lib/dictionaries` (apg-mdc report options).
3. Change Version enabled in empty View and Report modes; video shows it greyed — `frontend/components/Dictionary/` bottom bar.
4. APG MDC list box too wide and lacks its scrollbar — report form list styling in `frontend/components/Dictionary/`.
5. Lookup modal: overlaps the title bar, extra disabled OK button; focus not restored on Esc — `frontend/components/common/LookupModal`.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- Running the report (OK) — would create a report run; not exercised.
