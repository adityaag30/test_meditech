# Dictionaries — domain facts

- **Keywords:** dictionary, ICD Diagnosis, ICD Procedure, Major Diagnostic Category (MDC), ICD
  Diagnosis Classification, Diagnosis Source, Code Edit, APGAR Score, File Format, Hold Reason,
  Access, Field Map Type, Check, grouper version, lookup, Dictionary History, CMS System Status,
  Print Destination, report preview, DRG Cost Weight and LOS, ABS Financial Class, DRG
  Reimbursement Rate, Non-CMS DRG, Grouper, Grouper Version, effective date, HCPCS/CPT, HCPCS/CPT
  Modifier, HCPCS/CPT Version, APC, APC Version, APG, APG MDC, ASC Group, HCC/RxHCC Version, CMS-HCC,
  RxHCC, ICD Diagnosis Mapping to HCC, MSA/CBSA Code, wage index, HCC Hierarchy, Check Level, Standard
  Instructions, Customer Instructions, State Subm Fields, rich-text editor, Claim Data Set, Data Values,
  ABS Access, Patient Class, Body Button, Submission Desktop, Statistical Desktop, ABS Coder Capacity,
  Daily Coding Capacity, Override Capacity, Keypad, Person Lookup, New Coder, Patient Class, Patient List
  Format, Product Line, Product Line Rules, Program, Project, Readmission, Referral Source, Special Study,
  Submission Schedule, Audit, Date / Time, ABS User Preferences, ABS Worklist, ABS Worklist Group, Custom Output, Field Map, Field Map Type, Problem Lookup,
  MIS Patient Problem, Color Scheme, ABS Form, editable grid,
  `/api/coder-capacity`, `/api/staff`,
  `/api/dictionaries`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings dated 08/01/2026
- **Covers:** `/test/dictionaries/**`, `/api/dictionaries/**`, `/api/facilities`, `/api/users/me`, `/api/staff`,
  `/api/coder-capacity/**`

## Routes

| Route | Screen |
|---|---|
| `/test/dictionaries/[dictionary]` | empty View screen (`?mode=edit` for Edit, `?version=` on versioned dictionaries) |
| `/test/dictionaries/[dictionary]/[entry]` | one record (entry = URL-encoded mnemonic) |
| `/test/dictionaries/[dictionary]/[entry]/history` | Activity (Dictionary History) / CMS System Status tabs; Back returns to the record |
| `/test/dictionaries/[dictionary]/audit` | audit criteria (Submission Schedule); OK → Print Destination → preview |
| `/test/dictionaries/[dictionary]/report` | report criteria; OK → validation Error dialog or Print Destination |
| `/test/dictionaries/[dictionary]/report/preview?run=` | printed sheets of one report run (Close → criteria) |

All screens are one generic set (`frontend/components/Dictionary/`,
`frontend/components/DictionaryReportPreview/`) driven by a per-dictionary definition in
`frontend/lib/dictionaries/<file>.ts`, registered in `frontend/lib/dictionaries/index.ts`.
Definitions hold layout only (fields, tabs, lookup columns, history records/columns, report
criteria and printed columns); every value comes from the API. Types:
`frontend/lib/dictionaries/types.ts`; shared builders (`standardDefinition`, `compactReport`,
radio helpers): `frontend/lib/dictionaries/common.ts`.

## Entities (`backend/app/models/dictionary.py`, `reference.py`)

- `dictionaries` — one row per dictionary: slug, title, key label, lookup title, `versioned`,
  `editable`, `has_facilities`, `edit_controls` (JSON, null = "Edit Controls Using Default
  Definition").
- `dictionary_entries` — unique `(dictionary_id, version, mnemonic)`; unversioned dictionaries
  store version `""` (API returns `null`). `search_mnemonic` / `search_name` are upper-cased,
  space-collapsed copies used for prefix search. Dictionary-specific fields live in
  `attributes` (JSON). `dictionary_entry_words` indexes name words for the "Any Word" lookup.
- `dictionary_entry_facilities` (ordered), `dictionary_entry_history` (action `new`/`edit`,
  record section, user, client, changed field values), `dictionary_queue_status` (CMS queues),
  `dictionary_report_runs` (criteria, format, destination, copies, run by/at). It stays separate from
  the shared `report_runs`: each run has a real FK to its dictionary, a version and a report format.
- `dictionaries.numeric_keys` marks numeric mnemonics (MDC): `dictionary_entries.sort_mnemonic`
  holds the Mnemonic-sort key (zero-padded there, else `search_mnemonic`), so lookups list 1, 2 … 10.
- `dictionaries.version_dictionary` names the dictionary whose entries are this one's versions
  (HCPCS/CPT → HCPCS/CPT Version, APC → APC Version, APG / APG MDC → APG Version); otherwise a
  versioned dictionary is kept by grouper version — the entries of the `grouper-version` dictionary
  (read through `grouper_versions()` in `backend/app/services/reference_service.py`). `dictionary_entries.category` is a lookup partition:
  HCPCS level (`I` / `II`) on HCPCS/CPT and Modifier entries, code-edit type (`DX` / `HCPCS`).
- `facilities` (MIS Facility; `is_hospital` marks the inpatient hospitals that the abstracting
  routines' lookups list with `GET /api/facilities?hospitals=true`), `staff_users` (Person Lookup,
  `GET /api/staff`, keyset-paged 20 per page, max 100). Grouper versions 39 … 43.1 are Grouper Version
  Dictionary entries (`attributes.effective_date` / `code_set`; current = latest effective on or
  before today).

Growing: entries, entry words, entry facilities, history, report runs. Bounded: dictionaries,
facilities, staff users, grouper versions, queue status.

## Behaviour

- Lookups: keyset `{items, next_cursor}`, prefix search only (`sort` identifier | mnemonic |
  name | any_word; `status` active | inactive | both). Grouper versions list in product order
  (year descending, base version before its `.1`).
- Edit Save (`PUT /entries/{mnemonic}`) writes the entry and one `edit` history row (record
  Main, current user, user's default device as Client) in one transaction; no row when nothing
  changed; 409 on a non-editable dictionary (ICD Diagnosis, Field Map Type).
- History: Record "Main" lists every transaction; another record narrows to that section.
  Booleans print as `Y` / `N`. "Current" adds the Date/Time · User · Device transaction grid above
  the Record list, greys records with no rows in the entry's recent transactions, and drops the
  User / Client columns from the History grid. No filler rows under the History grid.
- Report: Include = Range makes From / Thru Mnemonic required — client and server answer
  "N fields need to be filled in." (one field: "A field needs to be filled in.") with "From Mnemonic
  on Report" / "Thru Mnemonic on Report".
  Only the Preview destination produces a run (others 422). Printed rows follow the
  `(sort_mnemonic, id)` keyset, so numeric keys print in numeric order. Printed title is
  `<dictionary title> (<Summary|Detail>)`, site `EFS TEST`; Detail of a facility dictionary
  lists every facility of the entry one per line. Seeded runs (`_REPORT_RUNS` in
  `backend/scripts/seeds/seed_dictionaries.py`): Color Scheme Summary (08/01/26 11:10) and Hold Reason
  Detail (08/01/26 10:52), the two previews the recording shows.
- Seeded timestamps are the recording's US Eastern wall-clock times converted with DST
  (`eastern_to_utc` in `backend/scripts/seeds/seed_utils.py`): EDT +4 h, EST +5 h.
- Customer dictionaries (APGAR Score, File Format, Hold Reason) label the View action "Summary View"
  on the report screen only (`reportViewLabel`); their record screens say "View".
- APGAR Score and Hold Reason are view-only (no Edit action; `editable` false) and show a centred
  narrow form (no tab strip) with a Facility grid of the entry's facilities (grid attribute
  `facilities`, rows pickable — the picked row turns green). APGAR entries apply to nine facilities
  (Facilities history rows 03/26/26 14:14); Hold Reason has 35 reasons whose Name order matches the
  product's lookup (3M Update Issue … Facility Specific Reas 1 …); its lookup opens on Name / Active.
- Saving an entry whose Source is `Standard` sets it to `Modified` (recorded in the same history row)
  — `update_entry` in `backend/app/services/dictionary_service.py`.

- HIM code-set dictionaries (`frontend/lib/dictionaries/him-code-sets.ts`): ICD Procedure
  (ICD-10-PCS table 001 cerebral-ventricle bypass codes, every grouper version; tabs Main /
  Attributes / Code Edits / Clusters; SNOMED and OR-attribute blocks), Major Diagnostic Category
  (MDC 1–25, every version; numeric order; no tab strip; separate Source block), ICD Diagnosis
  Classification (Class / Active / Name, SubClasses and ICD-9 / ICD-10 Groupings grids; lookup keys
  Identifier / Number / Name, default Name; no entries), Diagnosis Source (17 standard sources,
  centred form, lookup shows a Source column). None are editable (View / Report only).
- History sections with instances (`HistoryDef.sections`): rows of such a record carry
  `changed_fields.instance` (one cell per instance column). The screen lists Instances (rows of one
  transaction in write order), then the History grid of the selected instance (When / Action
  [/ User / Client] + section columns). `transactions: true` also shows the entry's Date/Time /
  User / Device grid above the Record list and scopes instances to the selected transaction.
  `mainRecordOnly` makes Main list only Main rows (ICD Procedure, MDC).
- Report criteria: Include = Selected with an empty list is also required ("<list label> on
  Report"). One missing field reads "A field needs to be filled in."; more read "N fields need …".
- Lookups that find nothing replace the grid with "No matches found".
- Definition options: `hideTabStrip`, `formWidth` (centred form), `keyBoxWidth`, field-block
  `gap`, Main-tab `grids`, lookup `sortLabels` and the `source` column.
- Empty screens: a versioned dictionary's Version field (and Code Set) opens empty and focused, also
  on the report ("* Version", required); a version is chosen with `?version=`. Change Version is greyed
  until then and once a record is loaded. The footer always shows Cancel (greyed with no record).
  `reportNeedsEntry` greys Report on the empty screen (APC, Color Scheme, Diagnosis Source,
  Readmission, Special Study, ABS Worklist). Summary and extra actions without a route are offered
  inactive (normal colour, no action). Report arrival focus falls on the first chosen radio option,
  drawn green while focused. Grids and report list boxes always draw their scroll column.
- Layout options: `formWidth` is CSS px at 1920 and scales with the viewport; `formInset` sets a
  left-aligned form's insets (Grouper, HCPCS/CPT); report `entryList.listWidth` / `rangeInputWidth`
  (default list width fits its header on one line); the wide report column sits ≈2.6% right of
  centre; grid `firstRowCurrent` (first row green), `boldHeader`; panel `weights`; field
  `required: "always"` (Field Map keeps its "*" with a record loaded); `keyShowsNameValue` and dated
  values `joinKey` (DRG Reimbursement Rate: key shows the class name, Effective Date shares its frame).
- Report preview (`frontend/components/DictionaryReportPreview/`): columns pack to their printed
  width (last column takes the rest), plain 15 px lines on Summary, ruled sections on Detail, regular
  weight title.

- DRG dictionaries (`frontend/lib/dictionaries/drg.ts`, seeds `backend/scripts/seeds/drg_data.py`,
  `seed_drg_dictionaries.py`). No per-dictionary tables: each fits `dictionary_entries.attributes`.
  - ABS Financial Class: lookup-only dictionary (18 classes, 01 Medicare PPS … 99 Self Pay); no
    screen of its own, registered in `lookupOnly`.
  - DRG Cost Weight and LOS: versioned, one entry per (grouper version, MS-DRG).
    `attributes.data` rows are `[class, YYYYMMDD, cost weight, ALOS, GLOS, SSO, IPPS]`, keyed
    (class, effective date) like the product's "Data" multiple; `STANDARD` / `STD.LTC` rows are the
    national tables. The record needs ABS Financial Class (`?q=`) plus Effective Date; it shows
    "Values for DRG Data" beside "View Latest Data". History record "Data" has one instance per row.
  - DRG Reimbursement Rate: one entry per class; `rates` `[[YYYYMMDD, rate]]`,
    `facility_rates` `[[YYYYMMDD, facility, "Y", rate]]`. Picking a date fills the Standard Rate
    and the Facility / Active grid; the selected facility's rate shows below the grid.
  - Non-CMS DRG: versioned, qualified by Grouper Name (`attributes.grouper`); footer "Change
    Grouper". It has no entries, and its lookup shows "No matches found".
  - Grouper: Main tab (3M Payer, Medicare Grouper, Facility / Program / Active and DRG Related
    Data / HL7 grids); the lookup adds a Payer column (mnemonics as recorded, e.g. `AP NY` with a
    space, which sorts before `APC`). Grouper Version: Code Set and Effective Date,
    plus history instances `DictDownloadFileVersion` (`[version, file]`).
- Dated values (`DatedValuesDef`, `backend/app/services/dictionary_dated.py`):
  `GET /entries/{mnemonic}/effective-dates?version&qualifier` lists a record's dates newest
  first (422 when the qualifier is required but missing). Report criteria Effective Date From /
  Thru keep the rows in effect during the range: each class's latest row on or before From, plus
  every row up to Thru. A qualified dictionary's report requires "<qualifier> on Report".
- Lookup attribute columns: `?attrs=a,b` (up to 6 keys) fills `EntrySummary.extra`. A definition
  can show different columns for the Name sort (`nameColumns`) and for multi-select
  (`multiColumns`). Report date arrows open the `DateModal` calendar
  (`frontend/components/common/DateModal`).
- More definition options: `versionCodeSet`, `wideBoxes`, `keyShowsName`, `keyRequired`,
  `qualifier`, `datedValues`; report items `version` (editable), `dates`, `qualifier`; entry-list
  `showNames` / `wideList`.

- Outpatient code sets (`frontend/lib/dictionaries/outpatient.ts`, seeds
  `backend/scripts/seeds/outpatient_data.py`, `seed_outpatient_dictionaries.py`). No new tables.
  - `GET /api/dictionaries/{slug}/versions` lists a dictionary's versions (grouper versions, or the
    entries of its version dictionary in Grouper Version shape); the version lookup title comes from
    `DictionaryInfo.version_lookup_title` (e.g. "APC Version Lookup"). A version-dictionary version
    must be one of its entries; the default is the latest with `effective_date` on or before today.
  - HCPCS/CPT Version (2021–2026) and APC Version (quarterly 20211001 … 20260701) entries sort newest
    first (`sort_mnemonic` = 99999999 − YYYYMMDD).
  - HCPCS/CPT: every code in every version; Level is `category`. Type checks block, PLA titled
    block, wrapping Long Description; 0005F's long description exists only in 20260101 and arrived
    as LongDescription history rows (instance 20260101). Lookup: info icon per row, Level filter
    (`?category=`), greyed Test Name / Lab Name / Manufacturer / All options.
  - HCPCS/CPT Modifier: Level, Anesthesia, Long Description; unversioned. `2P` is loaded inactive
    (`INACTIVE_MODIFIERS`), so the default Active lookup runs 1P … 27, 32 as recorded.
  - APC: entries in 20251001 … 20260701; rate = weight × 89.169, copayments 20 % of rate; 709 is a
    fixed-rate status-G drug (3710.000, national copayment 0.00, VersionData edit 06/25/26 14:46 EDT).
  - APG, APG MDC, ASC Group and APG Version have dictionary rows but no content loaded.
  - Report `attribute_filters` match `yes` / `no` / `all` or an exact value; key `category` filters
    the entry's category (HCPCS report Level radio). Report rows return `category` in `attributes`.
  - Report criteria without a version list "Version on Report" as required.
- Definition options added with these: field-block `title` and `variant: "checks"`, field `wrap`,
  `versionBoxWidth`, `keyInputWidth`; lookup `categoryFilter`, `categoryLabel`, `disabledOptions`,
  `rowIcon`, `multiHidesStatus`, `category` column; history `recordDepth`; entry-list `category`.
  The version lookup is `frontend/components/Dictionary/VersionLookup.tsx`; without a `slug` it is the
  Grouper Version Lookup used by the grouper screens (Load Status, CC Exclusion, Test Patient).

- Risk-adjustment and wage-area dictionaries (`frontend/lib/dictionaries/risk-adjustment.ts`, seeds
  `backend/scripts/seeds/risk_adjustment_data.py`, `seed_risk_adjustment_dictionaries.py`). No new tables.
  - HCC/RxHCC Version (2024, 2025, 2026; newest first): Effective Date, HCC Model Category Version and
    `attributes.hierarchy` rows `[HCC Category, parent, child]` (CMS-HCC V28 and RxHCC V08 hierarchies).
    The HCC Hierarchy panel (`HierarchyDef`, `frontend/components/Dictionary/HierarchyPanel.tsx`) lists the
    categories, then the parent codes of the picked category, then the child codes the parent drops.
  - CMS-HCC (`hcc`) and RxHCC (`rxhcc`): versioned by HCC/RxHCC Version (numeric keys), `factors` rows
    `[segment, relative factor]` in the captioned Factors grid. CMS-HCC offers View only (no Report).
  - ICD Diagnosis Mapping to HCC: versioned; key = ICD-10-CM code; `cms_hccs` / `rxhccs` rows
    `[category, name]`, booleans `cms_hcc` / `rxhcc` feed the report's CMS-HCC / RxHCC radios. Its Version
    field is captioned "HCC/RxHCC Version"; its action panel lists Summary (greyed) above View.
  - MSA/CBSA Code: 30 CBSAs; `wage_index` rows `[MM/DD/YY, index]` newest first (FY2024–FY2026);
    History record WageIndex has one instance per effective date. Lookup opens on the Name sort.
  - MIS ABS Code Edit: every code edit carries `code_type`, `criteria_type`, `warning_message` (shown in
    the Code Edit Warning Message box); procedure edits have category `PROC`. Its own lookup opens on
    Mnemonic (Mnemonic | Name); the code-edit lists of ICD Diagnosis / ICD Procedure / HCPCS reports open
    on Name (entry-list `sort: "name"`). Report: Include / Active, Code Edit list with + / ×, Format.
- Definition options added with these: `hierarchy`, `versionLabel`, `hideReport`, `summaryAction`;
  grid `title` / `gap`; lookup `nameColumnWidths`; entry-list `sort`; `listReport(..., { radios })`
  and the shared `activeLookup` / `listSummaryColumns` / `codeHistory` / `readOnly` in `common.ts`.

- Check and Claim Data Set (`frontend/lib/dictionaries/check.ts`, seeds
  `backend/scripts/seeds/seed_check_dictionaries.py`). No new tables.
  - Check: 6 standard checks (ABS CODER … ABS PROC DATE, Last Edit 11/20/25 10:10). Main tab is four
    framed panels (`panels`): key · identity (Mnemonic / Active / Name / Source / Reg Type Class) +
    State grid · Check Level checklist (`level_field` … `level_encoder`; "Field" only on the empty
    screen) + From / Thru Effective Date grid + Fail Action / Fail Message · Applies to All Programs +
    Applicable Programs grid. Tabs: Standard Instructions (`standard_instructions`, read-only text),
    Customer Instructions (`customer_instructions`, HTML from the rich-text editor, saved through the
    entry PUT in Edit mode), State Subm Fields (`state_subm_fields` grid, Field Label / Field Type).
    On an instructions tab the top strip disappears and the other sections become footer buttons
    beside History. After Save the screen returns to the empty Check screen.
  - Claim Data Set: AM.PROVRES (data values EOJ5100, EOJ6017) and AM.PROVTYP; `category` holds Type
    (`List`). Panels: key + Mnemonic / Active / Name · Type / Use Dictionary / Panel Code · Data
    Values · Data Value Ranges (From / Thru). Lookup opens on Name (Name | Active | Mnemonic | Type)
    and offers a Type sort (`sort=category`: keyset on `ix_dictionary_entries_category_key`, typed
    prefix matched case-sensitively).
- Definition options added with these: `panels`, group `plain` / `indent` / `variant: "checklist"`,
  field `required` (the "*" shows only on the empty Edit screen) and `emptyOnly`, grid
  `plainHeader` / `rowTools` / `currentFirst` / `selectable` and attribute `facilities`, tab `grid`
  and `richText`, `reportViewLabel`. Editor: `frontend/components/Dictionary/RichTextTab.tsx`
  (contenteditable + `document.execCommand`, output cleaned by `frontend/lib/sanitizeRichText.ts`).
  The footer's Change Version button only shows on versioned dictionaries.

- ABS Access (`frontend/lib/dictionaries/access.ts`) and ABS Coder Capacity (`coder-capacity.ts`); seeds
  `backend/scripts/seeds/seed_access_capacity.py`.
  - Access: 7 profiles (DIVEST.COD … 1MCP.VIEW); lookup opens on Name / Active. Tabs Main · Patient Class ·
    Coder Desktop · Submission Desktop · Statistical Desktop (the last two with General | Worklist sub-tabs,
    attributes prefixed `sub_` / `stat_`). View draws blue label cells unframed; Edit draws plain labels in
    framed panels with radio buttons. Patient Class rows (`patient_classes`) pick which
    `patient_class_facilities` (`[class, facility, facility name, button access, per row]`, mnemonic in Edit,
    name in View) and `body_buttons` (`[class, button, label, None|View|Edit]`) rows are listed.
    Collection-note applications are the list `collection_note_apps` (+ `include_collection_notes`).
  - Coder Capacity: key = a staff user (Person Lookup, `GET /api/staff`). Typing / picking a person with no
    record in Edit asks "New Coder?"; Yes → `POST /api/coder-capacity/coders` (name from the staff user, `new`
    history row). Main: `capacities` rows `[YYYYMMDD, Sun … Sat]` (Effective Date list newest first + Daily
    Coding Capacity grid, values entered with the Keypad), saved through the entry PUT. Override: From / Thru
    Date → `GET …/coders/{coder}/days` (≤ 366 days; Current Capacity = weekday value of the latest effective
    date on or before the day); Override Capacity cells use the Keypad and Save sends
    `PUT …/coders/{coder}/overrides` (history record `Override`). Overrides live in the growing table
    `coder_capacity_overrides` (unique coder + day, both indexed) because they are one row per coder per day;
    `backend/app/services/coder_capacity_service.py` is the read/write path for the capacity routines too.
    Action panel adds Recalculate.
  - Edit-mode Cancel with unsaved changes asks "Changes will not be saved." / "Exit anyway?" (every dictionary).
- Definition options added with these: tab `form` / `subTabs` (`TabFormDef`, rendered by `TabForm.tsx` through
  the shared `FormBody.tsx`), tab `capacity`, `extraActions`, `personKey`; group `variant: "radios"`,
  `plain: "edit"`, `titleKey`, `listAttribute`; field `options` / `radios`; panel `editOnly`; grid column
  `index` / `editIndex` / `radios` and grid `linkedTo`. Shared primitives: `common/KeypadModal`,
  `common/PersonLookup`, `ErrorDialog` `onYes` (Confirmation Yes / No).

- Abstracting setup dictionaries (`frontend/lib/dictionaries/abstracting-setup.ts`, seeds
  `backend/scripts/seeds/abstracting_setup_data.py`, `seed_abstracting_setup.py`). No new tables; none editable.
  - Patient Class: 8 classes (AMB … SDC). They are the source of the class names ABS Access stores literally in
    `patient_classes` / `patient_class_facilities` / `body_buttons` (the access seed takes the names from
    `PATIENT_CLASS_NAMES`). Tabs in a 4 × 2 strip; every tab starts with the Facility / Active grid (the entry's
    facilities). Code Edits & Checks: `checks` rows `[check, action, field, screen, final]` (`Y` = ✓), the picked
    check lists its `check_effective_dates`. Screen Options `body_buttons` `[program name, hot key, label]` name
    Program Dictionary programs. History record Facilities has one instance per facility.
  - Patient List Format: 36 formats; Type is the entry `category` (lookup column "Type", attribute column Public).
    .AMBDAB carries Columns (`columns` rows start with the column number that `multiple_fields` rows refer to),
    Modifier, Sort By and Details (`detail_columns` → `detail_rows`). Preview / Performance Check tabs only on the
    empty screen. Edit controls from MCHEF2.T.STD (as Patient Class).
  - Product Line / Product Line Rules: dictionary rows only (no entries); key "Product Line" / "Product Line Group".
  - Program: 23 abstracting programs (3M … VISIT, Standard, 11/20/25 10:09); ABS Access's "Diagnosis, Procedure,
    HCPCS and Status" body button is program ALL CODE. Main lists the type, page sources and field-map settings.
  - Project: COD.COMM and IRF PAI; numbered `queries` rows `[mnemonic, query, default, default string, default
    rule, editable, editable rule, required, required rule]`; the picked query fills the Default … Required Rule
    block. History record Facilities shows transactions and one instance per facility.
- Definition options added with these: `tabColumns`, tab `emptyOnly`; panel `unframed` / `row`; grid `numbered`,
  column `check`; group `pickedFrom` (+ field `cell`) and checklist `columns` (a columned list checklist keeps its
  boxes in View); `pairedReport` in `common.ts` (Include | Active above the list panel); `standardDefinition`
  accepts `tabs`, `panels`, `report`. Grids on `facilities` read `[name, "Yes"]` rows (Facility / Active).

- Desktop setup dictionaries (`frontend/lib/dictionaries/desktop-setup.ts`, seeds
  `backend/scripts/seeds/desktop_setup_data.py`, `seed_desktop_setup.py`). No new tables; only User Preferences
  is editable.
  - Readmission, Special Study (Facility grid), Submission Schedule (key "Schedule"; File Format, Output) and
    Custom Output (Program Type, Custom Report, then the fixed "Report Designer Specifications for Selection
    File Reports" text, definition `note`) are set up without entries. Referral Source (HIM Dept) has 11
    Customer entries (`REFERRAL_SOURCES`; HMO inactive).
  - ABS Worklist: 20 worklists (16 Standard `.ACCT CHCKS` … `.UNDEFINED ACCT`, 4 User-Defined `AMB.PATLIST`,
    `DIVEST.*`); attributes `criteria_type`, `auto_compile`, `generate_file_number`, `suppress_viewed_worked`,
    `copy_from`, `desktop_coder`, `desktop_sub_file` (Use for Desktop Coder / Sub File). Lookup Mnemonic | Active
    | Name | Source. `.HCPCS DISCR` has two `new` Main transactions (11/20/25 10:10, 04/28/26 16:11 from
    MCWPRAS03EFL2). History record StandardCriteria has its own grid columns (`recordColumns`).
  - ABS Worklist Group: `.DAILY`, `.GENERAL` (Last Edit 12/10/25 11:28), `.MYSAVED`; `attributes.worklists` lists
    each group's worklist mnemonics in Coder Desktop home-tree order (General: `.LIST FORMS QUEUE` …
    `.RCR REVIEW`; Daily: `.CANCEL ACCT`, `.HCPCS DISCR`) — the source for the desktop worklist tree.
  - ABS User Preferences: key "User" = a staff user (Person Lookup, `personKey` without `newPrompt`); one entry
    per `USER_PREFERENCES` user (mnemonic / name from `staff_users`; KTE3659 Ackland,Marisela is the person the
    recording picks). Main is a framed panel with plain labels; Active is
    edited in Edit mode.
  - Submission Schedule Audit (`/test/dictionaries/[dictionary]/audit`, definition `audit`): * From / Thru
    Date/Time (Date / Time dialog), Action / Run checkboxes, Include, the schedule list. OK posts a report run
    whose `criteria.audit` (`from_at` / `thru_at` UTC, `actions`, `runs`) keeps the entries with history rows in
    the window (`ix_dictionary_entry_history_entry_when`); title "<dictionary> (Audit)"; Thru before From → 422.
- Definition options added with these: `audit`, `note`, history `recordColumns`, report items `dateTimes` /
  `checks`, `extraActions` without `href` (greyed). `DateModal` `withTime` is the "Date / Time" dialog (Hour /
  Min lists, Time, Now). In Edit mode with a record loaded the header Close asks "Changes will not be saved." /
  "Exit anyway?" (every editable dictionary).

- Interface dictionaries (`frontend/lib/dictionaries/field-map.ts`, `customer.ts`; seeds
  `backend/scripts/seeds/interface_data.py`, `seed_interface_dictionaries.py`). No new tables.
  - Field Map Type (HIM Dept): 9 standard types (Authorization … State Casemix; "Encoder Interface" has mnemonic
    `Encoder`), `allow_multiple_maps`; centred form, Source / Allow Multiple Maps block below the identity block;
    action panel adds Initialize (greyed). Its "MIS Field Map Type Lookup" opens on Name / Active; over a Field Map
    record the same lookup lists Name | Mnemonic without the Active keys (grid-column lookup override).
  - Field Map (editable, key "Map"): 24 maps (SURGHXMAP Active Problem Surgical Events, Type Authorization, Last Edit
    12/10/25 15:44, plus
    ADM / CL / COND / CONV maps). Attributes `allow_reverse_map`, `from_dictionary`, `to_dictionary`,
    `maximum_length`, `types` / `values` / `ranges` (rows), `for_other_data_values` (Use Default Value | Return
    Original Value), `other_data_default_value`, `no_data_value_use`. In Edit the Type list, the value map and the
    "If Data Value is in the Range" grid are typed (editable grids) and saved through the entry PUT; Type cells look
    up Field Map Types, problem-value cells open the Problem Lookup. Cancel / Close with changes asks
    "Changes will not be saved." / "Exit anyway?".
  - MIS Patient Problem (`patient-problem`): lookup-only (`fieldMapLookups`), "Problem Lookup" with "Search For",
    no side keys, nothing listed until a search is typed, View Hierarchy greyed.
  - Color Scheme (HIM Dept, view only): 34 schemes; Type is the entry `category` (lookup Name | Active | Mnemonic |
    Type, opens on Name / Active). `fields` list (selectable) drives the `rules` grid (`[field, evaluate for color,
    modifier, operator, value one, value two, fg, bkg]`); style cells are painted in the colour they name. Report:
    Include | Active, Color Scheme list + From / Thru, Format; printed Mnemonic | Name | Active | Type.
  - ABS Form (`form`, view only): ABS Patient Abstract, SCVLOC Service Location Detail; tabs Main | Facility (both
    the key, identity block and Facility / Active grid of the nine acute facilities).
  - File Format: tabs Main · Patient Class · Fields · Checks · Billing Info · Administrative · Clinical; Main lists
    identity, File Program … Allow Period/Month Override, Outbox Connection, Max Fatal Errors / Primary / Alt Field
    Map Type, Sort Order / Sort Field (`sort_fields`) and Facility / Active; action panel Summary (greyed) / View;
    lookup opens on Mnemonic / Active.
- Definition options added with these: grid `editable` (rendered by `GridEditor.tsx`; + / × insert above / delete
  the current row; blank rows are dropped on Save), column `lookup` (`GridLookupDef`) and `swatch`, panel `boxed`
  (with `row`: each item framed), lookup `searchLabel` / `searchRequired` / `hidePanel` / `inactiveButtons`,
  `EntryLookup` `override`; `standardDefinition` accepts `summaryAction` / `extraActions`.

## Adding a dictionary

1. Seed a `dictionaries` row and its entries (`backend/scripts/seeds/dictionary_data.py`,
   `seed_dictionaries.py`).
2. Write a definition and register it; a standard one is a single call:

```ts
export const holdReason = standardDefinition({
  slug: "hold-reason",
  reportViewLabel: "Summary View",
  title: "Hold Reason Dictionary",
  reportLabel: "Hold Reason",
  facilities: true,
  history: { records: ["Main", "Facilities"], columns: baseHistory },
});
```
