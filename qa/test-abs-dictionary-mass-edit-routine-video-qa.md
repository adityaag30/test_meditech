# Video QA: ABS Dictionary Mass Edit Routine (`/test/abs-dictionary-mass-edit-routine`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-dictionary-mass-edit-routine (8 screenshots, 5 real states: customer-defined screen lookup, message/task recipient group, MIS facility lookup, recipient group pick, plus `gcn-transition` / `scooter-dashboard` drawers, which are browser noise and N/A)
- Clone: http://localhost:3000/test/abs-dictionary-mass-edit-routine · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 24 Match · ❌ 3 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

Video px → CSS px: s4 mass-edit frame, CSS ≈ (video x − 40) × 1.043 (estimate).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS Dictionary Mass Edit Routine (EF2 TEST - TEST)" + More / Help / User / Close tiles; empty green right rail | yes | yes | ✅ |
| 2 | UI | Update Dictionary box (Patient Class radio) top left | yes | yes | ✅ |
| 3 | UI | Patient class panel: All / Select Patient Classes + "Patient Classes" 5-row list | yes | yes | ✅ |
| 4 | UI | Facilities panel: All / Select Facilities + "Exclude Facilities" list, ≈575 px wide | 768→1320 | ≈42 px narrower | ⚠️ |
| 5 | UI | Lists have scroll arrows (▲ ▼) | arrows | no arrows | ⚠️ |
| 6 | UI | Edit Options: Filter Reason For Visit Dx Codes / Add Inpatient Rehab Dxs Screen | yes | yes (Filter checked by default) | ✅ |
| 7 | UI | Selecting "Add Inpatient Rehab Dxs Screen" reveals Body Button / Hot Key / * Label row | yes | yes ("Inpatient Rehab Diagnosis Data", Hot Key, "Rehab Dxs") | ✅ |
| 8 | UI | Customer-Defined Screen field | yes | yes | ✅ |
| 9 | UI | Workload Message Options blue header + Send Message When Edits Are Saved / * Workload Recipient Group / Email Notification | yes | yes | ✅ |
| 10 | UI | Send Message and Email Notification fields drawn as plain MEDITECH boxes (green with ▾ when active) | plain boxes | native `<select>` | ⚠️ |
| 11 | UI | "For Existing Inpatient Rehab Dxs Screens" blue title on one line (≈335 px of text) | 1 line | wraps to 2 lines in a 330 px box | ❌ |
| 12 | UI | Four radios Keep existing / Add missing only / Add and update existing / Overwrite all | yes | yes (default Keep existing; focused radio green) | ✅ |
| 13 | UI | Bottom bar Cancel + Save at right, Save disabled until valid | yes | yes | ✅ |
| 14 | UI | MIS Facility Lookup column order | Name, Mnemonic | Mnemonic, Name | ❌ |
| 15 | UI | MIS Facility Lookup first rows | Aventura… (facility names) | BBKUNIT / LAB first | ⚠️ |
| 16 | UI | Message/Task Recipient Group Dictionary: Search box, Name / Mnemonic grid, 7 rows from ABS IRF-PAI Coders (green), Identifier / Mnemonic / Name rail | yes | yes, 7 rows, same layout | ✅ |
| 17 | Data | Recipient group rows | ABS IRF-PAI Coders, AHMC/MERC/WDMT PPSC, HIM, PPS Coordinators, Provider Query Forms | ABS IRF-PAI Coders, BYVW/HRBL/OKMR PPSC, HIM, PPS Coordinators, Provider Query Forms (facility codes renamed with the HCA rename) | ✅ |
| 18 | UI | Lookup footers | Prior / Next + Cancel | Prior / Next + Cancel + OK | ➕ |
| 19 | UI | Patient Class Lookup: 8 rows AMB…SDC, Selected Items, Unselect All | yes | yes | ✅ |
| 20 | UI | Customer-Defined Screen Lookup: 20 rows from "Accessibility EOC for Reg", includes CWS Orders; Identifier / Mnemonic / Name / Any Word rail | yes | yes | ✅ |
| 21 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 22 | Typography | Title 17/700 | ≈326 px | 318 px (−2.5%) | ✅ |
| 23 | Typography | "Send Message When Edits Are Saved" | ≈300 px | 299 px | ✅ |
| 24 | Typography | "Workload Message Options" | ≈213 px | 216 px | ✅ |
| 25 | Typography | "Add and update existing settings" | ≈265 px | 264 px | ✅ |
| 26 | Responsive | 1920 | no h-scroll | no overflow | ✅ |
| 27 | Responsive | 1440 | — | no overflow | ✅ |
| 28 | Responsive | 1280 | — | no overflow | ✅ |
| 29 | Responsive | 1024 | — | no overflow, panel shown | ✅ |
| 30 | Responsive | 768 | content fits | form 58→826 overflows `main` (scrollWidth 826 > 768): panels, selections and list title clipped / side-scroll | ❌ |
| 31 | Responsive | 390 | one column | form 30→420 overflows `main` by 30 px; Return To label visually hidden | ⚠️ |
| 32 | Function | Field lookups open (Patient Class, Facility, Customer-Defined Screen, Workload Recipient Group) and close on Esc; double-click picks a row | yes | yes | ✅ |
| 33 | Console | Errors | — | none on this route | ✅ |
| 34 | Function | Hot Key value "A" typed in the recording | 00:20:xx | field present, not typed into | ⏭️ |
| 35 | Function | Save (runs the mass edit) | not shown | not clicked (would write shared data) | ⏭️ |
| 36 | A11y | Focus return after lookups close | — | not checked on this route | ⏭️ |

## Top mismatches
1. Form overflows `main` at 768 (and 390): panels and the selections block keep fixed widths — `frontend/components/MassEdit/MassEdit.module.css` (`.form`, `.selections`, `.panel`, `.listTitle`).
2. "For Existing Inpatient Rehab Dxs Screens" title wraps to two lines; widen the box to fit the title on one line — same CSS module.
3. MIS Facility Lookup shows Mnemonic before Name and starts at BBKUNIT; the recording shows Name first and lists facilities by name — the facility lookup column config in the MassEdit component / shared `LookupModal`.
4. Native selects for Send Message / Email Notification, list scroll arrows missing, Facilities panel ≈42 px narrower.
5. Extra OK in the lookup footers — `frontend/components/common/LookupModal/LookupModal.tsx`.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- Save / mass edit run not exercised (writes shared data).
- Exact MIS facility lookup row content beyond the first rows.
