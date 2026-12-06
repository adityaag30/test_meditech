# Medical Records Management report prompts — domain facts

- **Keywords:** MRM reports, report prompt, Activity Log, Activity Log by Account, Folder/User
  Report, Current Scan Status, Transfer to Permanent Storage Report, Edited and Removed Forms Audit
  Report, Chart Document Error Report, List Medical Records Management Parameters, Print
  Destination, Edit Report Schedule, `/api/report-prompts`, `report_runs`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings dated 08/01/2026 (s9)
- **Covers:** `/test/activity-log`, `/test/activity-log-by-account`, `/test/folder-user-report`,
  `/test/current-scan-status`, `/test/transfer-to-permanent-storage-report`,
  `/test/edited-and-removed-forms-audit-report`, `/test/chart-document-error-report`,
  `/test/list-medical-records-management-parameters`; `/api/report-prompts/{report}/runs`

## Screen

Every prompt is one shared component, `frontend/components/ReportPrompt/ReportPromptScreen.tsx`,
configured per report in `frontend/components/ReportPrompt/reports.ts` (labels, field kinds, option
lists, layout blocks). The window is centred on the slate page: green band, prompt body, green
right column with the glyph row, footer Cancel / OK. Title: `<b>Report</b> (MCH EF2 TESTN - Test)
Facility: <b>MCCHAMB</b>` — the facility is the session context's facility (`/api/session-context`);
List MRM Parameters has no facility in its title.

| Page id | Route | Report key | Prompts |
|---|---|---|---|
| `facility-cocknamb` | `/test/activity-log` | `activity-log` | Activity by (SCAN STATUS / SCANNER / USER), *From/*Thru Date, Restrict to list (always editable; Person Lookup for USER, Scan Station Lookup otherwise); OK greyed until both dates are set |
| `activity-log-by-account` | `/test/activity-log-by-account` | `activity-by-acct` | Med Rec Num, Name (read only), Account Num |
| `folder-user-report` | `/test/folder-user-report` | `folder-user` | Report Type (FOLDER / USER), Restrict to User (USER only), *From/Thru Date and Time, Include Trailer Summary Report (Y/N) |
| `current-scan-status` | `/test/current-scan-status` | `scan-status` | *Report Type (SCAN FORMS / ASSIGN FORM ID), *Sort by (10 values); opens with SCAN FORMS / PATIENT NAME |
| `transfer-to-permanent-storage-report` | `/test/transfer-to-permanent-storage-report` | `transfer-perm` | *From/Thru Date and Time (Time dialog); Print Destination offers Schedule |
| `edited-and-removed-forms-audit-report` | `/test/edited-and-removed-forms-audit-report` | `forms-audit` | patient block + *From/Thru Date, User, Form, Activity Type |
| `chart-document-error-report` | `/test/chart-document-error-report` | `chart-doc-error` | grid of Database / From Date / Thru Date (5 rows); the required "*" shows only on the focused column |
| `list-medical-records-management-parameters` | `/test/list-medical-records-management-parameters` | `mrm-parameters` | For Facility (Facility Lookup, single select) |

## Behaviour

- **Focus:** the first editable prompt is focused on entry (Activity by, Med Rec Num, Report Type,
  From Date, For Facility, Database); Enter on a valid entry moves to the next prompt, and a matched
  Med Rec Num moves focus to Account Num.
- **Widths:** the window is ≈64% of the viewport (1226 px at 1920); each prompt group is exactly
  label + value width (`reports.ts` `labelWidth` / `valueWidth`).

- **Patient block** (`PatientFields.tsx`): an MRN + Enter fills Name; a name typed instead asks the
  *Question* dialog (Birth Sex / Birthdate) and opens the Account Lookup (Birthdate search when one
  is given). Account Num + Enter is checked against `/api/accounts/{n}` and the patient: otherwise
  *Error* "Not a valid account #". The Account Num arrow opens "Account number lookup" (the
  patient's accounts). OK stays greyed until an account is accepted.
- **Dates / times:** typed `MM/DD/YY` / `HHMM`, or picked (Date dialog; Time dialog =
  `DateModal timeOnly`). Stored ISO `YYYY-MM-DD` / `HH:MM`. Chart grid From/Thru cells offer
  `BEGINNING` / `END` on focus; Database accepts `ALL` or an Application Database entry.
- **OK:** empty required prompts → *Error* "N required fields are missing!" (Close). Chart Document
  Error with ALL or BEGINNING→END → *Warning* "…can take a long time. Continue?" (Yes / No). Then
  Print Destination → OK posts the run; `records_found` 0 → *Message* "No records found." (Close)
  and the filled prompt stays. Cancel and Close → Main Menu.
- **Schedule** (Transfer only): Print Destination → Schedule shows *Edit Report Schedule* (General
  Info tab, 990 px, Mnemonic focused; Mnemonic → Scheduled Reports Lookup, whose Esc closes only
  the lookup); Close / another destination returns to Print Destination.

## Data

- Runs are stored in the shared report-request table `report_runs` (model
  `ReportRun`, growing; index `(report, run_at, id)`) under the keys above (≤16 chars), next to
  the CC Exclusion / GEMs requests. Validation and listing: `backend/app/services/report_prompts_service.py`.
- `records_found` is always 0: the scanning / folder / form-audit / MRM-parameter records are not in
  the database (`records_found()` in the service).
- Lookup dictionaries `scan-station`, `application-database`, `scheduled-report` are seeded with no
  entries (`backend/scripts/seeds/seed_report_prompts.py`), matching the footage's "No matches found".
  The seed also adds 9 historical runs per report by HIM staff (idempotent: skipped once any exist).
