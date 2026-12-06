# Abstracting Coder Desktop — domain facts

- **Keywords:** Abstracting Coder Desktop, Home view, worklist tree, General / Daily / My Saved
  Worklists, Single Mode, Account Lookup, patient banner, function menu, Summary, History, Record
  Inquiry, Reg Info, Person Lookup, patients, accounts, MRN, EMR number, account number, ABS status,
  `/api/accounts`, `/api/coder-desktop`, abstract, Edit Abstract, Enter/Edit Diagnoses, Enter/Edit
  HCPCS/CPTs, HCPCS/CPT Modifier Lookup, Check Abstract, Projects, Special Studies, ABS Inquiries,
  `abstract_codes`, `abs_inquiry_transactions`, `coding_tasks`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings dated 08/01/2026
- **Covers:** `/test/abstracting-coder-desktop`, `/test/abstracting-coder-desktop/[account]`,
  `/api/accounts/**`, `/api/coder-desktop/worklist-tree`; tables `patients`, `accounts`, `account_abstracts`, `abstract_codes`,
  `abs_inquiry_transactions`, `coding_tasks`

## Screens

- **Home** (`/test/abstracting-coder-desktop`): green banner with the long session date
  (`SessionClock variant="date"`, e.g. "Saturday Aug 1, 2026") and the worklist tree. Groups and their
  worklists come from the `worklist-group` dictionary (`attributes.worklists` = worklist mnemonics in
  tree order) resolved to `worklist` names; standard groups lead in the order General, Daily, My
  Saved (`STANDARD_GROUP_ORDER` in `backend/app/services/account_service.py`). Groups collapse /
  expand; a clicked row is selected (green Last Accessed/Saved + Status cells). The tree has the
  product's ▲/▼ scroll column (`GridScrollFrame.tsx`, shared by the desktops' grids).
- **Reports** (`/test/abstracting-coder-desktop/reports`, s1 18:55 / 23:16): empty green strip and a
  centred "Abstracting Reports" menu (shared `components/common/ReportsMenu`, also used by the
  Record Locator). Selection File opens `/test/compile-selected-accounts?from=coder-desktop`; that
  routine's Close returns here (without `from` it returns to the Submission Management Desktop —
  `COMPILE_ORIGINS` in `components/CompileSelectedAccounts/types.ts`).
- **Single Mode** opens the **Account Lookup**; OK loads `/test/abstracting-coder-desktop/<account>`.
- **Account workspace** (`[account]`, `?view=<id>`): patient banner in the context strip (name;
  age, birth sex, birthdate; status, reg type, location; Age at Reg | admit–discharge, Length of
  Stay, Primary Ins | account number, patient class name, ABS status | MRN, EMR number). Opening an
  account stamps `accounts.last_accessed_at` (`POST /api/accounts/{n}/accessed`), which feeds the
  lookup's Accessed key.
- **Function menu** is a screen definition in `frontend/components/CoderDesktop/functionMenu.ts`.
  Which items draw enabled depends on the screen (`enabledMenuItems`, as recorded): Home → Home,
  Workload, Single Mode, Reports, Forms Management, Preferences; Summary → everything; Edit Abstract
  → all but Summary, View Abstract, Projects, Special Studies, Fix Event, Reports, Forms Management;
  Projects / Special Studies → all but Reports, Forms Management; Reg Info / History / Record
  Inquiry → Home, Workload, Worklist, Single Mode, the item itself, Reports, Forms Management,
  Preferences; Check Abstract, ABS Inquiries and the Summary Edit screens → only Single Mode and the
  current item. An enabled entry with a `view` opens that sub-screen, rendered from the `VIEWS` map in
  `AccountWorkspace.tsx` (view + its bottom-bar buttons). Default view: Summary. Built views:
  - `summary` — Patient's Reason for Visit Diagnosis / Diagnosis / HCPCS/CPT / APC grids; Cancel → Home.
  - `history` — From/Thru Activity Date/Time (from = discharge, thru = now), Include Data Fields For
    checkboxes, User grid filled from the multi-select **Person Lookup** (`detailed` variant: All /
    Provider keys, detail grid Other First/Last Name, Phone, Is User a Provider), Data Field /
    Queries includes, activity grid, Record Key / New / Old Value grids; Back → Summary.
  - `record-inquiry` — Permanent Record Locations, Signed Out Portions, Pending Requests, Incomplete
    Records grids; the first three read `GET /api/record-locator/patients/{mrn}` (see
    [`record-locator.md`](record-locator.md)); Back → Summary.
  - `reg-info` — tabs Patient, Address, Demo/Emplr, Contacts, Prof Contacts, Insurances, Guarantor,
    Provider, Visit (fields from `GET /api/accounts/{n}`); Current Address/Phone panel ≈45% wide,
    Confidential Communication ≈69%; Edit opens the account in Registration Management
    (`/test/registration-management/<account>`); Back → Summary.

## Account Lookup

`GET /api/accounts?key=&search=&cursor=&limit=` (default 15 rows, max 100, keyset cursor). Keys:
`name` (prefix of `LAST,FIRST` on `patients.name_key`), `account_num`, `med_rec_num`, `emr_num`
(prefix range scans on unique indexes), `birthdate` (exact `MM/DD/YYYY`), `accessed` (most recently
opened first, `search` ignored). Columns Name, Birthdate, Account Num, Date (admit), Med Rec Num,
ABS Status, Reg Type; the detail grid under the list (Other Names, Age/Birth Sex, Patient Class,
Financial Class, Registered Date, Dis Disposition | Length of Stay, Current Location, Room/Bed,
Initial Location, Other Loc, Client, Total $ Amount) comes from the same row.

## Entities

- `patients` (growing): `mrn` (`B` + 9 digits, unique), `emr_num` (`M` + 8 digits, unique), name
  parts, `name_key` (indexed), `birthdate` (indexed), birth / legal sex, mother's name, VIP, address,
  county, country, email (`.invalid`), phone (555-01xx), phone type.
- `accounts` (growing): `account_number` (facility `acct_prefix` + digits, 12 chars, unique),
  `patient_id`, `facility_id`, `reg_type` (REF / ER / IN / SDC / RCR / CLI), `patient_class`
  (Patient Class mnemonic), `status` (ADM / DIS / DEP), `location` + `location_name`, room/bed,
  initial location, `admit_at` / `discharge_at` (UTC), discharge disposition, `abs_status`
  (None / Ready / Final), financial class, primary insurance, client, total amount,
  `last_accessed_at`, created/updated. Indexed: every FK, reg type, patient class, admit/discharge,
  ABS status, last accessed, and (`patient_id`, `account_number`).
- Seed (`backend/scripts/seeds/seed_patients.py`, data `patient_data.py`): the 16 recorded accounts
  (`A,Z` → "Arden,Zion", e.g. `V00000001651` / `B000000815` / `M00000817`; `ABS3M,A*` → fictional
  names on `F…` Lakeshore accounts; `Test,Mercy` → "Tavener,Merritt" `D00000000043`) plus ~640
  generated patients / ~1,370 accounts across the acute hospitals and clinics (09/2025–11/2026), and
  24 extra fictional staff for the Person Lookup.

## Abstract session

Views are `?view=` ids in `frontend/components/CoderDesktop/functionMenu.ts`; components live in
`frontend/components/CoderDesktop/abstract/` (`ABSTRACT_VIEWS` in `index.tsx`, merged into
`AccountWorkspace.tsx` VIEWS). Editable views share one draft through `AbstractSession`
(`session.tsx`), mounted by the view's `wrap` so the bottom bar can save it.

- **Summary**: Reason for Visit Dx / Diagnosis / HCPCS/CPT / APC grids read
  `GET /api/coder-desktop/accounts/{n}/abstract`. "Edit" opens `edit-diagnoses` (Enter/Edit
  Diagnoses) or `edit-hcpcs` (Enter/Edit HCPCS/CPTs); both highlight Summary in the menu
  (`SUB_VIEWS`).
- **Edit Abstract** (`edit-abstract`): tabs Diagnoses / HCPCS/CPT / Provider. Diagnoses: DRG version
  + code set, Reason for Visit, RFV dx grid (Admit / Visit / Add), Effective Date list and dx grid.
  HCPCS/CPT: version, codes grid (Num, Date, HCPCS/CPT, Name, Principal Surgeon, Src), line form
  (Date, code, Subcategory, Quantity, ASA Code), Modifier / Surgeon / Anesthesia / Anesthetist
  grids. Provider: Primary Care, Attending (required), Family, Referring + Other Providers grid.
- **HCPCS/CPT Modifier Lookup**: multi-select over `hcpcs-cpt-modifier`, columns Mnemonic | Name |
  Level, rail Identifier / Mnemonic / Name / Any Word, Level I / II / All, Selected Items.
- Lookups (F9 or the arrow): ICD (`icd-diagnosis`, at the DRG version), HCPCS/CPT (`hcpcs-cpt`, at
  the HCPCS version), Subcategory (`charge-category`), Anesthesia (`anesthesia-type`), MIS
  Provider (`mis-provider`), Reason for Visit (`reason-for-visit`), Project (`project`), Special
  Study (`special-study`, empty).
- Save (`PUT .../abstract`, sections optional) validates every code against its dictionary
  (422 "… not found"), re-resolves names, replaces the section's rows and writes one `Edit`
  transaction per changed field (e.g. `Diagnosis 1`, `HCPCS/CPT 1` = `00100-54 x1`), source = the
  screen, procedure `ABS.PAT.edit`. Cancel with changes asks "Changes will not be saved. Exit
  anyway?". Logic: `backend/app/services/abstract_service.py`.
- **Check Abstract**: `GET .../abstract/checks`, Warning/Rejection List grouped by screen
  (`abs_inquiry_service.abstract_checks`).
- **Projects** / **Special Studies**: Total Projects, grid, six Comments lines for the current
  project; Special Studies shows Last Edit Dt/Tm and Last User.
- **ABS Inquiries**: tabs Transactions (From / Thru Date, Include Edit / Late / Ignored / Status,
  Compile → `GET .../inquiry-transactions`, keyset, max 200) and Task History
  (`GET .../coding-tasks`).

### Abstract entities

- `account_abstracts` (one per account, unique `account_id`): reason for visit, DRG / HCPCS versions,
  provider mnemonics, other providers / projects / special studies (JSON), last edit.
- `abstract_codes` (growing): `account_id` (indexed), `kind` rfv / dx / px / hcpcs, `seq`, code, name,
  date, flags, modifiers / surgeons / anesthesia / anesthetists (JSON), quantity, subcategory, ASA.
  Unique (`account_id`, `kind`, `seq`).
- `abs_inquiry_transactions` (growing): account, time, type Edit / Late / Ignored / Status, field,
  from, to, user, source, procedure. Index (`account_id`, `txn_at`, `id`).
- `coding_tasks` (growing): account, time, type, to / assigned user, subject, status.
- Seed `backend/scripts/seeds/seed_abstracts.py`: lookup-only dictionaries `charge-category`,
  `anesthesia-type`, `mis-provider`, `reason-for-visit`; `V00000001651` as recorded (VALIDATION,
  RFV A00.0 / A00.1, dx A01.09 … A01.02 on 07/07/26); ~55% of Final / Ready discharged accounts get
  codes and transactions, ~12% coding tasks.
