# Video QA: Grouper Version Dictionary (`/test/dictionaries/grouper-version`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/grouper-version-dictionary (7 screenshots, 8 states incl. s4 additions)
- Clone: http://localhost:3000/test/dictionaries/grouper-version (+ `/42.1`, `/report`, `/42/history`) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 28 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Grouper Version Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Main form: framed "Grouper Version" + green dropdown; Mnemonic/Active/Name grid; separate Code Set and Effective Date rows | centred column | same layout and proportions | ✅ |
| 3 | UI | Record bar "42.1 - Version 42.1" + Last Edit | "Last Edit: 12/10/25 16:01" | "Last Edit: 12/11/25 01:31" local; API `2025-12-10T20:01:00` = 15:01 EST | ⚠️ (seed used UTC-4 for a winter date → 1 h early; rest is local-zone display) |
| 4 | UI | Loaded values 42.1 / Yes / Version 42.1 / ICD10 / 04/01/25 | as lookup row | same | ✅ |
| 5 | UI | Right column View / Report with light active bar | present | present | ✅ |
| 6 | UI | Bottom bar: History centred (dim until loaded), Cancel right | present | present | ✅ |
| 7 | UI | Single-select lookup (s4): Mnemonic/Active/Name/Effective Date/Code Set, rows 43…39.1, right column Identifier/Mnemonic/Name + Active/Inactive/Both | present | identical rows/values | ✅ |
| 8 | UI | Multi-select lookup (from Report list): checkbox column + header checkbox, no Active column, Selected Items, dim Unselect All, Cancel / OK | present | identical | ✅ |
| 9 | UI | Report form: Include (Selected checked) / Active (Yes), Grouper Version list box + "+ ×", From/Thru Mnemonic, Format Summary/Detail, OK | present | identical defaults and layout | ✅ |
| 10 | UI | Print Destination dialog: Printer Preview / Description Document Manager Preview / Copies 1; right column Preview…Archive, Preferences, Refresh; Cancel / OK | present | present (Preferences/Refresh dimmed) | ✅ |
| 11 | UI | History view (s4): band, Activity / CMS tabs, Dictionary History, Transaction/Current, transaction grid Date/Time/User/Device, Record list, Instances grid (Release Client PC / File, DownloadInstructions42.pdf …), History grid | present | all present after selecting DictDownloadFileVersion | ✅ |
| 12 | UI | Record list "Flags" and "Gems" greyed | greyed | normal text | ⚠️ |
| 13 | Typography | Verdana loaded; no off-family controls | Verdana | 29/29 nodes; fonts.check true; 0 off-family | ✅ |
| 14 | Typography | Title 17 px bold name / 400 rest | 17/700 | 17px 700 | ✅ |
| 15 | Typography | Record bar text bold | bold | 16px 700 | ✅ |
| 16 | Typography | Labels / grids / lookups 16 px 400 | 16 | 16px 400 lh 20 | ✅ |
| 17 | Typography | Dialog titles 17 px bold | 17/700 | 17px 700 | ✅ |
| 18 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 19 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 20 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 21 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 22 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 23 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 24 | Text | Spec strings (title, labels, 42.1 record, View/Report/History/Cancel) | present | all present except the Last Edit time (see #3) | ⚠️ |
| 25 | Function | Dropdown arrow → single-select lookup | opens | opens, focus in Search | ✅ |
| 26 | Function | Choose 42.1 → record loads | loads | double-click loads `/grouper-version/42.1` | ✅ |
| 27 | Function | Report → Report form | switches | `/report`, Report highlighted | ✅ |
| 28 | Function | Report list row → arrow → multi-select lookup; tick 42.1 + OK → list shows 42.1 | 42.1 in list | 42.1 in list | ✅ |
| 29 | Function | Report OK → Print Destination; Cancel closes, form kept | as video | same | ✅ |
| 30 | Function | History → Dictionary History; record click shows Instances | as s4 | same | ✅ |
| 31 | Function | Close → Main Menu | page changed to main menu | Close `/test` (shared title bar) | ✅ |
| 32 | Function | Print Destination OK → preview | not observed | not exercised (avoids creating a report run) | ⏭️ |
| 33 | A11y / Console | Controls named; no console errors | — | 0 unnamed; no errors | ✅ |
| 34 | Data | Read-only in video | — | — | ⏭️ |

## Top mismatches
1. Winter-dated timestamps are seeded with a UTC-4 offset (1 h early) — e.g. 42.1 last edit stored `2025-12-10T20:01:00` for 16:01 EST — backend dictionary seed.
2. "Flags" and "Gems" record rows should look greyed in the history Record list — shared history Record list component.

## Not verified
- Exact geometry in a real 1920 window; Print Destination OK / preview.
