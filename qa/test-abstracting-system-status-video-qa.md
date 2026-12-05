# Video QA: Abstracting System Status (`/test/abstracting-system-status`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abstracting-system-status (8 screenshots, 0 states)
- Clone: http://localhost:3000/test/abstracting-system-status · 2026-12-06 · Viewport 1512×805 (shared Chrome window not resized; 1920–390 widths checked in same-origin iframes)
- Result: ✅ 24 Match · ❌ 3 Mismatch · ⚠️ 4 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar with "Abstracting System Status (EF2 TEST - TEST) Facility: <mnemonic>" + More/Help/User/Close | present (facility COCKN) | present (facility MCCH, fictional seed per identity map) | ✅ |
| 2 | UI | Facility list box top-left (header + 5 rows, selected row green, scrollbar) | x≈100→700 (≈31% width), scroll arrows visible | ≈28% width, 5 rows, selected row green; no visible scroll arrows | ⚠️ |
| 3 | UI | Main / Statistics tab buttons centred | boxed buttons ≈120 px each at x≈875→1120 | small buttons sized to text (≈45/75 px) | ⚠️ |
| 4 | UI | Main: Midnight Run panel (Status, Start/End Date/Time, Client, Last Upd Date/Time) + nested job grid | present | present, same columns, first row green, nested grid with 3 jobs | ✅ |
| 5 | UI | Main: Daily Charge Txn Compile Bus Unit panel + "Charges Posted On" | present | present | ✅ |
| 6 | UI | Main: Scheduled Submission Files panel (Run Date, Job Description, File Num, Status, Start, End) + Schedule/Type/Client box | present, green "+Submission Files" row "Not Started" | present | ✅ |
| 7 | UI | Statistics: Daily Statistics panel with expanded group + 4 children, summary Last Compiled/Last Purged | present; summary box left-aligned under grid (x≈135→595) | present; summary box centred under grid | ⚠️ |
| 8 | UI | Statistics: Monthly Statistics columns | Stats Date, Fiscal Calendar, Status, Start, End, Client (no Job Description); 5 visible rows | adds a "Job Description" column ("Monthly Statistics" in every row); grid shows only ≈2 rows | ❌ |
| 9 | UI | Statistics: Yearly Statistics columns | Stats Date, Fiscal Calendar, Status, Start, End, Client; one green row "Not Started" | adds "Job Description" column ("Yearly Statistics") | ❌ |
| 10 | UI | Statistics: Daily Capacity Statistics (All Facilities) panel | Stats Date, Status, Start, End, Client | same columns, rows populated | ✅ |
| 11 | UI | Panel widths | Daily ≈87% width; Monthly/Yearly/Capacity narrower (end x≈1630) | every panel full width | ⚠️ |
| 12 | UI | Panel title bars / header rows / green first rows | title dark text on #7a9dc3-ish, headers #28415f on #7192b9 | title rgb(0,15,40) on rgb(122,157,195); headers rgb(30,52,87) on rgb(113,146,185); first rows green | ✅ |
| 13 | UI | Bottom bar: Refresh far left, Close right | present | present | ✅ |
| 14 | UI | Loading message "Importing Daily Statistics job data for Facility: …" in bottom bar (state Statistics loading) | shown at 00:17:03 | no message (aria-live region empty after switching tab) | 🚫 |
| 15 | Typography | Verdana loaded and used everywhere | Verdana | single family on all text; `fonts.check` true; 0 controls on a default font | ✅ |
| 16 | Typography | Title | 17 px bold | 17px / 700 / 22px rgb(212,210,211) | ✅ |
| 17 | Typography | Panel titles ("Midnight Run", "Scheduled Submission Files") | bold ≈16 px | 16px / 700 / 19px | ✅ |
| 18 | Typography | Grid headers / cells / facility rows | ≈16–17 px regular | 16px / 400 / 18–19px | ✅ |
| 19 | Typography | Tab buttons, Refresh/Close | 16 px | 16px / 400 / 20px | ✅ |
| 20 | Text | "+Submission Files" | "+Submission Files" | "+ Submission Files" (space after +) | ❌ |
| 21 | Text | All other spec strings (column headers, job names, summaries) | per spec | present | ✅ |
| 22 | Responsive | 1920 | recorded layout | no h-scroll | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll; grids contained | ✅ |
| 26 | Responsive | 768 | — | no h-scroll | ✅ |
| 27 | Responsive | 390 | — | no h-scroll | ✅ |
| 28 | Function | Main tab active on load | Main active | Main selected (`aria-selected`) | ✅ |
| 29 | Function | Statistics tab switches to statistics panels | Statistics panels | Statistics panels shown, `aria-selected=true` | ✅ |
| 30 | Function | Close (bottom) → Main Menu | → main-menu-efs-test | navigates to /test "Main Menu" | ✅ |
| 31 | A11y | Tabs use role=tab with selection state; buttons named | — | yes | ✅ |
| 32 | Console | Errors | — | none observed | ✅ |
| 33 | Function | Facility row click | none observed | not exercised | ⏭️ |
| 34 | Function | Refresh / expand-collapse rows | none observed | not exercised | ⏭️ |
| 35 | Function | Return To / More / Help / User / Close tiles | none observed | not clicked | ⏭️ |

## Top mismatches
1. Monthly and Yearly Statistics grids have an extra "Job Description" column not in the recording (video: Stats Date | Fiscal Calendar | Status | Start | End | Client). `frontend/app/test/abstracting-system-status/page.tsx` (or its statistics panel component).
2. Monthly Statistics grid shows ≈2 rows; video shows 5 rows before scrolling. Same file.
3. Statistics loading message "Importing Daily Statistics job data for Facility: …" not shown in the bottom bar (state listed in spec).
4. Summary boxes centred instead of left-aligned under each grid; Monthly/Yearly/Capacity panels should be narrower than Daily.
5. Main/Statistics tab buttons are text-width; video shows wide (~120 px) boxed buttons. Facility list lacks the visible scroll arrows.
6. "+ Submission Files" has an extra space.

## Not verified
- Pixel comparison at 1920×990 (window not resized; shared with other agents).
- Main tab video frame (00:16:50) has no screenshot file; Main checked against spec text only.
