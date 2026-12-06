# Grouper routines and inquiries — domain facts

- **Keywords:** `Abstracting System Status, Midnight Run, Daily Charge Txn Compile, Scheduled Submission Files, Daily / Monthly / Yearly / Daily Capacity Statistics, abs_system_jobs, Load ABS DRG Update File, Grouper Versions Found on WEB, grouper_web_versions, Grouper Load Status, grouper_loads, grouper_load_dictionaries, Enter/Edit Test Patient Data, test_patients, test_patient_codes, test_patient_drg_results, Calculate DRG, View Complication/Comorbidity Exclusion, cc_diagnoses, cc_exclusions, General Equivalency Mappings, GEMs, gem_mappings, report_runs`
- **Last verified:** `2026-12-06`
- **Reference app version verified against:** `screen recordings in the meditech video scope (EF2 TEST)`
- **Covers:** `/test/abstracting-system-status, /test/load-abs-drg-update-file, /test/grouper-load-status, /test/enter-edit-test-patient-data, /test/view-complication-comorbidity-exclusion, /test/general-equivalency-mappings`

## Shared

- Grouper versions have **one** source: the Grouper Version Dictionary's entries
  (`dictionary_entries` of `grouper-version`; typed view `GrouperVersion` + `grouper_versions()` in
  `backend/app/services/reference_service.py`). `cc_diagnoses`, `cc_exclusions`, `gem_mappings`
  (from/to), `grouper_loads` and `test_patients.override_version_id` reference those entry ids.
  The lookup is `GET /api/dictionaries/grouper-versions` through the dictionary framework's
  `components/Dictionary/VersionLookup.tsx` used without a `slug`.
- Types and SWR keys of all six screens: `frontend/components/GrouperRoutines/api.ts`.
  Read-only striped grids: `components/GrouperRoutines/StatusGrid.tsx`.
- Screens use `AppScreen` with `hideContext` (no green strip); the status / CC screens also use
  `hidePanel` (no right rail).
- CC Exclusion and GEMs reports go through Print Destination and are recorded in the growing
  `report_runs` table (`report` = `cc-exclusion` | `gems`, criteria JSON; model `ReportRun`).
- Seed: `backend/scripts/seeds/seed_grouper_routines.py` (+ `grouper_routines_data.py`).

## Abstracting System Status

- Facility list = facilities that have jobs (`GET /api/abstracting-system-status/facilities`),
  default MCCH. Tabs Main / Statistics fetch `/{facility}/main` and `/{facility}/statistics`.
- Every grid lists only the newest runs (`PANEL_LIMITS` in `system_status_service.py`); steps of
  the listed runs load in one batched query. Daily Capacity Statistics has no facility
  (`facility_id` null, "All Facilities").
- Main: Midnight Run grid + nested job grid of the selected run; Daily Charge Txn Compile
  ("Bus Unit: <facility>", summary Charges Posted On); Scheduled Submission Files with a +/−
  expander and a Schedule / Type / Client box for the selected row.
- Statistics: the newest Daily Statistics run opens expanded (Coding Stats: Finalized /
  Unfinalized / Other, Productivity: Other); summaries Last Compiled / Last Purged Date, Last
  Compiled Calendar Month ("Jul 2026") / Fiscal Month ("JUL 2026"), Calendar / Fiscal Year.
  Monthly / Yearly grids have no Job Description column; each grid and its summary sit in a
  bordered panel, Monthly / Yearly / Capacity at 90% of the Daily panel's width.
- While the Statistics tab loads, the bottom bar reads "Importing Daily Statistics job data for
  Facility: <mnemonic>". Refresh revalidates the open tab.

## Load ABS DRG Update File / Grouper Load Status

- Info grid: From Universe `MCHEF2`, From HCIS Database `EF2 TEST` (constants in
  `grouper_routines_service.py`), Earliest / Latest Version from the Grouper Version Dictionary.
- Include Version opens "Grouper Versions Found on WEB" (`grouper_web_versions`, newest first;
  Prior / Next disabled). Steps: Download Grouper programs and files, Load Grouper programs and
  files, Download instructions (checked by default), Load GEMs if available.
- Load is disabled until a version is entered; it opens a Warning: "All steps must be completed
  in the TEST system first, and then in the LIVE system." / "Proceed?" (yellow warning icon). Yes posts
  `POST /api/grouper-updates/loads` and returns to the Main Menu. 422 when no step is checked or the
  version is outside Earliest–Latest; 404 when it is not on WEB.
- A load stores one `grouper_loads` row (status Complete, or Downloaded when Load programs is not
  checked) and one `grouper_load_dictionaries` row per grouper dictionary.
- Grouper Load Status: "* Upload Version" (framed, active on entry) → Grouper Version Lookup;
  field shows the version name. The dictionary grid keeps its green cursor on the first row, even
  when it is empty (`StatusGrid cursorOnEmpty`).
  `GET /api/grouper-updates/versions/{v}/loads?order=asc|desc` (max 100). Start Date/Time header
  toggles the sort. Selecting a load fills the dictionary grid (14 rows tall). Version 42 has no
  loads in the seed (as in the recording).

## Enter/Edit Test Patient Data

- Test patients live in `test_patients` (+ `test_patient_codes`, `test_patient_drg_results`), not
  in the shared patients / accounts tables. The screen opens the signed-on user's newest case
  (`GET /api/test-patients/current`).
- Patient tab: Facility (MIS Facility Lookup), Registration Type (IN Inpatient, NB Newborn),
  ABS Financial Class and Patient Class (dictionary lookups), Admit / Discharge Date (DateModal;
  "Cannot be less than Admit Date."), Disch Disposition, Calculated Grouper Version (version in
  effect on the discharge date, read-only), Override Grouper Version, Birth Sex, Age. OK saves
  (POST / PUT) and opens the Test Case tab; a PUT clears earlier DRG results.
- Test Case: DRG Version (override, else calculated); Diagnosis Data (Code, Name, Complic/Comorb,
  HAC, POA) and Procedure Data (+ ↑ ↓ × row tools) with ICD lookups titled
  "ICD Diagnosis / Procedure Lookup - <version>". Calculate DRG posts the codes to
  `POST /api/test-patients/{id}/calculate` and returns three results (Medicare Claim DRG, Medicare
  All DRG, Medicare Evaluated w/o HAC DRG, source Meditech) plus the DRG table.
- Cost weight comes from the STANDARD DRG Cost Weight and LOS entry; Est Reimb = weight × the
  facility rate of the financial class (0.00 when none). Grouping logic:
  `backend/app/services/test_patient_grouper.py`.

## View Complication/Comorbidity Exclusion

- Version defaults to the Latest Version; Change Version or the field opens Grouper Version
  Lookup. Prin DX / Sec DX use the ICD Diagnosis Lookup of that version.
- `GET /api/cc-exclusions/check?version=&prin_dx=&sec_dx=` returns Prin DX Exclusion Group, Sec DX
  Exclusion Index (the code itself when it is a CC/MCC) and Complication/Comorbidity Yes/No.
  Data: `cc_diagnoses` (per version: code, MDC, CC level, PDX group) and `cc_exclusions`.
- Report: Version (read-only, own box), then a box with * From / * Thru Principal Dx (From active on
  entry); Thru before From →
  "Cannot be less than From Prin Dx."; then Print Destination → `POST /api/cc-exclusions/reports`.

## General Equivalency Mappings (GEMs)

- File types: ICD-9 to ICD-10 Diagnosis (`dx_9_10`), ICD-10 to ICD-9 Diagnosis, ICD-9 to ICD-10
  Procedures, ICD-10 to ICD-9 Procedures. Labels follow the type (ICD-9 Dx Code, ICD-10 Proc Code).
- Rail: View, Report, GEMs Overrides (the View form under a "GEMs Override" heading). View: From Grouper Version ("GEMs Grouper Versions",
  `GET /api/gems/versions`), To version read-only, source code (keyset `GET /api/gems/codes`) and
  its targets (`GET /api/gems/mappings`, flags Approx / No Map / Combo / Scenario / Choice).
- Report: * From Grouper Version, Include All / Selected / Range, Active Yes / No / All, Include
  Override Yes / No (defaults All, Yes, No), code list (its next empty row opens the code lookup)
  with From / Thru Mnemonic in the same box; OK → Print
  Destination → `POST /api/gems/reports`.
- Seed: real CMS diagnosis GEM pairs for the seeded ICD codes, version 42 → 43 (`gem_mappings`).
