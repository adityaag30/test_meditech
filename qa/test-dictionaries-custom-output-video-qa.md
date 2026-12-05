# Video QA: Custom Output Dictionary (`/test/dictionaries/custom-output`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/custom-output (2 screenshots, 2 states: `modal-custom-output-lookup`; `drawer-custom-output` = fade-out while leaving, N/A)
- Clone: http://localhost:3000/test/dictionaries/custom-output · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Result: ✅ 21 Match · ❌ 0 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Layout | green title band, centre form column (x≈584–1207, ~32%), right green panel with View / Report, green footer with two faint buttons | same; form x≈549–1251 | ✅ |
| 2 | UI | Selector | "Custom Output" label in bordered light box, green field ≈240 px with arrow | same, green focused field with arrow | ✅ |
| 3 | UI | Fields grid | blue labels Mnemonic / Active / Name / Program Type, empty values | same | ✅ |
| 4 | UI | Custom Report row + bordered spec text block | yes | yes | ✅ |
| 5 | UI | Side panel | View on light bar, Report below | same | ✅ |
| 6 | UI | Footer | two faint (disabled) buttons centre-left and right | History (disabled) centre-left; right button not rendered while no entry is selected | ⚠️ |
| 7 | Typography | Family | Verdana | Verdana | ✅ |
| 8 | Typography | Title | "Custom Output Dictionary" bold + "(EF2 TEST - TEST)" | 17 px 700 + 400 | ✅ |
| 9 | Typography | Selector / field labels | ≈16–17 px regular, dark blue labels | 16 px 400; labels rgb(29,49,87) | ✅ |
| 10 | Typography | Spec heading | bold, centred | 16 px 700, centred | ✅ |
| 11 | Typography | Spec body | regular, line pitch ≈ 17 px | 16 px 400, line-height 18 px | ✅ |
| 12 | Typography | Indented list | indented ≈25 px | indented 26 px (556 → 582) | ✅ |
| 13 | Text | Heading | "Report Designer Specifications for Selection File Reports" | identical | ✅ |
| 14 | Text | Paragraph | "In the Process Reports routine in the Report Designer Application, enter the following" / "on the Fields page:" | identical, same wrap point | ✅ |
| 15 | Text | List | Field values: / Sort1–Sort4 in MisSelFile.SelObjects / Records field: / MisSelFile.SelObject - Detail Field must be set to Yes. | identical | ✅ |
| 16 | Text | Closing paragraph | "Using the MisSelFile.SelObject allows sort orders to be passed from the compilation" / "to the Report Designer report." | identical, same wrap | ✅ |
| 17 | Function | Selector arrow → Custom Output Lookup | dark title bar, red X, green Search bar, "No matches found", Identifier / **Mnemonic** / Name, **Active** / Inactive / Both, faint Prior / Next, Cancel | identical; Mnemonic and Active highlighted | ✅ |
| 18 | UI | Lookup footer buttons | Prior / Next (disabled), Cancel | Prior / Next (disabled), Cancel, plus a disabled **OK** | ➕ |
| 19 | Function | Lookup closes (Cancel / Esc) | closes | Esc closes the dialog | ✅ |
| 20 | A11y | Focus return after the lookup closes | — | focus lands on `<body>`, not back on the selector field | ⚠️ |
| 21 | Function | Report | → report criteria | link /test/dictionaries/custom-output/report | ✅ |
| 22 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 23 | A11y | Selector labelled, dialog titled | — | `<label>` "Custom Output", dialog "Custom Output Lookup" | ✅ |
| 24 | Console | Errors | — | none | ✅ |
| 25 | Data | Writes | none observed | not applicable | ⏭️ |

## Top mismatches
1. Focus is not returned to the selector field after the lookup closes with Esc (shared `frontend/components/common/LookupModal`).
2. Lookup shows an extra disabled OK button next to Cancel (video shows only Cancel when there are no matches). Same component.
3. Footer right-hand button is not rendered in the empty state (video shows a faint disabled button there). Dictionary screen footer (`frontend/app/test/dictionaries/[dictionary]/page.tsx` → dictionary screen component).

## Not verified
- Navigation to Field Map Type (page change, trigger not confirmed in the video).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
