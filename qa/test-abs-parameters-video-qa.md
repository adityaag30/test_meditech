# Video QA: ABS Parameters (`/test/abs-parameters`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-parameters (4 screenshots, 0 states)
- Clone: http://localhost:3000/test/abs-parameters · 2026-12-05 · Viewport 1920×990 (same-origin iframe at 1920 CSS px inside a 1512 px tab; window not resized because other agents share it)
- Result: ✅ 24 Match · ❌ 7 Mismatch · ⚠️ 7 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: E logo + Return To, title, More/Help/User(HB)/Close tiles | present | present, same order | ✅ |
| 2 | UI | Green band with "Last Edit" stamp at right | "Last Edit: 06/03/26 08:38" | "Last Edit: 12/05/26 20:17" (record was saved today, seed value no longer as recorded) | ⚠️ |
| 3 | UI | Tab strip: 7 tabs Main…Queries, centred | strip ≈ 705 video px ≈ 766 CSS px, each tab ≈ 100 px wide with padding, ≈ 22 px tall boxed | strip 626→1173 = 547 px, tabs sized to text (48–110 px) | ❌ |
| 4 | UI | Tab colours active/inactive | active #b8bdc1 / inactive #98a8b7 (camera) | active #e3e8ed / inactive #c3ccd6 | ⚠️ |
| 5 | UI | Main tab panel position | "Main Provider Options" panel centred (x≈655→1130 video, ≈50% centre) | panel starts at x=262, 794 px wide (left-aligned, wide) | ❌ |
| 6 | UI | Main tab field labels (Edit) | labels left-aligned beside inputs | labels right-aligned | ❌ |
| 7 | UI | "Suppress PRE Status…" in its own bordered panel | own panel | plain row, no panel border | ❌ |
| 8 | UI | Edit mode: Attending Provider field focused green with arrow | green focused dropdown | select rendered #e8ecef, not focused (focus on BODY) | ⚠️ |
| 9 | UI | Stat Reports: Age Ranges table + "+×", Age Range for Reports, Disposition grid with EXP/HOME/XFER/OTH radios (OTH selected), Default Sort / Standard LOS | all present | all present, NEONA row and Abduction row green | ✅ |
| 10 | UI | Stat Reports panel widths / x | age table ≈ 690 px, disposition grid ≈ 957 px, starting ≈ 26% from left | age table 340 px, grid 520 px, start x=260 (≈14%) | ❌ |
| 11 | UI | Disposition row "CANC/CHILD HOSP W PLAN READM" | full text | ellipsised "CANC/CHILD HOSP W PLAN READ…" (column too narrow) | ❌ |
| 12 | UI | General: Facility list, Capture Birthweight, ABS Sex/Age, Questionnaires, Last Discharge Date, Newborn Data panels | present | present in same order | ✅ |
| 13 | UI | General: Outpatient Questionnaire value | "Abstracting Outpatient" full | clipped "Abstracting Outpatie" | ⚠️ |
| 14 | UI | General: selected facility row | blue text-selection highlight on first row | green row background | ⚠️ |
| 15 | UI | General: "Echart Documents" grid below Newborn Data | not visible in recording | present | ➕ |
| 16 | UI | Right action rail View/Edit/Report, selected light row | present | present; selected row #d6dce2 | ✅ |
| 17 | UI | Bottom bar: History centred, Cancel/Save right; Default Disch/Dispositions left on Stat Reports | present | present (Default Disch disabled, dim text) | ✅ |
| 18 | Typography | Font family Verdana loaded | Verdana | `Verdana, "DejaVu Sans"…`, `document.fonts.check` true | ✅ |
| 19 | Typography | Title 17 px, product segment bold | bold "ABS Parameters" | 17 px / 22 lh, span 700, rest 400, #d4d2d3 | ✅ |
| 20 | Typography | Header tile labels 13 px bold | 13/700 | 13 px 700 #a7a5a6 | ✅ |
| 21 | Typography | Tabs 16 px | 16 px | 16 px / 20 lh #2c3e5a | ✅ |
| 22 | Typography | Field labels / body 16 px | 16 px | 16 px, #1d3157 | ✅ |
| 23 | Typography | Rail items 16 px | 16 px | 16 px / 20 lh | ✅ |
| 24 | Typography | Bottom buttons 16 px | 16 px | 16 px, #1f3c42 | ✅ |
| 25 | Typography | Last Edit stamp | ≈16 px dim green | 14 px #0c3e1c | ⚠️ |
| 26 | Typography | Inputs/selects not browser default | Verdana | Verdana 16 px | ✅ |
| 27 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 28 | Responsive | 1280 | — | no h-scroll | ✅ |
| 29 | Responsive | 1024 | — | no h-scroll, panel shown | ✅ |
| 30 | Responsive | 768 | — | no h-scroll, panel → menu button | ✅ |
| 31 | Responsive | 390 | — | no h-scroll, title wraps (2 lines), menu button | ✅ |
| 32 | Function | Tab Main → Stat Reports → General switches content | observed | switches, `aria-selected` in sync | ✅ |
| 33 | Function | Edit: fields become inputs, Save appears | observed | selects/inputs + Save appear | ✅ |
| 34 | Function | Cancel → main menu | page → main-menu-efs-test | navigates to `/test` | ✅ |
| 35 | Function | History button | none observed | link to `/test/abs-parameters/history` | ✅ |
| 36 | Text | Spec strings (tabs, panel headers, labels, disposition rows, Ascending / Arithmetic, Yes) | — | all present | ✅ |
| 37 | A11y | Tabs are `role=tab` with `aria-selected`; rail buttons `aria-pressed/current` | — | correct | ✅ |
| 38 | A11y | Accessible names | "Return To", "User" | "EReturn To", "HBUser" (logo/avatar text included in name) | ⚠️ |
| 39 | A11y | "Auto Calculate Main Provider" input labelled | label | input has no label / aria-label | ❌ |
| 40 | Data | Save persists | — | not exercised (shared seed; brief forbids writes) | ⏭️ |
| 41 | Console | No errors | — | none reported for the tab (iframe console capture limited) | ⏭️ |
| 42 | UI | Billing / Corr Queues / Coding / Queries content | never opened in this page's frames | not compared | ⏭️ |

## Top mismatches
1. Tab content is left-aligned and much narrower than the recording (Main panel should be centred and compact; Stat Reports tables ≈ 2× wider): `frontend/components/Parameters/MainTabs.tsx`, `frontend/components/Parameters/ParamFields.tsx`.
2. Tab strip tabs sized to text instead of the recorded ≈100 px boxed tabs (strip ≈ 766 px): `frontend/components/Parameters/MainTabs.tsx`.
3. Labels right-aligned in Edit mode; recording has them left-aligned: `ParamFields.tsx`.
4. "Suppress PRE Status Accounts from Name Lookup" not in its own bordered panel: `MainTabs.tsx`.
5. Disposition grid first column too narrow — "CANC/CHILD HOSP W PLAN READM" ellipsised; Outpatient Questionnaire value clipped.
6. Edit mode does not focus the first field (green focused dropdown in the recording).
7. A11y: accessible names "EReturn To" / "HBUser" include decorative text (`frontend/components/TitleBar`); "Auto Calculate Main Provider" input has no label.
8. Last Edit stamp is 14 px (body scale 16 px) and shows today's date — the record was saved during this session, so the seed is no longer as recorded.

## Not verified
- Window not resized (shared with parallel agents): every width measured in a same-origin iframe of that width; visual comparison at 1920 via the iframe scaled to 0.7875.
- Save round-trip not exercised (would change shared seed data).
- Billing/Corr Queues/Coding/Queries tabs: no frames for this page id (other page ids on the route cover them).
- Console errors inside the iframe are not reliably captured by the console reader.
