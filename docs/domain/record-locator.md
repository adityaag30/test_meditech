# HIM Record Locator — domain facts

- **Keywords:** Record Locator Desktop, Batch, Single, Worklist, Reports, Sign Out, Return,
  Request, Cancel Req, Record Inquiry, record portions, sign-outs, chart requests, Patient Lookup,
  Best Match, Portion Lookup, Location Lookup, Chart Request Reason Lookup, Registration Type
  Lookup, Signed Out Records Report, Record Locator Productivity Report, report preview,
  `/api/record-locator`, `record_portions`, `record_signouts`, `record_requests`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings s7 / s8 dated 08/01/2026
- **Covers:** `/test/record-locator-desktop`, `/test/signed-out-records-report` (+ `/preview`),
  `/test/record-locator-productivity-report` (+ `/preview`), `/api/record-locator/**`; tables
  `record_portions`, `record_signouts`, `record_requests`; dictionaries `location`,
  `chart-request-reason`, `registration-type`, `service`

## Entities

- **Portion** (`record_portions`): one paper record portion of a patient — `"<account> <type>"`
  label (e.g. `V00000001694 Chart`), optional account, permanent location (a `location`
  dictionary entry) with from-date and comment.
- **Sign-out** (`record_signouts`): a portion out to a location **or** a user, Date Out, comment,
  who/when; open while `returned_at` is null. Signing out a portion already out closes the open
  sign-out (transfer) and fills that portion's Pending requests.
- **Request** (`record_requests`): portion, requester (staff user), deliver-to location, reason
  (`chart-request-reason` entry), priority 1–9, date needed, comment, status
  `Pending` / `Filled` / `Cancelled`.
- Locations, chart request reasons, registration types and services are dictionary entries read
  through `GET /api/dictionaries/{slug}/entries` — no separate locations table. Location `category`
  is the lookup's Type (Department / Inpatient / Outpatient).
- Report runs reuse `report_runs` (keys `rl-signed-out`, `rl-productivity`) via
  `create_report_run` in `backend/app/services/grouper_routines_service.py`.

## Screens

- **Title:** "**Record Locator Desktop** (EF2 TEST - TEST) HIM Dept: **SEFHIM**"; report prompts
  use the same pattern with their own screen name.
- **Mode in the URL:** `?mode=batch|single|worklist|reports` (Worklist by default); single mode
  carries `?mrn=` and `?action=sign-out|return|request|cancel-req|inquiry`.
- **Right panel:** Batch, Single, Worklist | Sign Out, Return, Request, Cancel Req, Check In, Undo
  Chk In, Perm Locs | Outguide, History, Record Inquiry | Reports | EMR. Return / Request / Cancel
  Req / Record Inquiry are enabled only for a loaded record that has something to act on. In
  Batch, Single and Worklist grey out once the records grid has a record.
- **Batch:** "Sign Out Record Portions To" box (Location / or User, * Date Out = today, Comment,
  Action for Portions Currently Signed Out) over a 13-row Record / Birthdate / Birth Sex / Portion
  / Request grid. An empty Record cell opens the Patient Lookup; choosing a patient opens the
  Portion Lookup for that row. The banner shows the last added patient. Save posts
  `form: "SignOutBatch"`.
- **Single:** Record / * Portion box; Currently Signed Out and Pending Requests grids; "Sign Out
  Record To" panel. Choosing a record from the Patient Lookup navigates to `?mode=single&mrn=…`.
  Return and Cancel Req tick rows of their grid; Request takes Requester, Location, Reason,
  Priority, Date Needed, Comment; Record Inquiry shows Permanent Record Locations, Signed Out
  Portions and Pending Requests.
- **Worklist:** Select From Requests / Signed Out Records / Appointments / Discharges with
  criteria lists (Location, User, Reason, Priority; Appointments: Reg Type, Service, Exclude) and
  * From / Thru Date (From defaults to today − 344 days, from `GET /context`). Compile shows the
  list (keyset-paginated, infinite scroll) with "N of M Selected"; Criteria returns.
- **Reports menu:** Record Locator Reports — Record Locator Productivity and Signed Out Records
  open their prompts.
- **Required-field errors:** 422 `{message: "N fields need to be filled in.", fields: [...]}` with
  names like `Portion on SignOutBatch`, `Signed Out On/Before on Report`; the client shows the same
  lines before posting (`frontend/components/RecordLocator/errors.ts`).

## Patient Lookup

- Best Match weights (`backend/app/services/record_locator_service.py`): last name 10, first 8,
  birthdate 10, sex 2, middle 1, phone 5, email 5; Best ≥ 25, Probable 16–24, Possible 13–15.
- Med Rec Num, EMR Num and Account Num modes are prefix searches; Accessed lists the 50 most
  recently accessed patients. Results are keyset-paginated (Prior / Next).

## Reports

- **Prompt layout:** framed list boxes, centred as a block in the work area, first entry row focused
  on entry. Location (Signed Out) and User (Productivity) have no "+ ×" tools; entries are removed
  by unselecting them in the lookup.
- **Signed Out Records:** Location / User lists, * Signed Out On/Before (today), * Page Break for
  New Location/User (Yes / No list field, Yes), Sort By Location/User, Name, Terminal Digit, EMR Number. Preview title
  "Signed Out Records by <sort>", subtitle "Signed Out On/Before MM/DD/YY", grouped by location or
  user, columns Med Rec Num, Name, Portion, Date Out, Days Out, Comment.
- **Record Locator Productivity:** Supervisor / User lists, * From Date, * Thru Date (both empty on
  entry, inputs ≈270 px right after the labels). Rows per user: Signed Out, Returned, Requests Entered, Requests Cancelled, Total.
- OK opens Print Destination; only **Preview** produces output (`/preview?run=<id>`): a landscape
  sheet, plain header with one rule under it. An empty run prints "No records found" with "Page: 0".

## API

`/api/record-locator`: `GET /context`, `GET /patients`, `GET /patients/{mrn}`,
`GET /patients/{mrn}/portions`, `POST /signouts`, `POST /returns`, `POST /requests`,
`POST /requests/cancel`, `GET /worklist`, `POST /reports/signed-out`,
`POST /reports/productivity`, `GET /reports/runs/{id}`, `GET /reports/runs/{id}/lines`.

## Seed

`backend/scripts/seeds/seed_record_locator.py` (idempotent; skipped once portions exist): 26
locations, 7 chart request reasons, 10 services, three lookup patients (`B000000823`,
`B000002138`, `B000000985` — the last has no portions), ~1,100 portions, ~830 sign-outs (~120
open), ~360 requests across all three statuses.
