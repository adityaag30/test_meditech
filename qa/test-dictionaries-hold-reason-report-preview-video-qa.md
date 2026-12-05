# Video QA: Hold Reason Dictionary report preview (`/test/dictionaries/hold-reason/report/preview`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/view (4 screenshots, 0 states)
- Clone: http://localhost:3000/test/dictionaries/hold-reason/report/preview?run=1 (the only seeded hold-reason run; format **Summary**) · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Note: the bare route without `?run=<id>` returns the "Screen Not Found" 404 by design (`frontend/app/test/dictionaries/[dictionary]/report/preview/page.tsx` requires a run id).
- Result: ✅ 13 Match · ❌ 0 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Viewer layout | grey viewer, white report sheets centred (x≈405–1340, ≈49% of width), grey gaps, vertical scroll, page count "of 15" in the toolbar | grey viewer, sheet centred x≈516–1404 (≈46%), toolbar "1 of 2" + Close | ✅ |
| 2 | UI | Sheet header block | thin border; site code left, title centred, Page / Date / user right | same | ✅ |
| 3 | UI | Column header band | dark grey (#646a78) with Mnemonic / Name / Active / Facility | dark grey band; Mnemonic / Name / Active (Summary format has no Facility column) | ✅ |
| 4 | UI | Detail format sections (facility list per reason, horizontal rules) | Detail run with ~9 facilities per reason | only a Summary run is seeded; Detail rendering exists in code (`backend/app/services/dictionary_reports.py` `detail = …`) but could not be viewed without creating a run | ⏭️ |
| 5 | Typography | Report font | monospace-like report font, regular | Courier-family 12 px / 15 px, rgb(17,17,17) | ✅ |
| 6 | Typography | Report title | centred, looks regular weight | centred, bold | ⚠️ |
| 7 | Typography | Viewer toolbar title | — | Verdana 13 px | ✅ |
| 8 | Text | Header | "EFS TEST", "Hold Reason Dictionary (Detail)", "Page: 1", "Date:08/01/26 11:22", user name | "EFS TEST", "Hold Reason Dictionary (Summary)", "Page: 1", "Date: 12/05/26 22:42", "Bramwell Hollis" (fictional user; run date) | ✅ |
| 9 | Text | Hold reasons (OCR corrected) | 360_2NDLVL Prebill Review Hold, 3M 3M Update Issue, ADMDATE IP Admit Date Discrep IP, ADMDATE OP …, HP IP Missing History & Physical, HSCRVW HSC Review, MAR, SP Single Path Hold, TF Trauma Flowsheets, Facility Specific Reas 2–4, VOID Void Account in CAC- Other | all present in the same order and spelling (VOID on page 2) | ✅ |
| 10 | Text | Active column | "Yes" | "Yes" | ✅ |
| 11 | Function | Sheets scroll vertically, next page repeats header | yes | 2 sheets, each with the header | ✅ |
| 12 | Function | Close → back to report criteria | viewer window closed → `yes-o-no-o-all` | Close link /test/dictionaries/hold-reason/report | ✅ |
| 13 | UI | Viewer chrome | browser PDF viewer toolbar (zoom, draw, print) — browser chrome, not page content | app viewer bar with title, page count, Close | ⚠️ (product viewer is a browser PDF window; not reproducible) |
| 14 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal page scroll at any width | ✅ |
| 15 | A11y | Report rows as table semantics | — | `role=row` / `role=cell` | ✅ |
| 16 | Console | Errors | — | none | ✅ |
| 17 | Data | Facility lists per reason | 9 facilities per reason in Detail | entries carry facilities (e.g. 360_2NDLVL has the Marlowe Coast facilities); the service loads them only for Detail runs, so the Summary run's rows return `facilities: []` as expected | ⏭️ (Detail not rendered) |
| 18 | Text | Page count | 15 pages (Detail) | 2 pages (Summary) | ⏭️ (format differs) |

## Top mismatches
1. No Detail-format run is seeded, so the recorded Detail report (Facility column with ~9 facilities per reason) cannot be compared; entries do carry facilities and the service loads them for Detail runs. Seeding a Detail hold-reason run would make the recorded view reachable (backend seed).
2. Report title is bold; the recording shows it in the regular report weight. `frontend/components/DictionaryReportPreview/DictionaryReportPreview.module.css`.

## Not verified
- Detail format rendering (would require creating a report run — a write).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
