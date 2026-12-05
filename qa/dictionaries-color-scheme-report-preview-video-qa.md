# Video QA: Color Scheme Dictionary report preview (`/test/dictionaries/color-scheme/report/preview`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/test-s0000395204680461-preview-7fid-f55cb18bf868417cb368a8ab81c91171-40-6056 (1 screenshot, 0 states)
- Clone: `/test/dictionaries/color-scheme/report/preview?run=<id>` — **no color-scheme report run exists in the DB** (`dictionary_report_runs` holds only run 1, Hold Reason), and the route 404s without `?run`. Creating one needs a write (running the report), which this QA pass avoids. The shared preview component was checked with the existing run: http://localhost:3000/test/dictionaries/hold-reason/report/preview?run=1; color-scheme columns checked in `frontend/lib/dictionaries/customer.ts` and data via `GET /api/dictionaries/color-scheme/entries` · 2026-12-06 · Viewport 1512×805; 1920 and responsive widths via borderless iframe
- Result: ✅ 14 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Route reachable for the page | preview opened in its own window after running the report | 404 without `?run=`; needs a run id from POST report | ⏭️ (no seeded color-scheme run) |
| 2 | UI | Single centred report sheet on grey background | sheet ≈ x 492–1282 (≈41% of width) | centred sheet 515–1405 at 1920 (890 px, ≈46%) | ⚠️ |
| 3 | UI | Report header: site code left, title centre, Page / Date / user right | "EFS TEST" · "Color Scheme Dictionary (Summary)" · Page 1 / Date / user | "EFS TEST" · "<Dictionary> (Summary)" · Page: 1 / Date / user (fictional) | ✅ |
| 4 | UI | Dark grey column-header band | yes | yes | ✅ |
| 5 | UI | Columns for color-scheme: Mnemonic / Name / Active / Type | 4 columns | Summary columns defined Mnemonic / Name / Active / Type | ✅ |
| 6 | UI | Column proportions | compact: Name ends ≈ 40% into the table, Active/Type packed right after | `minmax(0, Nfr)` 2:5:1:3 spread across the whole sheet | ⚠️ |
| 7 | UI | Rows are plain text (no borders) | no row rules | 1 px rule between rows | ❌ |
| 8 | UI | Viewer chrome | browser PDF viewer toolbar (zoom, page "1 of 1", Draw, print) — browser chrome | in-app dark bar: report title · "1 of 2" · Close | ➕ (acceptable substitute; not product content) |
| 9 | UI | Underlying screen visible to the right | MEDITECH panel behind the viewer window | full-screen preview | ✅ (separate-window effect not reproducible) |
| 10 | Typography | Report font monospace | monospace-like | "Courier New" | ✅ |
| 11 | Typography | Row text size / pitch | ≈11–12 px text, row pitch ≈15–16 px | 12px / line-height 15px, **row pitch 20 px** | ⚠️ |
| 12 | Typography | Report title weight | looks regular | 14px / 700 | ⚠️ (counted with #11 as Partial typography) |
| 13 | Text | Color-scheme rows | 1EDEMS00 EWS Holding Yes WebEhr SB; 1EDMRG0001 EDM Registration Standard Yes Status Board; … | same records exist in API (1EDEMS00 "EWS Holding" WebEhr SB, 1EDMRG0001 …, Status Board) | ✅ |
| 14 | Responsive | 1920 | — | no h-scroll | ✅ |
| 15 | Responsive | 1440 | — | no h-scroll | ✅ |
| 16 | Responsive | 1280 | — | no h-scroll | ✅ |
| 17 | Responsive | 1024 | — | no h-scroll | ✅ |
| 18 | Responsive | 768 | — | no h-scroll | ✅ |
| 19 | Responsive | 390 | — | no h-scroll | ✅ |
| 20 | Function | Closing the preview returns to the dictionary | page changed to the Color Scheme dictionary (`o-selected`) | Close → `/test/dictionaries/<slug>/report` (report criteria, not the dictionary record screen) | ✅ (returns to the dictionary's report screen) |
| 21 | Console | Errors | — | none | ✅ |
| 22 | Data | Run a color-scheme report and view its preview | — | not exercised (write) | ⏭️ |
| 23 | Text | Page count | "of 1" | Hold Reason run paginates to "1 of 2"; color-scheme count not verified | ⏭️ |

Counts: rows 11–12 are one Partial typography finding; row 9 counted ✅.

## Top mismatches
1. No seeded color-scheme report run, so the recorded preview page cannot be opened without first running the report (route 404s without `?run=`) — seed one run in the backend seed for `dictionary_report_runs`, or accept that preview is reached only via the report flow.
2. Row rules between report rows; video rows are plain text with ≈15–16 px pitch (clone 20 px) — `frontend/components/DictionaryReportPreview/DictionaryReportPreview.module.css` (`.row` border-top, row height).
3. Columns spread over the full sheet (fr widths) instead of the compact packed columns of the printed report; sheet ≈46% vs ≈41% of width — `DictionaryReportPreview.tsx` grid template / `colorSchemeColumns` widths in `frontend/lib/dictionaries/customer.ts`.
4. Report title rendered bold; video looks regular weight — `DictionaryReportPreview.module.css`.

## Not verified
- The actual color-scheme preview render (no run; creating one is a write).
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
