# Video QA: ABS Toolbox Parameters – 3M HDM/ProFee tab (`/test/abs-toolbox-parameters`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hca-florida-kendall-hospital (1 screenshot, 0 states)
- Clone: http://localhost:3000/test/abs-toolbox-parameters → Other Vendor tab → 3M HDM/ProFee sub-tab · 2026-12-05 · Viewport 1512×805 (shared Chrome window; 1920 and responsive widths measured in a borderless same-origin iframe)
- Result: ✅ 27 Match · ❌ 2 Mismatch · ⚠️ 5 Partial · 🚫 1 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ABS Toolbox Parameters (EF2 TEST - TEST)", Return To / More / Help / User / Close | present | present, same order | ✅ |
| 2 | UI | Route lands on the 3M HDM/ProFee view | page id shows the 3M HDM/ProFee tab directly | route opens on the top-level **Main** tab; 3M HDM/ProFee is reached via Other Vendor → 3M HDM/ProFee (2 clicks) | ⚠️ |
| 3 | UI | Tab strip | two tabs "Main" / "3M HDM/ProFee", centred above the form (x≈770–1025 of 1740 work area) | sub-tab strip left-aligned at x 160 under the facility list; top strip of 7 tabs above | ⚠️ |
| 4 | UI | Facility selector at top-left | single row "HCA Florida Mercy Hospital" with a drop-down arrow (scrolled) | 3-row "Facility" list grid (Bayview selected green) | ⚠️ |
| 5 | UI | 3M HDM Interface panel: blue caption bar + 7 label/value rows | caption bar, rows HDM Interface=Yes, HDM Charge Interface=No, …, Allow Edits…=Yes | same rows and values | ✅ |
| 6 | UI | Panel widths | HDM panel ≈ 38% of work area; Optional Inbound narrower (~33%); ProFee wider (~45%) | all three panels fixed 600 px (159→759) | ❌ |
| 7 | UI | Inbound Interface Check Override caption | caption inside the blue grid header row with a help (?) icon, columns: (caption) / "Action" | caption is a separate plain line above the grid; header columns "Check" / "Action"; no help icon | ❌ |
| 8 | UI | Override grid row 1 highlighted green | "Account has an open case in SUR" / "Ignore" on green | same, green rgb(112,193,101) | ✅ |
| 9 | UI | Grid scrollbars (override grid, Location grid) | visible vertical scrollbar with arrows | no scrollbar (rows fit) | ⚠️ |
| 10 | UI | 3M HDM Optional Inbound Data rows with help icons | 5 rows, each label preceded by a (?) icon | 5 rows, values match; no help icons | 🚫 |
| 11 | UI | 3M ProFee Interface rows | 6 empty-valued rows | 6 rows, empty values | ✅ |
| 12 | UI | Location / Default Sending Facility grid | header + empty rows | present | ✅ |
| 13 | UI | Right action panel: View (highlighted strip) + Report | View light strip, Report dim | View rgb(214,220,226) strip, Report rgb(155,180,142) | ✅ |
| 14 | UI | Bottom bar: History centred, Cancel right | yes | yes | ✅ |
| 15 | UI | "Last Edit" stamp right of the green strip | "Last Edit: 08/01/26 10:59" | "Last Edit: 12/05/26 20:17" (DB value) | ✅ |
| 16 | UI | Label cell / value cell colours | blue label cells, light grey value cells | rgb(112,150,200) labels, rgb(201,206,212) values | ✅ |
| 17 | Typography | Family Verdana, loaded | Verdana (BUILD_PLAN §1a) | Verdana; `document.fonts.check('16px Verdana')` true | ✅ |
| 18 | Typography | Title 17 px / 700 / lh 22 | 17/700 | 17px/700/22px, #d4d2d3 | ✅ |
| 19 | Typography | Return To 13 px bold | 13/700 | 13px/700/16px | ✅ |
| 20 | Typography | Tabs 16 px / 400 | 16–18 px OCR, regular | 16px/400/20px | ✅ |
| 21 | Typography | Section captions 16 px / 400 | regular, uniform scale per §1a | 16px/400/21px | ✅ |
| 22 | Typography | Field labels / values 16 px / 400, row pitch ≈19–20 | 16/20 | 16px/20px; row pitch 22 px (cell padding) | ⚠️ |
| 23 | Typography | Width "Allow Edits to Save to Final Accounts" | ≈277 video px × ~1.06 ≈ 294 CSS | 297 px (+1%) | ✅ |
| 24 | Typography | Action panel / bottom-bar buttons 16 px | 16/400 | 16px/400 (no browser-default fonts) | ✅ |
| 25 | Responsive | 1920 | recorded layout | no h-scroll, panel 120 | ✅ |
| 26 | Responsive | 1440 | — | no h-scroll, panel 120 | ✅ |
| 27 | Responsive | 1280 | — | no h-scroll, panel 120 | ✅ |
| 28 | Responsive | 1024 | panel 104 | no h-scroll, panel 104 | ✅ |
| 29 | Responsive | 768 | panel → menu button | no h-scroll, panel hidden | ✅ |
| 30 | Responsive | 390 | title wraps | no h-scroll, title wraps (34 px) | ✅ |
| 31 | Text | All quoted strings in spec | listed in spec | all present except the column header text (clone adds "Check") | ➕ |
| 32 | Function | Tab switch Main ↔ 3M HDM/ProFee | page later changed to the Main tab (trigger unconfirmed) | sub-tab buttons switch content; `aria-selected` in sync | ✅ |
| 33 | Function | History / Cancel / Report | none observed | History → /test/abs-parameters/history, Cancel → /test, Report disabled-looking | ⏭️ (no observed behaviour) |
| 34 | Data | Writes | view-only page | not exercised | ⏭️ |
| 35 | A11y | Tabs role=tab + aria-selected; headings; no unnamed controls | — | tabs OK, H1 + H3s, 0 unnamed controls, `<main>` present | ✅ |
| 36 | Console | Errors on load / during checks | — | none | ✅ |
| 37 | UI | Vertical page scrollbar at right of work area | visible | work area scrolls in `<main>` | ✅ |
| 38 | UI | Seed facility names | "HCA Florida …" (real org) | fictional "Marlowe Coast …" (repo seed policy) | ✅ |

## Top mismatches
1. Inbound Interface Check Override caption should be the first header cell of the grid (with ? icon), not a separate line + "Check" column — `frontend/components/Parameters/ToolboxScreen.tsx` (`OtherVendorHdm` → `ParamGrid title=`) / `ParamGrid.tsx`.
2. Panel widths are a fixed 600 px for all three panels; video has three different widths (~38/33/45% of the work area) — `ToolboxScreen.tsx` `width={600}` on each `Panel`.
3. Help (?) icons missing before the 3M HDM Optional Inbound Data labels — `ParamFields.tsx` (`Fields` has no help-icon option).
4. The 3M HDM/ProFee tab strip is left-aligned under the facility list; video centres it above the form — `ToolboxScreen.tsx` / `Parameters.module.css`.
5. Facility shown as a list grid instead of the single drop-down row seen in the video — `ParamLists.tsx` `FacilityList` (spec calls it a list; screenshot shows a select-style row, low confidence).

## Not verified
- Pixel comparison at 1920×990 in the visible window: the Chrome window is shared with parallel agents and is 1512 px wide; resizing would disturb them. 1920 geometry measured inside an iframe instead.
- Facility row clicks / Report / History behaviour: nothing observed in the video.
