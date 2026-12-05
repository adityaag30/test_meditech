# Video QA: ABS Access Dictionary (`/test/dictionaries/access`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/coder-desktop-submission-desktop-statistical-desktop (2 screenshots, 0 states)
- Clone: http://localhost:3000/test/dictionaries/access (empty form) and http://localhost:3000/test/dictionaries/access/DIVEST.COD (seeded record, view + `?mode=edit`) · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 25 Match · ❌ 2 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ABS Access Dictionary (EF2 TEST - TEST)" + More/Help/User/Close | present | present | ✅ |
| 2 | UI | Green band: record caption left "DIVEST.COD - Divestiture Coding Access", "Last Edit" right | caption + "Last Edit: 07/14/26 13:53" | caption + "Last Edit: 07/14/26 23:23" (rendered in the viewer's local timezone; recording was EDT) | ⚠️ |
| 3 | UI | Tab strip centred: Main / Patient Class / Coder Desktop / Submission Desktop / Statistical Desktop | 5 boxed tabs, Main ≈140 px wide | 5 boxed tabs, text-width (Main ≈45 px) | ⚠️ |
| 4 | UI | Empty form: green empty Access lookup | green empty Access field | green Access field with dropdown arrow | ✅ |
| 5 | UI | View mode: two-column read-only table (blue labels, grey values) | wide 2-column table | 2-column table, blue label cells, grey values | ✅ |
| 6 | UI | Edit mode: framed groups — Access / Mnemonic-Active-Name / Allow Edits radios / Override DRG Source / Restricted Project / checklist | stacked framed groups, centred narrow column | same groups in same order | ✅ |
| 7 | UI | "Allow Edits to Converted Acct Reg Data" caption | full caption on one line | ellipsised "Allow Edits to Converted Acct Reg D…" | ❌ |
| 8 | UI | Allow Edits radios Yes / No, No selected | No selected | No selected | ✅ |
| 9 | UI | Restricted Project list header | grey header with scroll arrows (edit) / blue with green first row (view) | blue header, empty rows, + × controls; no green first row | ⚠️ |
| 10 | UI | Applications checklist: header ticked, Registration ticked | header ✓, Registration ✓ | header ✓, Registration ✓ | ✅ |
| 11 | UI | Name value highlighted (selected text) in edit mode | blue selection highlight | plain input value | ⚠️ |
| 12 | UI | Coder Desktop tab: Starting Frequency/Mode/Function, Starting Category/Primary Sort, Restrict to Facilities list | label/value table + list with green first row | label/value table + empty list (no green row) | ⚠️ |
| 13 | UI | Right panel View / Edit / Report; current mode highlighted | Edit on a lighter row | Edit on a lighter row in edit mode | ✅ |
| 14 | UI | Bottom bar: History centre, Cancel / Save right | present | History centre, Cancel + Save right (edit); Cancel only in view | ✅ |
| 15 | Typography | Verdana loaded and used on every text node and control | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 16 | Typography | Title | 17 px bold | 17px / 700 / 22px rgb(212,210,211) | ✅ |
| 17 | Typography | Tabs | ≈16 px regular | 16px / 400 / 20px | ✅ |
| 18 | Typography | Field labels / legend / checklist | ≈16 px regular | 16px / 400 / 19–20px rgb(31,42,56) | ✅ |
| 19 | Typography | List header "Restricted Project" | 16 px | 16px / 400 on blue | ✅ |
| 20 | Typography | Panel links, footer buttons | 16 px | 16px / 400 / 20px | ✅ |
| 21 | Text | All spec strings (Access, Mnemonic, Active, Name, Override DRG Source, Restricted Project, checklist items, Starting … fields) | per spec | present ("Authonzation" OCR typo correctly rendered "Authorization") | ✅ |
| 22 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll | ✅ |
| 26 | Responsive | 768 | — | no h-scroll; panel in menu | ✅ |
| 27 | Responsive | 390 | — | no h-scroll, but the "Include Collection Notes for Additional Applications" label runs past the right edge (clipped) | ❌ |
| 28 | Function | Patient Class tab opens the Patient Class page (restrictions note, Patient Class list, Facility buttons, body button grid) | page changed with pointer on the tab | tab switches to the Patient Class content | ✅ |
| 29 | Function | Coder Desktop tab shows the desktop fields | desktop tab at 00:14:11 | shows Starting … fields | ✅ |
| 30 | Function | Edit (right panel) switches to edit form with record | edit mode at 00:14:15 | `?mode=edit` with framed edit groups | ✅ |
| 31 | A11y | Tabs, panel links and fields named; radios/checkboxes labelled | — | named (find/read_page) | ✅ |
| 32 | Console | Errors | — | none | ✅ |
| 33 | Data | Save in edit mode | not observed | not exercised (shared seed) | ⏭️ |
| 34 | Function | History / Report / Cancel | none observed | not exercised | ⏭️ |
| 35 | Function | Return To / More / Help / User / Close | none observed | not clicked | ⏭️ |

## Top mismatches
1. "Allow Edits to Converted Acct Reg Data" legend is ellipsised; video shows the full caption. Likely the access screen definition / FieldGrid legend width (`frontend/lib/dictionaries/access.ts`, `frontend/components/common/FieldGrid`).
2. At 390 px the "Include Collection Notes for Additional Applications" checklist header overflows the viewport (clipped). Same components.
3. Tab buttons are text-width; video tabs are wide fixed boxes (Main ≈140 px). Shared dictionary `Tabs` styling.
4. Restricted Project / Restrict to Facilities lists have no green first (current) row as in the video.
5. Last Edit time shows 23:23 vs 13:53 in the video — correct local-time rendering on a non-EDT machine, flagged only for awareness.

## Not verified
- Pixel comparison at 1920×990 (window not resized). View-mode frame 00:13:59 and desktop frame 00:14:11 have no screenshot files; checked against spec text.
- Save round-trip not exercised to keep the seed as recorded.
