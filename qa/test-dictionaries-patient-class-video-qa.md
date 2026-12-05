# Video QA: Patient Class Dictionary (`/test/dictionaries/patient-class`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/patient-class-dictionary (8 screenshots, 1 state: `drawer-hca` = Patient Class Lookup)
- Clone: http://localhost:3000/test/dictionaries/patient-class (empty) and /test/dictionaries/patient-class/CLIENT · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Result: ✅ 23 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Layout | title bar, green record band, centred two-row tab strip (≈x 626–1215), centred form, right column View / Report, footer History / Cancel | same; tab strip centred over the form | ✅ |
| 2 | UI | Record band | "CLIENT - Client" bold left, "Last Edit: 07/07/26 08:16" right | "CLIENT - Client", "Last Edit: 07/07/26 17:46" (stored time in local zone) | ✅ |
| 3 | UI | Tab strip | 2 rows × 4 bordered tabs | same 8 tabs, Main selected by default (`aria-selected`) | ✅ |
| 4 | UI | Main tab, empty | green "Patient Class" field with arrow, Mnemonic / Active / Name, Facility / Active table (3 rows), two "Disable ABS Events…" rows | same | ✅ |
| 5 | UI | General Info 1: Facility list | header "Facility ▾" (sort arrow) + Active, scrollbar, last row green | header "Facility" without the ▾ sort arrow, no scrollbar, no green row | ⚠️ |
| 6 | UI | General Info 1: label/value block | 14 rows Unfinalize for Late Charges … Add Charge Forwarding Diagnoses, "None" for Default ABS Status | identical rows, "None" | ✅ |
| 7 | UI | Reason for Visit Dx Block Settings | 2 Yes rows, checked "Exclude Dx Source From Display and OV" + 4×4 checkbox grid | identical labels, checked state and grid | ✅ |
| 8 | UI | "Default Reason for Visit Codes to Dx block" | help icon before the label | no icon | 🚫 |
| 9 | UI | Default Surgeon block, Allow Edits on Final Abstract | present, page scrolls | present, workspace scrolls | ✅ |
| 10 | UI | Screen Options tab | Facility list (University / Westside / Woodmont), Body Button / Hot Key / Label table (Diagnosis Data D Diagnoses highlighted, 3M Interface M Encoder, HCPCS/CPT Data, APCs…G APC Group, Visit Demographic…), Customer-Defined Screen, Registration Info Questionnaire | same structure; 7 facilities listed; body-button rows match (Diagnosis Data D Diagnoses, 3M Interface M Encoder, HCPCS/CPT Data O HCPCS/CPT, APC Group G, Visit Demographics A Visit Data, Provider Data P Provider) | ✅ |
| 11 | Typography | Family | Verdana | Verdana | ✅ |
| 12 | Typography | Title | bold name + "(EF2 TEST - TEST)" | 17 px 700 + 400 | ✅ |
| 13 | Typography | Tabs | ≈16 px #415264 | 16 px rgb(44,62,90) | ✅ |
| 14 | Typography | Labels | dark blue on blue, ≈16 px | 16 px rgb(29,49,87) | ✅ |
| 15 | Typography | Checkbox labels | ≈16 px | 16 px rgb(31,42,56) | ✅ |
| 16 | Text | Facility names | "HCA Florida …" | fictional "Marlowe Coast …" (seed policy) | ✅ |
| 17 | Function | Tab switching | General Info 1 / Screen Options content shown | clicking tabs swaps the panel | ✅ |
| 18 | Function | Field arrow → Patient Class Lookup (`drawer-hca`) | Search, Name / Active / Mnemonic grid: Ambulatory Patients AMB (green), Client CLIENT, Emergency Room Patients ER, Inpatients IN, Observation Patients INO, Outpatients OUT…; sort Name highlighted, filter Active highlighted, Cancel | identical rows (+ Recurring Patients RCR, Surgical Day Care Patients SDC), Name and Active highlighted, Prior / Next, Cancel, OK | ✅ |
| 19 | Function | Lookup closes on Esc | closes | closes | ✅ |
| 20 | A11y | Focus return after lookup | — | focus lands on `<body>` instead of the Patient Class field | ⚠️ |
| 21 | Function | CMS System Status sub-screen with Back | reached from the record (trigger unconfirmed) | built inside Dictionary History (`components/Dictionary/HistorySystemStatus.tsx`); not walked here | ⏭️ |
| 22 | Function | History / Cancel / Report | History centre, Cancel right | History link, Cancel link, Report link present | ✅ |
| 23 | UI | Selected-tab look | selected tab lighter | selected tab lighter (`aria-selected=true`) | ✅ |
| 24 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 25 | A11y | Tabs | — | `role=tab` with `aria-selected` | ✅ |
| 26 | Console | Errors | — | none | ✅ |
| 27 | Data | Edit / write | not observed | not exercised | ⏭️ |
| 28 | UI | Facility list row count on General Info 1 | 3 visible rows with scrollbar (more facilities) | exactly 3 rows (no further rows) | ⚠️ |

## Top mismatches
1. Missing help icon before "Default Reason for Visit Codes to Dx block" (General Info 1). Patient-class screen definition in `frontend/lib/dictionaries/` (patient-class config).
2. General Info 1 Facility list: no "▾" sort arrow in the header, no scrollbar, no selected (green) row, only 3 rows.
3. Focus not returned to the Patient Class field after the lookup closes (shared `frontend/components/common/LookupModal`).

## Not verified
- CMS System Status sub-screen and its Back button (reached via History).
- Edit mode and writes.
- Chrome window not resized (shared); widths checked in a same-origin iframe.
