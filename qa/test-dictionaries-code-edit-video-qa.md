# Video QA: MIS ABS Code Edit Dictionary (`/test/dictionaries/code-edit`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/mis-abs-code-edit-dictionary (3 screenshots, 3 states)
- Clone: http://localhost:3000/test/dictionaries/code-edit (record `/CPT%20OUT%20OF%20SCOPE`, report `/report`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 30 Match · ❌ 2 Mismatch · ⚠️ 8 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

Video px → CSS px: s2 framing, CSS = (video x − 45) × 1.052 (BUILD_PLAN §1a).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar (Return To, title, More/Help/User/Close) | present | present | ✅ |
| 2 | UI | Green band: "CPT OUT OF SCOPE - HCPCS/CPT Out of Scope" left, "Last Edit" right | present | present | ✅ |
| 3 | UI | Code Edit selector box | 502→988 | 485→975 | ⚠️ (−17 px left) |
| 4 | UI | Record table: 6 rows, label column ≈109 px, right edge | 502→1326, label 109 | 485→1315, label 110 | ✅ |
| 5 | UI | Warning message box (header + body), below the table | 510→791 | 495→792 | ✅ |
| 6 | UI | Empty state: field green with arrow, table empty, History dimmed | yes | yes | ✅ |
| 7 | UI | Action panel View / Report, active item on light bar | yes | yes | ✅ |
| 8 | UI | Bottom bar: History centre + Cancel right (View); OK right (Report) | yes | yes | ✅ |
| 9 | UI | Report column position (Include / Active, list, Format) | x≈699→1131 | x 636→1071 | ❌ (≈63 px left) |
| 10 | UI | Report "Code Edit" list: 5 rows with scrollbar arrows, ≈357 px wide | yes | 5 rows, ≈288 px, no scrollbar arrows | ⚠️ |
| 11 | UI | "+ ×" row icons, From / Thru Mnemonic fields | yes | yes | ✅ |
| 12 | UI | Include / Active / Format radio groups with defaults All·Yes·Summary | yes | yes | ✅ |
| 13 | UI | Abstracting Code Edit Lookup: checkbox column, Mnemonic/Name, CPT EFF DATE → PROC AGE MIN, Identifier/Mnemonic/Name/Selected Items/Unselect All (greyed) | yes | yes (21 rows, same order) | ✅ |
| 14 | UI | Print Destination: Printer=Preview, Description=Document Manager Preview, Copies=1; Preview/Print/Download/Mail/Archive, Preferences/Refresh; Cancel/OK | yes | yes | ✅ |
| 15 | UI | Print Destination frame | 539→1397, ≈635 tall | 532→1388, 627 tall | ✅ |
| 16 | UI | Preferences / Refresh colour | normal | dimmed (disabled look) | ⚠️ |
| 17 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 18 | Typography | Title 17/700 "MIS ABS Code Edit Dictionary" | 276 px | 281 px (+1.8%) | ✅ |
| 19 | Typography | Record band text, bold | ≈403 px total | 16 px/700, 450 px incl. separator spacing | ⚠️ (+12%) |
| 20 | Typography | Field labels 16/400 ("Criteria Type") | 99 px | 102 px (+3%) | ✅ |
| 21 | Typography | Warning header "Code Edit Warning Message" weight | bold | 400 | ❌ |
| 22 | Typography | Warning body "Code is an out of scope procedure." | 268 px | 281 px (+4.8%) | ⚠️ |
| 23 | Typography | Report labels / radios 16 px, line-height 19–20 | 16 | 16 / 19–20 | ✅ |
| 24 | Typography | Dialog titles 17/700 | bold | 17/700 | ✅ |
| 25 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 26 | Responsive | 1440 | — | no h-scroll, panel shown | ✅ |
| 27 | Responsive | 1280 | — | no h-scroll | ✅ |
| 28 | Responsive | 1024 | — | no h-scroll (record + report) | ✅ |
| 29 | Responsive | 768 | panel → ☰ | panel hidden, "… modes" menu button, no h-scroll | ✅ |
| 30 | Responsive | 390 | one column | no h-scroll, Return To label visually hidden | ✅ |
| 31 | Function | Code Edit "CPT OUT OF SCOPE" + Enter loads the record (Mnemonic, Yes, HCPCS/CPT Out of Scope, Standard, HCPCS/CPT, Yes/No, warning text) | loaded | loaded, URL `/code-edit/CPT%20OUT%20OF%20SCOPE` | ✅ |
| 32 | Data | Last Edit stamp | 11/20/25 10:10 (EST) | 11/20/25 19:40 Asia/Calcutta = 09:10 EST (1 h early; APC's June stamp is right, so the seed seems to apply a fixed −4 h offset) | ⚠️ |
| 33 | Function | Report action → report criteria (Include/Active/list/Format, OK) | 00:10:36 | `/code-edit/report` | ✅ |
| 34 | Function | Selected → list lookup opens Abstracting Code Edit Lookup | 00:10:31 | opens | ✅ |
| 35 | Function | Tick CPT OUT OF SCOPE + OK → list holds it | 00:10:36 | list shows CPT OUT OF SCOPE | ✅ |
| 36 | Function | Bottom OK → Print Destination | 00:10:41 | opens | ✅ |
| 37 | Function | Esc closes Print Destination | closed by 00:10:45 | closes | ✅ |
| 38 | A11y | Focus after closing Print Destination returns to OK | — | lands in an input | ⚠️ |
| 39 | A11y | Lookup row checkboxes reflect ticks (`input.checked`) | — | none `checked` after ticking (custom control; selection still applied) | ⚠️ |
| 40 | Console | Errors | — | none | ✅ |
| 41 | Function | Print Destination OK (creates a report run) | not shown | not exercised (write) | ⏭️ |
| 42 | Function | History / Cancel / Close | not shown being clicked | not clicked | ⏭️ |
| 43 | Function | Next page in lookup, search typing | not shown | not exercised | ⏭️ |

## Top mismatches
1. Report criteria column sits ≈63 px left of the recording, and its Code Edit list is ≈70 px narrower without scrollbar arrows — `frontend/components/Dictionary/DictionaryReportScreen.tsx` / `Report.module.css`.
2. "Code Edit Warning Message" header should be bold — `frontend/components/Dictionary/RecordForm.tsx` / `FormBody.tsx` (warning box `th`).
3. Last Edit time 1 h early in winter (fixed −4 h offset in the seed instead of America/New_York) — dictionary seed in `backend/app/seed*`.
4. View form block ≈17 px left of the recording — `Dictionary.module.css` (`.form` centring).
5. Print Destination Preferences / Refresh look disabled — `frontend/components/common/PrintDestinationModal`.
6. Focus not returned to the trigger on dialog close — `frontend/components/common/Modal`.

## Not verified
- 1920 measured in a scaled same-origin iframe (shared Chrome window not resized). Responsive widths same way.
- Recording colours are camera-shifted; hex values not used for pass/fail.
- Report output / preview not generated (would write a report run).
