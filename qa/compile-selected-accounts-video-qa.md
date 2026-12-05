# Video QA: Compile Selected Accounts (`/test/compile-selected-accounts`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/compile-selected-accounts (4 screenshots, 0 states)
- Clone: http://localhost:3000/test/compile-selected-accounts (empty) and `?file=1` (loaded via File Number "1" + Enter) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths measured in a borderless same-origin iframe
- Result: ✅ 26 Match · ❌ 3 Mismatch · ⚠️ 5 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Compile Selected Accounts (EF2 TEST - TEST)" + Return To / More / Help / User / Close | present | present | ✅ |
| 2 | UI | Green status band caption when loaded | "DataBase: ABS, File # 1, Title: File number 2" | same text, shown only when loaded | ✅ |
| 3 | UI | Tab strip Main / Group Fields / Reports centred | centred, x≈872–1083 | centred above form | ✅ |
| 4 | UI | Tab enabled state | Group Fields enabled (loaded and empty); Reports greyed | Group Fields **and** Reports greyed/disabled in both states | ❌ |
| 5 | UI | File Number panel (bordered box, input with ▼) | panel at work-area left (+≈16 px) | panel at x 81 at 1920 (≈65 px further right) | ⚠️ |
| 6 | UI | File Number input green while focused | green #6cb060 focused on load | green when focused; not auto-focused on load | ⚠️ |
| 7 | UI | Summary block: 3 label/value groups side by side | Title/Compile Status/Total/Accessible · User/Device · Compile Started/Completed | same three groups, same order | ✅ |
| 8 | UI | Summary values (loaded) | File number 2 / Compiled / 0 / 0 / LZU2040 / No Response / 08/01/26 08:35 / 08:36 | File number 2 / Compiled / 0 / 0 / HBR4417 / No Response / 08/01/26 18:05 / 18:06 (fictional seed user; times local-zone render) | ✅ |
| 9 | UI | Facility × Count list with scrollbar + Compile Type "Patient" | 5 rows, counts 0, scrollbar | 5 fictional facilities, counts 0, scrolls in own box; Compile Type Patient | ✅ |
| 10 | UI | Sort Field grid columns | (#) / Sort Field / Operator / From Value / Thru Value / Thru Exact / Type; row 1 "Account Number" / "Account" | same columns and row | ✅ |
| 11 | UI | "Thru Exact" header fits | full text | ellipsised "Thru E…" at 1512 and 1920 (Data Field grid also "Inde…" at 1512) | ❌ |
| 12 | UI | Grid widths | Sort grid ≈ to x 1525 CSS, Data grid ≈ 1585, Limit block ≈ 1124 (narrower than grids) | Sort & Data grids 81→1719, Limit block 81→1387 at 1920 | ⚠️ |
| 13 | UI | Limit block | Limit Type = Sampling of Accounts, Limit Within = All, Limit to X Accounts = 45 | same | ✅ |
| 14 | UI | Data Field grid row 1 highlighted green | "Acct Ref Facility" / "Exists" row green (#8db08f) | row not highlighted | 🚫 |
| 15 | UI | Grid scrollbars (Sort, Data Field) | visible ▲/▼ scrollbars | none (rows fit) | ⚠️ |
| 16 | UI | Bottom bar: List Status, Halt Background / Selection Files (left); New File / Recheck / Recompile (centre); Cancel (right) | present; List Status and Halt Background **enabled** | present; List Status and Halt Background **disabled/greyed** | ❌ |
| 17 | UI | Recheck greyed, Recompile + Cancel enabled only with a loaded file | yes | yes (empty: Recheck/Recompile/Cancel greyed; loaded: Recompile/Cancel enabled) | ✅ |
| 18 | UI | Right green rail, empty | yes | yes | ✅ |
| 19 | Typography | Family Verdana | Verdana (§1a) | Verdana, loaded | ✅ |
| 20 | Typography | Title 17 px bold segment | 17/700 | 17px/700/22px | ✅ |
| 21 | Typography | Form labels/values 15 px / 400, row pitch ≈18 | ≈17–18 px rows | 15px / lh 18px / 400 | ✅ |
| 22 | Typography | "Accessible Count" width | 123 video px × 1.092 ≈ 134 | 127 (−5%) | ⚠️ |
| 23 | Typography | "Compile Completed" width | ≈152 | 147 (−3%) | ✅ |
| 24 | Typography | "Sampling of Accounts" width | ≈167 | 163 (−2%) | ✅ |
| 25 | Typography | Tabs and bottom buttons 16 px / 400, no browser-default fonts | 16 | 16px Verdana | ✅ |
| 26 | Responsive | 1920 | recorded layout | no h-scroll | ✅ |
| 27 | Responsive | 1440 | — | no h-scroll | ✅ |
| 28 | Responsive | 1280 | — | no h-scroll | ✅ |
| 29 | Responsive | 1024 | — | no h-scroll | ✅ |
| 30 | Responsive | 768 | — | no h-scroll | ✅ |
| 31 | Responsive | 390 | — | no h-scroll | ✅ |
| 32 | Function | File Number entry loads the file | file 1 loaded | typing "1" + Enter loads file 1, URL `?file=1` | ✅ |
| 33 | Function | File Number ▼ lookup | dropdown arrow visible | opens "Selection File Lookup" dialog (File Number / Title / Compile Status / Count / Compile Completed); Esc closes, focus returns to the ▼ button | ✅ |
| 34 | Function | Close → Submission Management Desktop | page changed to submission-management-desktop after Close (unconfirmed) | Close href `/test/submission-management-desktop` | ✅ |
| 35 | Function | Group Fields / Reports tabs, List Status, Halt Background, New File, Recheck, Recompile | not observed | not exercised (Recompile/New File would write) | ⏭️ |
| 36 | Data | Writes (New File, Recompile) | not observed | not exercised (shared seed) | ⏭️ |
| 37 | A11y | Icon/lookup buttons named; dialog closes on Esc and restores focus | — | "Look up File Number" named; focus restored | ✅ |
| 38 | Console | Errors | — | none | ✅ |
| 39 | Text | All quoted spec strings present | — | all present (seed names fictional by policy) | ✅ |
| 40 | Text | Data Field header first cell marker | "•" marker in first header cell | empty first cell | ⏭️ (minor, camera-unclear) |

## Top mismatches
1. List Status and Halt Background / Selection Files are disabled in the clone; the video shows them enabled in both states — `frontend/components/CompileSelectedAccounts/` (bottom-bar items).
2. Group Fields tab is disabled; the video shows it enabled (only Reports greyed) — `frontend/components/CompileSelectedAccounts/` (tab definitions).
3. Data Field grid row 1 should be highlighted green (selected row) — same component, grid `selected` row.
4. "Thru Exact" header ellipsised at 1920 (and "Indexed" at 1512) — column widths in the Sort / Data Field grid definitions.
5. Left gutter ≈65 px too wide and grids / limit block widths differ (video: grids end ≈1525/1585, limit block ≈1124 CSS px) — page/grid width CSS in `frontend/components/CompileSelectedAccounts/`.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window; resizing would disturb parallel agents).
- New File / Recheck / Recompile / Halt Background / List Status behaviour and the Group Fields / Reports tab contents (not observed in this page's frames; writes avoided).
- The sibling page id `compile-selected-accounts-ef2` (selection-file builder, states) belongs to another QA line.
