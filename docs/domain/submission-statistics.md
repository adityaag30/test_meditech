# Submission Management, Selection Files and Abstracting Statistics — domain facts

- **Keywords:** Submission Management Desktop, Patient List Criteria, Selection File, Compile
  Selected Accounts, File Number, Sort Field, Data Field, Operator Choices, Sampling, Limit,
  Abstracting Statistical Desktop, Unfinalized / Finalized accounts, Daily / Monthly / Yearly,
  `selection_files`, `selection_file_fields`, `selection_file_facilities`,
  `selection_file_accounts`, `statistics_criteria`, `/api/selection-files`,
  `/api/submission-desktop`, `/api/abstracting-statistics`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings dated 08/01/2026
- **Covers:** `/test/submission-management-desktop`, `/test/compile-selected-accounts`,
  `/test/abstracting-statistical-desktop`; tables `selection_files`, `selection_file_fields`,
  `selection_file_facilities`, `selection_file_accounts`, `statistics_criteria`; columns
  `accounts.ref_facility`, `accounts.referral_source`

## Entities

- **One table for saved account lists.** `selection_files.kind` is `selection` (numbered
  Selection Files, `file_number` unique) or `patient_list` (one per user: the Submission
  desktop's Patient List Criteria). Criteria rows live in `selection_file_fields` (section
  `sort` / `data`, `seq`, `field_key`, `operator`, from/thru values, a `values` JSON list).
  Compiled membership is `selection_file_accounts` (`seq` keeps the compiled sort order); the
  per-facility counts are `selection_file_facilities.compiled_count`. Models:
  `backend/app/models/selection_file.py`.
- **Data fields** are a fixed catalog in `backend/app/services/selection_criteria.py` (key,
  label, indexed flag, column). Attending Provider and Registration Service match through
  `registration_visits` (EXISTS); Assigned User and Worklist Status have no source column.
- **Statistics criteria** are one row per user (`statistics_criteria`: from / thru date,
  Daily / Monthly / Yearly period).

## Compile

- `POST /api/selection-files/compile` saves the file (a new file gets the next file number) and
  compiles it in the same transaction: total via one count, then members via one
  `INSERT … SELECT` with `row_number()` over the sort fields; Sampling keeps every Nth row; a
  file holds at most 10,000 members (`MAX_COMPILED`). Device is always "No Response".
- Patient List compile (`POST /api/submission-desktop/patient-list-criteria/compile`) maps the
  form to criteria rows (lists → In List, All Locations + Exclude Location → Not In List,
  charges → In Range) and reuses the same compile. It returns 422 unless From Reg Date or From
  Discharge Date is given; the screen shows "2 fields need to be filled in" first.
- Worklist account lists (`/api/submission-desktop/lists/{key}/accounts`) are keyset-paged.

## Statistical grid

- `GET /api/abstracting-statistics/grid` is one GROUP BY over `accounts` (dimension × date
  bucket) filtered by ABS status group: Unfinalized = None / In Process / Ready, Finalized =
  Final, Other = the rest. The date is the registration (admit) date. Daily ranges are capped
  at 92 days, Monthly shows 6 months, Yearly 2 years (`statistics_service.effective_range`).
  Supported dimensions: facility, patient class, financial class, registration type, location,
  ABS status. Index `ix_accounts_abs_status_admit` backs the query.
- `GET /api/abstracting-statistics/breakdown` drills one cell (or column) into patient-class
  counts; titled e.g. "… Unfinalized Patient Class Count  For 07/28/26".

## Screens

- Submission desktop (`components/SubmissionDesktop/`): green band caption centred bold; Home
  worklist list inset ≈5.7% with blue group rows; on Home the rail dims the patient functions
  (Check Abstract … Patient Accounting), inside a worklist every function draws enabled. The
  account list is centred (≈67% wide) with a check-box column, a left ▲/▼ scroll column and the
  footer Add / Remove / Save Selected to New List / Save All to New List. Attending Provider opens
  the multi-select "MIS Provider Lookup" (`mis-provider` dictionary; Name / Active / Mnemonic /
  Type / Service / On Staff); Selected Locations opens the Location Lookup at once.
- Compile Selected Accounts loaded view starts at the work area's left edge; the File Number
  field has focus on load; Sort / Data Field grids ≈85% / ≈88% wide with ▲/▼ scroll columns and
  a fixed-width Thru Exact column; the first Data Field row is highlighted.
- Statistical desktop grid: day columns snap to the sticky row heading, and the grid opens on
  the newest columns with the first visible one adjoining the heading (`StatGridTable.tsx`).

## Seed

- `backend/scripts/seeds/seed_submission.py`: Registration Service dictionary (17 entries),
  51,229 unfinalized accounts (account numbers from 2,000,000, MRNs from B002000000) shaped to
  the recorded grid (06/26–07/31/26), Selection File 1 "File number 2" (compiled 0 of 0,
  08/01/26 08:35), the user's Patient List criteria (From Reg Date 08/18/26), and statistics
  criteria 06/26/26–07/31/26 Daily. Idempotent on the first seeded account number.
