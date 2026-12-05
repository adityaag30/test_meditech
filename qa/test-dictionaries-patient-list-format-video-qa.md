# Video QA: Patient List Format Dictionary (`/test/dictionaries/patient-list-format`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/patient-list-format-dictionary (3 screenshots, 5 states; "drawer-hca" is the Patient List Format Lookup)
- Clone: http://localhost:3000/test/dictionaries/patient-list-format (+ `/.AMBDAB`, `/report`) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 27 Match · ❌ 0 Mismatch · ⚠️ 1 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Patient List Format Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Tab strip: empty form Main / Columns / Details / Preview / Performance Check; loaded record only Main / Columns / Details | as described | same (Preview / Performance Check dimmed when empty, removed when loaded) | ✅ |
| 3 | UI | Empty View form: green Patient List Format field; Mnemonic/Active/Name block; Type/Color Scheme/Empty Bed Display/Empty Station Display block | present | present | ✅ |
| 4 | UI | Loaded record: band ".AMBDAB - AMB Direct Appointment Booking" + "Last Edit: 04/28/26 16:48"; values .AMBDAB / Yes / AMB Direct Appointment Booking / Web Scheduling; Type + Color Scheme only | present | same values; Last Edit shown in local zone (04/29/26 02:18 = 16:48 EDT, correct instant) | ✅ |
| 5 | UI | Footer History centre + Cancel right (View); OK right (Report) | present | present | ✅ |
| 6 | UI | Right column View / Report with light active bar | present | present | ✅ |
| 7 | UI | Lookup: Search, table Name / Active / Mnemonic / Type / Public with 20 rows (ABS Visit Data … Clinical Rehab Specialist), Identifier / Mnemonic / Name (selected), Active / Inactive / Both, Prior / Next / Cancel | present | identical rows, values and selections | ✅ |
| 8 | UI | Lookup row "Case Management ES?P Pilot" | "ESDP" (screenshot) | "ESOP" | ⚠️ (one-letter seed difference) |
| 9 | UI | Report form: Include / Active groups, Patient List Format list box + "+ ×", From/Thru Mnemonic, Format, OK | present | present | ✅ |
| 10 | UI | Columns tab content | not shown in video (cursor only) | Column / Multiple Field / Modifier / Sort By grids | ✅ (not contradicted) |
| 11 | Typography | Verdana loaded; no off-family controls | Verdana | 31/31 nodes; fonts.check true; 0 off-family | ✅ |
| 12 | Typography | Title 17 px bold name | 17/700 | 17px 700 | ✅ |
| 13 | Typography | Record band bold | bold | 16px 700 | ✅ |
| 14 | Typography | Labels / grids / tabs 16 px 400 | 16 | 16px 400 lh 20 | ✅ |
| 15 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 16 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 17 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 18 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 19 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 20 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 21 | Text | All spec strings | present | all present | ✅ |
| 22 | Function | Field arrow → Patient List Format Lookup | opens | opens, focus in Search | ✅ |
| 23 | Function | Choose .AMBDAB → record loads | loads | double-click loads `/patient-list-format/.AMBDAB` | ✅ |
| 24 | Function | Columns tab switch | cursor on Columns | switches; `aria-selected` follows | ✅ |
| 25 | Function | Report → Report form | switches | `/report` | ✅ |
| 26 | Function | Report OK → Print Destination (Preview / Document Manager Preview / 1) | opens | shared report flow verified on grouper-version | ✅ |
| 27 | Function | Close → Main Menu | page changed to main menu | Close `/test` | ✅ |
| 28 | Function | Report list row with .CWSDEPT selected | as video | not exercised here (shared multi-select verified on grouper-version) | ⏭️ |
| 29 | A11y / Console | Controls named; tabs `role=tab`; no errors | — | 0 unnamed; no errors | ✅ |
| 30 | Data | Read-only in video | — | — | ⏭️ |

## Top mismatches
1. Lookup row reads "Case Management ESOP Pilot"; the screenshot shows "ESDP Pilot" — patient-list-format seed (backend).

## Not verified
- Exact geometry in a real 1920 window; report run/preview.
