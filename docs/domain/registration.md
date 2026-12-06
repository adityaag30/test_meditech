# Registration Management — domain facts

- **Keywords:** Registration Management, Single Mode, View, Account Identifier, Account Lookup,
  search modes, More Detail, visit data, guarantor, insurance, policy number, Registration Type
  History, Register, Registration Type Questionnaire, Home worklists, FPOC, accessibility
  questionnaire, `/api/registration`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings s10 / s11 dated 08/01/2026
- **Covers:** `/test/registration-management`, `/test/registration-management/[account]`,
  `/api/registration/**`; tables `registration_visits`, `account_insurances`,
  `registration_type_history`, `registration_worklists` (+ indexes `ix_patients_phone`,
  `ix_patients_email` on `patients`)

## Screens

- **Title:** "Registration Management (EF2 TEST - TEST) Facility: MCHL HIM Dept: SEFHIM" (the
  recording's Mercy facility → Harborline `MCHL`, account prefix `D`).
- **Single Mode / View** (default, `/test/registration-management`): one Account Identifier
  prompt. Enter opens the Account Lookup in Account Num mode with the typed text; the arrow / F9
  opens it empty.
- **Home** (`?view=home`): long session date in the band, worklist tree reused from the coder
  desktop (`HomeWorklists` with `treeKey`, `accessedLabel="Last Accessed"`, `selectFirstList`).
  Rows come from `registration_worklists` (General Worklists 10, Daily Worklists 13).
- **Register** (`?view=register`): Registration Type (lookup over the `registration-type`
  dictionary via `Parameters/CodeLookup`), Questionnaire (the chosen type's name, read only),
  Patient Identifier and Account Identifier (greyed until a type is chosen).
- **Account** (`[account]`): banner (name, age / sex / birthdate, status reg type location |
  admit – discharge, Special Indicators | account | MRN, EMR number), two rows of section tabs and
  the FPOC → Accessibility questionnaire answers (`registration_visits.fpoc`, schema
  `RegistrationFpoc`). Cancel returns to Single Mode. Opening the account stamps
  `accounts.last_accessed_at` (`POST /api/accounts/{n}/accessed`, shared with the coder desktop),
  which feeds the lookup's Accessed mode.
- **Function menu:** Home, Single Mode; Register and View link to their views while in Single Mode;
  on Home every function except Home / Single Mode is inactive (as recorded).

## Account Lookup

`frontend/components/RegistrationManagement/RegistrationAccountLookup.tsx` configures the shared
`LookupModal` (it differs from the coder desktop lookup in endpoint, columns, detail block and the
More Detail view). Modes and their backing (`GET /api/registration/accounts?key=`):

| Mode | Key | Backing |
|---|---|---|
| Account Num (default) | `account_num` | `accounts.account_number` prefix |
| Med Rec Num / EMR Num | `med_rec_num` / `emr_num` | `patients.mrn` / `emr_num` prefix |
| Name | `name` | `patients.name_key` prefix |
| Phone Num | `phone` | digits formatted as `(305)555-01…` prefix on `patients.phone` |
| Policy Num | `policy_num` | `account_insurances.policy_number` prefix |
| Birthdate | `birthdate` | exact `MM/DD/YYYY` |
| Email | `email` | lower-cased prefix on `patients.email` |
| Accessed | `accessed` | `accounts.last_accessed_at` desc |

Soc Sec Num, Soundex Name and CSID are drawn disabled. The shared keys reuse `_apply_key` from
`account_service.py`. No search text → no request (empty grid), except Accessed. Result columns:
Name, Birthdate, Account Num, Type (`status reg_type`, e.g. "REG ER"), Date, Current Location
(mnemonic), Med Rec Num; detail block left (Other Names, Reg Type name, Age/Birth Sex, Address,
CityStateZip, Phone, Conf Comm Addr, Restrictions) and right (Current Location … Acct Status).
Footer: Prior, Next, Filter (inactive), More Detail; no Cancel / OK (Enter or double-click selects).

**More Detail** (`LookupModal` `subview`): Visit Data, Guarantor, Reason for Visit / Visit Comment,
Insurance (seq order), Registration Type History (`GET /api/registration/accounts/{n}/visit`);
footer Select Account (closes the lookup and returns to the Account Identifier prompt, as
recorded) and Back. The side-panel modes go inactive.

## Data

- `registration_visits` — one row per account (growing): providers (FK `staff_users`), service,
  admission priority / source, reason, comment, special indicators, lookup flags, account status,
  guarantor fields, FPOC answers (JSON).
- `account_insurances` — 1..n per account, `seq` order, `policy_number` indexed.
- `registration_type_history` — 1..n per account (IN accounts sometimes start with an ER row).
- Seed `backend/scripts/seeds/seed_registration.py`: the recorded account `D00000006670`
  (fictional patient Ashworth,Edmund, MRN `B000003708`, EMR `M00003738`, REG ER at D.ED 08/01/26
  04:07, policy `56790`, guarantor `GN00004204`, reason "sick") plus generated rows for every
  account.
