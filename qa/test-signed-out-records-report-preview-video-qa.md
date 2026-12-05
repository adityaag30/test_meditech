# Video QA: Signed Out Records report preview (`/test/signed-out-records-report/preview`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/test-s0000374821808500-preview (1 screenshot, no states)
- Clone: http://localhost:3000/test/signed-out-records-report/preview?run=73 (404 without `?run=`; run 73 is an `rl-signed-out` run in `report_runs`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 17 Match · ❌ 1 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

Note: the recording shows an empty run ("No records found"); every seeded `rl-signed-out` run (73, 76, 77) has rows, so the empty state could only be checked in code.

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | One white report sheet on a grey viewer | yes | yes (white sheet on grey) | ✅ |
| 2 | UI | Viewer chrome: page counter "1 of 1" and a way to close | browser PDF toolbar (not page content) | top bar with title, "1 of 1", Close | ✅ |
| 3 | UI | Sheet orientation / proportion | landscape, ≈1075×820 video px (≈56% of window width) | portrait 890×1150 (46% of width), runs below the fold | ❌ |
| 4 | UI | Header row in three columns: facility left, title + subtitle centred, Page / Date / user right | yes | yes | ✅ |
| 5 | UI | Single horizontal rule under the header, body text below | plain rule | boxed sheet with a dark column-header bar (data run; empty run not seen) | ⚠️ |
| 6 | Text | Facility "EFS TEST" | yes | yes | ✅ |
| 7 | Text | Title "Signed Out Records by Location/User" | yes | yes | ✅ |
| 8 | Text | Subtitle "Signed Out On/Before MM/DD/YY" | 08/01/26 | 12/05/26 (run criteria) | ✅ |
| 9 | Text | "Page: n" | "Page: 0" (likely a report quirk) | "Page: 1" | ⚠️ |
| 10 | Text | "Date:MM/DD/YY HH:MM" | "Date:08/01/26 05:37" | "Date: 12/05/26 20:21" (local time of the run) | ✅ |
| 11 | Text | Requesting user name, "Last,First" | Bachu,Harikrishna | Bramwell,Hollis (fictional current user) | ✅ |
| 12 | Text | Empty result message | "No records found" | "No records found." in `ReportPreview.tsx` (trailing full stop); not rendered for run 73 | ⚠️ |
| 13 | Typography | Fixed-width report font | monospace | Courier New | ✅ |
| 14 | Typography | Body ≈12–14 px | 12–14 | 12 px | ✅ |
| 15 | Typography | Title / subtitle ≈14 / 12 px, title looks semi-bold | ≈14 / 12 | 14 px / 700 for both lines | ⚠️ |
| 16 | Responsive | 1920 | — | no overflow | ✅ |
| 17 | Responsive | 1440 | — | no overflow | ✅ |
| 18 | Responsive | 1280 | — | no overflow | ✅ |
| 19 | Responsive | 1024 | — | no overflow | ✅ |
| 20 | Responsive | 768 | — | no overflow | ✅ |
| 21 | Responsive | 390 | — | no overflow | ✅ |
| 22 | A11y / Console | Page title "Signed Out Records - MEDITECH", report heading is `h1`, Close button named; no console errors | — | yes | ✅ |
| 23 | Function | Close returns to the Signed Out Records report screen | popup closed, back to the report screen | not exercised | ⏭️ |
| 24 | Data | Empty run rendering | "No records found" | no empty run seeded; creating one would write a report run | ⏭️ |

## Top mismatches
1. Sheet is portrait (890×1150) while the recording shows a landscape page — `frontend/components/RecordLocator/ReportPreview.tsx` / `DictionaryReportPreview` `.sheet` styles.
2. Header uses a boxed table with a dark column bar instead of the plain rule under the header; title and subtitle both bold 14 px — same files.
3. "Page: 1" vs "Page: 0", and the empty message has a trailing full stop ("No records found.").

## Not verified
- The empty state itself (no seeded empty `rl-signed-out` run).
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
