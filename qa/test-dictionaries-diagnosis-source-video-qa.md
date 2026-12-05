# Video QA: Diagnosis Source Dictionary (`/test/dictionaries/diagnosis-source`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/diagnosis-source-dictionary (8 screenshots, 2 states)
- Clone: http://localhost:3000/test/dictionaries/diagnosis-source (+ `/AMB`, `/AMB/history`) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Diagnosis Source Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Green title band: empty, then "AMB - Ambulatory" left + "Last Edit: 11/20/25 …" right | present | present | ✅ |
| 3 | UI | Last Edit time | "11/20/25 13:36" | "11/20/25 23:06" local; API stores `2025-11-20T17:36:00` = 12:36 EST — seed applied a fixed UTC-4 offset to a winter (EST) time, so the instant is 1 h early | ⚠️ |
| 4 | UI | Centred form: "Diagnosis Source" framed row + wide dropdown (green when empty, grey "AMB" when loaded) | present | present | ✅ |
| 5 | UI | Detail grid Mnemonic / Active / Name / Source with blue labels | present | present | ✅ |
| 6 | UI | Right column View (highlighted) / Report | Report greyed when no entry loaded | Report enabled (link) with no entry loaded | ⚠️ |
| 7 | UI | Bottom bar: History centred (disabled until loaded), Cancel at right when loaded | present | present; History enabled once loaded | ✅ |
| 8 | UI | Lookup modal: title + red ×, green band, Search, table Mnemonic/Active/Name/Source with 17 rows ABS…SUR (first row green), right column Identifier/Mnemonic and Active/Inactive/Both | present | identical rows and values | ✅ |
| 9 | UI | Lookup footer | dim Prior Next + Cancel only | dim Prior Next + Cancel + OK | ➕ |
| 10 | UI | CMS System Status view (ADT entry, 00:26:12) | Activity / CMS tabs + grid + Back | provided by the shared history route (`/ADT/history`, QA'd in qa/test-dictionaries-history-video-qa.md) | ✅ |
| 11 | Typography | Verdana loaded; no off-family controls | Verdana | 27/27 nodes Verdana; fonts.check true; 0 off-family | ✅ |
| 12 | Typography | Title 17 px (bold name + SEFHIM) | 17/700 | 17px 700 | ✅ |
| 13 | Typography | Title band entry name bold | bold | 16px 700 | ✅ |
| 14 | Typography | Form / grid / lookup rows 16 px 400 | 16 | 16px 400 | ✅ |
| 15 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 16 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 17 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 18 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 19 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 20 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 21 | Text | All spec strings (labels, AMB/Yes/Ambulatory/Standard, View/Report/History/Cancel) | present | all present | ✅ |
| 22 | Function | Dropdown arrow → Diagnosis Source Lookup | opens | opens, focus in Search, ABS row highlighted | ✅ |
| 23 | Function | Choosing AMB loads the entry | form shows AMB / Yes / Ambulatory / Standard | double-click loads `/diagnosis-source/AMB` with same values | ✅ |
| 24 | Function | Lookup Cancel closes | closes | closes (shared LookupModal; verified on asc-group) | ✅ |
| 25 | Function | History button → history view | (CMS view seen for ADT) | `/AMB/history` | ✅ |
| 26 | Function | Cancel (entry loaded) → Main Menu | page changed to main menu | Cancel → empty dictionary screen (`/diagnosis-source`); Close → `/test` | ⚠️ (video trigger unconfirmed; may be Cancel then Close) |
| 27 | Function | Back (CMS view) → Main Menu | page changed to main menu | Back → entry record | ⚠️ (same caveat) |
| 28 | A11y | All controls named | — | 0 unnamed | ✅ |
| 29 | Console | No errors | — | none | ✅ |
| 30 | Data | Read-only in video | — | not applicable | ⏭️ |

## Top mismatches
0. Winter timestamps seeded 1 h early (fixed UTC-4 used for EST dates; e.g. AMB last edit stored 17:36Z, should be 18:36Z) — backend dictionary seed.
1. "Report" should be greyed while no entry is loaded — shared dictionary screen action list (`frontend/app/test/dictionaries/[dictionary]/` screen component).
2. Lookup footer shows an extra OK button not visible in the recording — `frontend/components/common/LookupModal/LookupModal.tsx`.
3. Cancel/Back return to the dictionary instead of the Main Menu as the video shows (trigger unconfirmed in scope).

## Not verified
- Exact geometry in a real 1920 window.
