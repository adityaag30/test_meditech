# Video QA: ABS Conversion Desktop (`/test/abs-conversion-desktop`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-conversion-desktop (8 screenshots, 4 states)
- Clone: http://localhost:3000/test/abs-conversion-desktop · 2026-12-05 · Viewport 1512×805 live tab (shared window, not resized); 1920×990 + responsive widths measured in an off-screen same-origin iframe
- Result: ✅ 22 Match · ❌ 4 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 4 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: E tile + Return To, title, More/Help/User(HB)/Close | present | present, same order | ✅ |
| 2 | UI | Green band under title bar, no text | present | present | ✅ |
| 3 | UI | Right action rail items and grouping (Home; Summary/Load File; Errors/Validation/View Abstract; Initialize; Parameters/Specification; Single Mode) | present | present, same groups | ✅ |
| 4 | UI | Rail item enabled/disabled per view (Home view: Parameters, Specification, Single Mode readable) | Parameters/Specification/Single Mode enabled in Home view | Parameters, Specification, Single Mode always disabled (#9bb48e, `disabled`) | ❌ |
| 5 | UI | "Specification" rail label on one line | one line, rail ≈137 CSS px | rail 119 px; wraps mid-word "Specificatio / n" | ❌ |
| 6 | UI | Home grid columns Description / Volume / Start Time / End Time / Accounts Read / Records Read | full headers visible | headers ellipsised ("Volu…", "Start Ti…", "Accounts R…", "Records Re…") | ⚠️ |
| 7 | UI | Home grid first row green highlight | first row green #6fb867-ish | no highlighted row | ❌ |
| 8 | UI | Home grid data | empty grid in recording | seeded conversion runs (DB-driven) | ✅ |
| 9 | UI | Refresh button bottom-left | present | present | ✅ |
| 10 | UI | Summary view: Volume field, green value bar with dropdown arrow; dimmed Edit | present | present | ✅ |
| 11 | UI | Errors view: Select From, * Restrict To Volume, * Type, * Record 3-column grid, Limit Errors/Num Errors | present | present, same order and options | ✅ |
| 12 | UI | Radio circles | dark ring, black dot; Type "All" row green highlight | browser-default blue radios (accent colour); no green highlight on selected row | ⚠️ |
| 13 | UI | Record grid cell borders | thin grid lines between cells | no cell borders | ⚠️ |
| 14 | UI | Bottom bar Errors view: List (dim) / Criteria / Compile / Print List (dim) | present | present, same states | ✅ |
| 15 | UI | Load File view form (Volume, Active, Description, File Path, File Name, …; Pre-Load panel; Multi Processing panel) | present | present, all labels | ✅ |
| 16 | UI | Error dialog (Error title, red icon, message, green footer OK) | dialog ≈395 CSS px wide, text fits | dialog 260 px wide, message clipped ("…on Worklist", "…WorklistSearchErro"); body scrollWidth 353 > 258 | ❌ |
| 17 | Typography | Family Verdana loaded | Verdana | Verdana (`document.fonts.check` true) | ✅ |
| 18 | Typography | Title 17 px/22, 700 product part | 17 / 700 | 17px / 700 / 22px, #d4d2d3 | ✅ |
| 19 | Typography | Title width "ABS Conversion Desktop (EF2 TEST - TEST)" | 397 video ×1.087 ≈ 431 | 400 (−7%) | ⚠️ |
| 20 | Typography | Header labels Return To/More/Help/User/Close 13 px 700 | 13 / 700 | 13px / 700 / 16px | ✅ |
| 21 | Typography | Rail items 16 px 400 | 15–16 px | 16px / 400 / 20px | ✅ |
| 22 | Typography | Grid header / body 16 px | ≈16 px | 16px / 400, #1d3157 on #7096c8 | ✅ |
| 23 | Typography | Bar buttons (Refresh, Criteria, Compile) 16 px | 16 px | 16px / 400 #1f3c42 | ✅ |
| 24 | Responsive | 1920 | recorded layout | no h-scroll, panel 119 px | ✅ |
| 25 | Responsive | 1440 | — | no h-scroll | ✅ |
| 26 | Responsive | 1280 | — | no h-scroll | ✅ |
| 27 | Responsive | 1024 | panel 104 | no h-scroll, panel 103 px | ✅ |
| 28 | Responsive | 768 | panel → ☰ menu | panel hidden, "ABS Conversion Desktop views" menu button (aria-haspopup=menu) | ✅ |
| 29 | Responsive | 390 | one column, table scrolls in its own container | page scrollWidth 390; table scrolls in container; title wraps | ✅ |
| 30 | Function | Home / Summary / Load File / Errors rail items switch view | observed | each switches view, aria state on current item | ✅ |
| 31 | Function | Volume field opens ABS Conversion Volume Lookup | observed | lookup opens with seeded volumes; Esc closes | ✅ |
| 32 | Function | Compile with empty Restrict To Volume → Error dialog | "A field needs to be filled in." | Error dialog shows (lists 2 fields since Record also empty); OK focused; Esc closes | ✅ |
| 33 | Function | Leaving dirty Load File → Choice "Save changes?" Yes/No | observed | not exercised (would need edits to the form) | ⏭️ |
| 34 | Function | Date picker over Accounts search | observed | not located (Accounts view entry unknown in spec) | ⏭️ |
| 35 | Function | Initialize → /test/abs-conversion-initialize | page change observed | rendered as link | ✅ |
| 36 | A11y | Return To accessible name | "Return To" | "EReturn To" (tile letter included in name) | ⚠️ |
| 37 | A11y | Dialog role, focus on OK | — | role=dialog, labelled, focus on OK | ✅ |
| 38 | Console | errors during checks | — | none | ✅ |
| 39 | Data | Save in Load File persists | — | not exercised (shared data) | ⏭️ |
| 40 | Text | Spec strings (rail labels, Errors view labels, Load File labels) | as spec | all present; "egistration" OCR quirk rendered correctly as "Registration" | ✅ |
| 41 | Function | Validation / View Abstract / Parameters / Specification / Single Mode | no behaviour observed | — | ⏭️ |

## Top mismatches
1. Error dialog too narrow, message clipped — `frontend/components/common/ErrorDialog/ErrorDialog.module.css` (width / min-width) or `components/common/Modal`.
2. Rail enabled/disabled states: Parameters, Specification, Single Mode permanently disabled — `frontend/components/AbsConversion/ConversionDesktop.tsx`.
3. Rail too narrow for this desktop ("Specificatio/n" wraps) — pass a wider `panelWidth` (~137 px) in `ConversionDesktop.tsx` / `frontend/components/AppScreen`.
4. Home grid has no green current-row highlight and column headers are ellipsised — `frontend/components/AbsConversion/HomeView.tsx`, `AbsConversion.module.css`.
5. Native blue radio styling and missing Record grid lines in Errors view — `frontend/components/AbsConversion/ErrorsView.tsx`, `AbsConversion.module.css`.
6. Title ~7% narrower than recording (shared title-bar scale) — `frontend/components/TitleBar`.

## Not verified
- Live viewport is 1512 px (Chrome window shared with other agents, not resized); 1920 and responsive rows measured in an off-screen iframe at each width.
- Choice dialog, Date picker, Load File save (write) not exercised to keep shared data unchanged.
