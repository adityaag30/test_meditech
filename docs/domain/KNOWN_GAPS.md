# Known gaps

What is **not** built, what is partially built, and what is known to be wrong.

- **Last reviewed:** 2026-12-06

> **This is the only file in `docs/` that records absence.** A domain file states what
> is true; this one states what isn't. Keeping them apart is not tidiness — a gap
> written inside a truth doc reads as a specification, and the next agent implements it.
>
> Nothing here is a commitment or a work order. It is a record so that the next agent
> recognizes a hole as known rather than re-discovering it, and does not "fix" a
> deliberate omission into existence.

## How to add an entry

One bullet per gap, newest first, in this shape:

```markdown
- **`<short name>`** — `<what is missing or wrong>`. Area: `<domain/<area>.md>`.
  Noticed `<YYYY-MM-DD>`. `<Why it was left: out of scope / blocked on X / deliberate>`.
```

**Close a gap by deleting its bullet** in the same change that closes it — and record
the resulting fact in the owning `domain/<area>.md`. A closed gap left here is
indistinguishable from an open one.

## Open gaps

- **`scroll-arrows-macos`** — Lists marked `scroll-rail` draw the scroll column everywhere, but the
  ▲/▼ buttons from `styles/controls.css` render only in Chrome on Windows / Linux; Chrome on macOS
  draws no scrollbar buttons. Area: [`../DOMAIN_NOTES.md`](../DOMAIN_NOTES.md). Noticed 2026-12-06.
  Platform limit.
- **`person-lookup-filter`** — Person Lookup Filter / Remove Filter stay disabled: the recording shows
  Filter enabled but never uses it. Area: [`record-locator.md`](record-locator.md). Noticed 2026-12-06.
  Not observed in the recordings.

- **`submission-desktop-partial`** — Submission Management Desktop: the rail functions other than
  Home, Worklist and Single Mode are drawn as recorded (dark / dim) but are inactive; Add, Remove,
  Save Selected to New List and Save All to New List are drawn but save nothing (no saved-list
  write path); account check boxes only count the selection. The Saved Worklist, File
  Format and Check Errors List lookups and the recorded toast are not built; Print List is
  disabled; Viewed/Worked and Selected list tabs are disabled. Assigned User still opens the shared
  "Person Lookup" rather than "ABS Worklist User Lookup". The saved criteria's facility list starts
  empty (the recording shows every facility checked).
  Single Mode opens the account on the Coder Desktop route. Assigned User and Worklist Status
  criteria have no data source (Assigned User matches nothing; every account is "Unassigned").
  Area: [`submission-statistics.md`](submission-statistics.md). Noticed 2026-12-05. Not shown in
  enough detail in the recordings.
- **`selection-file-partial`** — Compile Selected Accounts: the Group Fields tab, List Status and
  Halt Background Selection Files are drawn enabled (as recorded) but are inactive — their screens
  were never shown; the Reports tab, Copy from Selection / Worklist, Recheck, Edit a Sort and
  Insert a Key are disabled; compiles run synchronously and Device is always "No Response".
  Area: [`submission-statistics.md`](submission-statistics.md). Noticed 2026-12-05. Not exercised in
  the recordings.
- **`statistics-desktop-partial`** — Abstracting Statistical Desktop: the Specialty, Coder, Worklist
  User, Worklist Status and Provider tabs are drawn enabled (as recorded) but select nothing (no
  grouping data for them); Summary, Productivity, Preferences, Print/Download
  and Download/Display Details are disabled. Date buckets use the UTC registration date, not the
  facility's local day. Area: [`submission-statistics.md`](submission-statistics.md).
  Noticed 2026-12-05. No data source / not exercised in the recordings.
- **`record-locator-partial`** — Record Locator Desktop: Check In, Undo Chk In, Perm Locs, Outguide,
  History and EMR are disabled, as is "Action for Portions Currently Signed Out" (a sign-out of a
  portion already out transfers it). Worklist Appointments and Discharges criteria are shown but
  Compile is disabled for them (no appointment / discharge data); Print List is disabled. Patient
  Lookup: SSN, Policy Num and Age are not searchable; MPM Enc Num, CSID and Family Member are
  disabled; Cancel / OK buttons were added to the footer. Reports menu: Pending Requests,
  Permanent Location and Returned Records have no screens (greyed). Print Destination: only
  Preview produces output. Inferred, not observed: the portion label "<account> <type>", the
  productivity columns (the supervisor relationship is not modelled, so the Supervisor list does
  not filter rows), the Signed Out report columns, and the pending-request sign-out / cancel cells.
  The Supervisor / Person lookups list the fictional staff, not the people named in the recording
  (real identities are never seeded).
  Area: [`record-locator.md`](record-locator.md). Noticed 2026-12-05. Not observed in the recordings.
- **`mrm-report-prompts-partial`** — MRM report prompts record the run but produce no report output
  (no preview was recorded; the scan / folder / form-audit data they read is not in the database,
  so every run answers "No records found."). Unknowns: the full Report Type lists (Folder/User
  shows FOLDER / USER, Current Scan Status SCAN FORMS / ASSIGN FORM ID — only the values seen);
  Include Trailer Summary Report is offered as Y/N; Activity Type is free text; Restrict to stays
  editable for every Activity by and uses the Scan Station Lookup unless USER is chosen (the lookup
  behind SCAN STATUS was not recorded); the Question dialog's Birth Sex is asked but not applied to the
  patient search. Edit Report Schedule shows only the General Info tab read-only (Run Date/Time
  and Action tabs are not selectable; Save and View Report Criteria are greyed, as in the footage); Print's printer list and
  Archive panel were not built. The window's glyph row (help, link, lock, mail, warning) is
  decorative. Area: [`mrm-reports.md`](mrm-reports.md). Noticed 2026-12-05. Not observed in the recordings.
- **`registration-management-partial`** — Registration Management: Soc Sec Num, Soundex Name and
  CSID lookup modes are disabled (no SSN / soundex / CSID data); Filter is inactive. Register stops
  after the Registration Type / Patient / Account prompts (no registration is created — the footage
  never completes one). On the account screen only FPOC → Accessibility is shown; the other section
  tabs and the FPOC sub-tab are disabled and the answers are read only. Function-menu items with no
  observed behaviour (Schedule, Pre-Register, Express, Transfer … EMR) are inactive, so they
  draw greyed where the footage shows them dark; Reports is drawn dark but is inactive. Select
  Account in the lookup's Visit Data view returns to the Account Identifier prompt (as recorded). Home worklist rows open nothing and their Last
  Accessed / Status cells are empty (as recorded). The facility in the title is fixed to `MCHL`.
  No Main Menu entry leads here (see `main-menu-unknown-submenus`). Area:
  [`registration.md`](registration.md). Noticed 2026-12-06. Not observed in the recordings.
- **`grouper-routines-partial`** — Load ABS DRG Update File records the load but shows no
  download / load progress (not in the recording); WEB versions before the Earliest Version cannot
  be loaded (422). The CC Exclusion and GEMs reports stop after Print Destination (runs are
  recorded, no report output). GEMs Overrides opens the same From / To + code form under a
  "GEMs Override" heading (the recording shows nothing beyond that form); Change Code is disabled;
  the GEMs Grouper Versions lookup keeps its Search field (the recording's lookup was empty, so its
  search behaviour is unknown); the GEMs View
  mapping grid layout was not observed (the recording's lookup showed "No matches found"; the seed
  has 42 → 43 diagnosis GEMs, procedure files are empty). Test Case Print is disabled and the
  grouper is a simplified MS-DRG subset (`test_patient_grouper.py`). Scheduled Submission Files have
  no seeded child rows. Area: [`grouper-routines.md`](grouper-routines.md). Noticed 2026-12-05.
  Not observed in the recording.
- **`parameters-unseen-tabs`** — ABS Parameters Coding tab, Toolbox Standard Options / US Options /
  Scanning & Archiving / Normalized Data tabs and the Encoder Interface tab are empty, and Batch
  Grouper is disabled (never opened in the recording). Billing layout is inferred. Toolbox is view
  only; ABS Parameters Report and "Default Disch Dispositions" are disabled; the encoder report
  stops after Print Destination ("Report output is unavailable."). The Facility list +/× tools are
  greyed; list rows are added through their lookup, not inline. Query help icons are not drawn;
  Echart Documents are read only. The Main record's Dictionary History shows the recorded columns
  "Default Most Responsible Provider Type" / "Default Admit Provider Type" nowhere: those two
  fields are not stored. The ABS Fin. Class Override view has no Patient Class list (override
  dates are stored per facility, not per patient class). Area: [`parameters.md`](parameters.md).
  Noticed 2026-12-05. Not observed in the recording.
- **`capacity-recalc-result`** — Recalculate Capacity stores its rows but no result screen is
  shown; OK returns to Other Productivity Statistics. On the statistics rail only Coder Capacity
  and Recalculate Capacity open screens; Yearly and Detail go to the statistical desktop and the
  rest are disabled. Other Productivity Statistics fills Current Capacity from the coder's weekly
  capacity where the recording leaves it blank. Area:
  [`routines.md`](routines.md). Noticed 2026-12-05. Not observed in the recording.
- **`abs-conversion-partial`** — Load File Save only records the volume (status Saved); no file
  is read, so read counts stay empty. The Errors / Validation compiled list layout was not
  observed (a summary row is drawn). The Validation provider / patient class / registration
  service lists are inert. View Abstract, Parameters, Specification, Single Mode and Failure Report
  are disabled. The Initialize OK label is unreadable in the footage. Seeded volumes replace the
  empty grid in the recording. Area:
  [`routines.md`](routines.md). Noticed 2026-12-05. Not observed.
- **`shared-dialog-gaps`** — Print Destination: Print, Download, Mail and Archive only change
  the Printer value; the printer-selection list and archive panel seen in the footage (~00:11:03,
  ~00:11:07 of the transfer-to-permanent-storage recording) are not built (their contents and
  triggers are unreadable). Preferences / Refresh, and Schedule where a report has no schedule,
  are drawn as in the product but do nothing. The context-strip clock omits the "EDT" zone suffix
  (zone labels are not shown). Area: `frontend/components/common/` (no route of its own).
  Noticed 2026-12-06. Not observed in the recordings.
- **`mass-edit-filter-rfv`** — the "Filter Reason For Visit Dx Codes" edit option has no panel
  and Save stays disabled for it. Send Message offers only "Yes - Always Send" and "No". Area:
  [`routines.md`](routines.md). Noticed 2026-12-05. Not observed in the recording.
- **`coder-desktop-unbuilt-functions`** — Coder Desktop function menu items other than Home, Single
  Mode, Summary, Edit / Check Abstract, Projects, Special Studies, ABS Inquiries, History, Record
  Inquiry, Reg Info and Reports have no screen (Workload, Worklist, View Abstract, Batch (Un)Finalize,
  Fix Event, Forms, Charge Txns, Echart, EMR, Patient Accounting, Addl Functions, Forms Management,
  Preferences): they are drawn enabled or dim per screen as recorded but are inactive. Reg Info's
  Demo/Emplr, Prof Contacts, Guarantor and Provider tabs show an empty-state line (their layouts
  were never shown); Insurances and Visit show the account's own fields. The recording shows Reports → Ignored/Late Edits Report and Preferences → ABS User
  Preferences, which have no page in the scope. Opening a worklist from the Home tree was never
  shown; rows only select. Area: `domain/coder-desktop.md`. Noticed 2026-12-06.
- **`coder-desktop-abstract-partial`** — abstract session parts not built. Edit Abstract tabs
  Encoder, APC Group, Visit Data, Financial, Statuses and Claim Code are disabled (not recorded in
  enough detail). ABS Inquiries tabs Checks, Code Edits, File Checks, Coding Worklist Activity and
  PQF History are disabled; Print and View History are disabled. Echart, EMR, Display Other Vendor
  Codes, Display All Charge Codes, Edit Provider Data, Document, View Codes, Cancel/Next and
  Save/Next are disabled. Check Abstract overrides are not saved (checkboxes disabled) and the check
  rules are a fixed set (APC, primary / RFV dx, SSN, attending, county, zip, ethnicity, race). The
  MIS Provider Lookup has no detail panel or Filter. HCPCS/CPT "Subcategory" uses a revenue-code
  catalog (`charge-category`) as an approximation; ASC Group is never filled; the Additional Date
  grid is not drawn. Patient List Criteria, the Recently Accessed worklist, List
  Accounts on Forms Queue and the Forms view (ABS Form Lookup) are not built. Area:
  [`coder-desktop.md`](coder-desktop.md). Noticed 2026-12-05.
- **`coder-desktop-empty-grids`** — the Summary APC grid stays empty (no APC grouping); Record Inquiry's Incomplete
  Records grid stays empty (no deficiency data); History has no account activity log yet, so Compile and Print are
  disabled and its grids are empty (it does not read `abs_inquiry_transactions` yet); the APC "Review" button is disabled.
  Reg Info tabs Demo/Emplr, Prof Contacts, Insurances, Guarantor, Provider, Visit are disabled
  (content not in the recording) and Contacts has no contacts table; Reg Info Edit, Rec Sign Out /
  Return / Request are disabled. Area: `domain/coder-desktop.md`. Noticed 2026-12-06.
- **`coder-desktop-lookup-keys`** — Account Lookup keys Soc Sec Num, Soundex Name, Phone Num, Email and
  CSID, and its Filter / More Detail buttons, are disabled; the Person Lookup (detailed variant) Phone
  key and Filter / Remove Filter are disabled (staff have no phone column). The Account Lookup row
  order for equal names is by account number (the recording's order could not be determined).
  Area: `domain/coder-desktop.md`. Noticed 2026-12-06.
- **`patient-contact-domain`** — Seeded patient emails use the reserved `marlowecoast.invalid`
  domain and 555-01xx phones (no approved non-delivering domain). Area: `domain/coder-desktop.md`.
  Noticed 2026-12-06.
- **`dictionary-desktop-setup-gaps`** — Readmission, Referral Source, Special Study, Submission Schedule,
  ABS User Preferences, ABS Worklist Group, ABS Worklist, Custom Output. Area: `domain/dictionaries.md`.
  Noticed 2026-12-05.
  - Readmission, Special Study, Submission Schedule and Custom Output have no entries (every recorded lookup
    answered "No matches found"), so their record screens were never seen with values. Referral Source (also
    "No matches found" in the recording) carries 11 representative sources so its screens can be used.
  - Tabs never opened in the recording are shown disabled: Submission Schedule Screen / Create, ABS Worklist
    Criteria / Group Fields, ABS User Preferences Coder Desktop / Submission Desktop / Statistical Desktop.
    The action panel's "Reset Users" (User Preferences) is offered greyed; its routine was not recorded.
  - User Preferences: the recording shows no prompt for a person without a record, so only the nine seeded
    users (including KTE3659, the person picked in the recording) have one; picking anyone else answers with
    the not-found error. The menu should open the
    dictionary in Edit (`?mode=edit`), as recorded.
  - Submission Schedule Audit: the printed audit was never shown. It prints the Summary columns of the
    entries with dictionary transactions in the From / Thru window; "Run" has no run log to read, so Run
    alone prints nothing. Preview Close returns to the Report screen, not Audit.
  - ABS Worklist values other than .HCPCS DISCR (criteria type, auto compile, desktop use) are
    representative; StandardCriteria history columns after "From Reg Date" were cut off in the footage.
- **`dictionary-interface-gaps`** — Field Map Type, Field Map, Color Scheme, ABS Form, File Format. Area:
  `domain/dictionaries.md`. Noticed 2026-12-05.
  - Field Map Type "Initialize" and the Field Map Lookup's "Filter" footer button are not built (Initialize is
    offered greyed; Filter is absent). The Field Map upload routine seen in the footage is not built.
  - Problem Lookup "View Hierarchy" is offered greyed (no hierarchy was shown); its results layout and the
    MIS Patient Problem names are representative (the footage never showed a search result). Only
    "If Data Value in File Is" / range From / Thru cells look up problems; "Use This Value" is typed.
  - Field Map maps other than SURGHXMAP, Color Scheme fields / rules other than 1PCSACP01 "Name", the File
    Format Main-tab values and the ABS Form facilities are representative content.
  - File Format tabs Patient Class, Fields, Checks, Billing Info, Administrative and Clinical were never shown
    open: they open empty. The recorded File Format Lookup listed "No matches found"; the seeded formats
    (from an earlier capture) are listed instead.
  - The printed Color Scheme report pages at the framework's row count (2 sheets); the product printed one.
- **`dictionary-abstracting-setup-gaps`** — Patient Class, Patient List Format, Product Line, Product Line
  Rule, Program, Project. Area: `domain/dictionaries.md`. Noticed 2026-12-05.
  - Patient Class tab values are per record; the product keeps them per facility (each tab's Facility grid
    picks the facility whose settings show). Version Info and Claim Info were never shown with a record and
    list only the Facility grid. Main with a record loaded was not recorded either.
  - Only CLIENT's settings, .AMBDAB's columns / details (column 1 multiple fields, detail column 1) and the
    IRF PAI queries are copied from the recording; other patient classes, list formats, programs (page
    sources of all but ALL CODE / CLAIM CODE), COD.COMM queries and the programs after OTHER DATA1 are
    representative.
  - Product Line and Product Line Rules have no entries (their lookups answered "No matches found"); the
    Product Line Rules Map Criteria / Selection tabs and Program States & Checks / Fields tabs are shown
    disabled — their contents were not recorded. Patient List Format Preview / Performance Check likewise.
  - The small blue help icons beside "Default Rule", "Editable Rule", "Required Rule" (Project) and
    "Default Reason for Visit Codes to Dx block" (Patient Class) and the "Facility ▾" header arrow are not drawn.
  - None of these dictionaries offers Edit (the recording shows View / Report only); their report runs and
    printed columns follow the shared customer-dictionary layout, not a recorded printout.

- **`dictionary-access-capacity-gaps`** — ABS Access and ABS Coder Capacity. Area: `domain/dictionaries.md`.
  Noticed 2026-12-05.
  - The Recalculate action links to `/test/recalculate-capacity`, which is not built yet.
  - Keypad / Calculator: the Calculator tab's content was never recorded; it is shown disabled.
  - Grid rows (Restricted Project, Patient Class, Facility, Body Button, Worklist grids, the Override
    tab's extra date-range rows) are not editable: the + / × row tools are not wired (as in other
    dictionaries). Body Button Access radios are read-only.
  - The View / Edit layouts of the Patient Class and desktop tabs are inferred from one recording each;
    the Coder Desktop tab's Edit layout and the Submission Desktop General View were not recorded.
  - Only Cancel asks "Changes will not be saved. Exit anyway?"; the title-bar Close (which asked it in
    the recording) still leaves without asking.
  - Access profile contents other than DIVEST.COD (FULL, Z.*, 1MCP.*) and coder capacities other than
    the 08/31/26 / 08/24/26 values are representative, not copied from the recording.

- **`dictionary-risk-adjustment-gaps`** — HCC/RxHCC Version, CMS-HCC, RxHCC, ICD Diagnosis Mapping to HCC,
  MSA/CBSA Code, MIS ABS Code Edit. Area: `domain/dictionaries.md`. Noticed 2026-12-05.
  - In the recordings every one of these lookups answered "No matches found" (empty TEST content); the seeded
    versions, categories, mappings and CBSAs are loaded content so the screens can be used.
  - Factor values (CMS-HCC / RxHCC relative factors) and wage indexes are representative, not copied from the
    CMS rate announcement / IPPS wage index tables; only one segment set (3 rows) is seeded per category.
  - The ICD mapping screen's Summary action is shown greyed: what it opens was never recorded.
  - The HCC Hierarchy list boxes show one row each with native scrolling; the product's scroll arrows and
    what selecting a row in them does were not recorded (the clone narrows the next level).
  - Only the 2024–2026 payment years (all V28 / V08) are loaded; V24 hierarchies are not.

- **`dictionary-check-claim-gaps`** — Check, Claim Data Set, APGAR Score, Hold Reason. Area:
  [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05.
  - Grid rows are not editable: the + / × row tools under Effective Dates and Data Values are shown
    disabled, and the State, Effective Date, Applicable Programs, Data Values, Data Value Ranges and
    State Subm Fields grids save nothing (the recording shows a new green row but never a saved one).
  - Type, Reg Type Class and the grid sections are read-only in Edit mode; their lookups were not recorded.
  - Instructions editor: Insert Link, Insert Picture, Find, Find Next, Insert Table Row, Cell Properties
    and the Edit (pen) button are shown disabled — what they open was not recorded. The meaning of
    several toolbar icons is inferred from their glyphs (no captions in the footage). Paste uses the
    browser clipboard API and inserts plain text; it does nothing when the browser refuses access.
  - Customer Instructions saves write a `Main` history row (the product's history record name for
    instructions is unknown). Only ABS CODER was recorded; the other five checks, AM.PROVTYP's data
    values and the APGAR / Hold Reason facility assignments beyond the visible rows are representative.
  - Product grids draw their own ▲/▼ scroll arrows; these grids use native scrolling.

- **`dictionary-drg-gaps`** — DRG dictionaries:
  - The Non-CMS DRG lookup is not filtered by grouper and has no entries.
  - The Grouper lookup's Payer sort is unavailable; the Payer Specific Info tab is disabled.
  - The Medicare Grouper help icon is not built.
  - The cost-weight report's "Financial Class Active" radio is recorded but not applied.
  - The `?q=` class qualifier is lost on the History Back link.
  - In the s4 report, the list names (Blue Cross / Employee Health) do not match the seeded class names. Unexplained.
  - The cost-weight form's left inset is approximate.
  - Cost weights other than DRG 001 are derived from base weights, not copied from CMS tables.

  Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05. Not observed in the recordings, or values were unreadable.

- **`dictionary-unobserved`** — Dictionaries: the Component lookup key is shown disabled; new-entry
  creation in Edit mode, View Instance, Preferences / Refresh in Print Destination and the Print /
  Download / Mail / Archive destinations are not built (only Preview runs a report). Pending
  transactions and custom flags are always empty. "Transaction" vs "Current" semantics and the
  report defaults per version (s2 Include Selected vs s4 Include All) are inferred, not observed.
  Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05. Not observed in the recordings.
- **`dictionary-report-pagination`** — printed sheets break at a fixed line budget
  (`frontend/components/DictionaryReportPreview/paginate.ts`), not at the product's page layout;
  the browser document-viewer chrome (zoom, draw, page box) is reduced to a title, page count and
  Close. Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05. Product pagination unknown.
- **`dictionary-him-code-set-sections`** — ICD Procedure tabs Attributes / Clusters are shown disabled,
  and its NonOrAttributes / OrAttributes history sections and MDC VersionData / Words /
  MainIdentifiers sections list only their own (unseeded) rows: their content was never shown. The
  history "View Instance" button stays disabled. ICD Diagnosis Classification has no entries (its
  lookup showed "No matches found"), so its record view, SubClasses and Groupings grids are unfilled.
  Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05.
- **`dictionary-outpatient-gaps`** — Outpatient code sets: the HCPCS/CPT Code Edits and ASC Groups
  tabs are disabled (content never shown); the "PLA Code" lookup sort is not offered and the greyed
  Test Name / Lab Name / Manufacturer / All lookup options do nothing; APG, APG MDC, ASC Group and
  APG Version have no content loaded (lookups show "No matches found"); APC VersionData and HCPCS
  CodeEdit history sections only list their seeded rows; the meaning of "BUV" is unknown; APC
  minimum copayments and weights other than those read in the recordings are derived, not copied
  from CMS addenda; menu navigation into these dictionaries is not wired (video-flows).
  Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-05.

- **`verdana-system-font`** — the UI family is Verdana, which cannot be shipped as a web font;
  browsers without it (most Linux images) fall back to DejaVu Sans / Tahoma, whose widths differ.
  Area: shell (`frontend/styles/tokens.css`). Noticed 2026-12-05. Licensing; deliberate.
- **`shell-unobserved-controls`** — title-bar More, Help and User tiles render but do nothing
  (the recordings never open them); the small status icons at the bottom of the action panel
  (? / link / lock / mail / warning) are not built. Area: shell. Noticed 2026-12-05. Not observed.

- **`source-fidelity`** — the only reference is phone-camera footage of a monitor: colours are
  camera-blended, geometry skewed, font sizes approximate. Screens match the footage visually, not
  pixel-exactly. Area: [`video-scope/BUILD_PLAN.md`](../video-scope/BUILD_PLAN.md) §1.
  Noticed 2026-12-05. Blocked on access to the live product or clean screen captures.
- **`unobserved-behaviour`** — 753 of 929 recorded flows have an unconfirmed trigger, and hover
  menus, validation errors and most write paths beyond what the footage shows are not specified.
  Area: [`video-scope/FLOWS_SCREENS.md`](../video-scope/FLOWS_SCREENS.md). Noticed 2026-12-05. Deliberate:
  unknowns are not guessed.
- **`main-menu-unknown-submenus`** — Clinical, Ancillary, Info Systems, Registration, HIM Reports / System Management / Dictionaries and View Background Jobs draw their ▸
  arrow but have no contents; MPI, Incomplete Records, Release of Information, Subscriber/Guarantor,
  Analyst and Echart desktops, View Locks, View Midnight Run Status, Enter/Edit Chart Job Data, View
  Parameters, List CC Exclusion Table, Purge Submission Status, APG Version and DRG/CMG are
  aria-disabled (no screen). Registration Management has no entry point at all: both recordings
  (s10, s11) start on it and never show how it was opened, so it is reachable only by URL. Area:
  [`main-menu.md`](main-menu.md). Noticed 2026-12-06. Not observed in the recordings.
- **`statistical-productivity-entry`** — the recording opens Coder Capacity from the Statistical
  Desktop's Productivity / "Other Productivity Statistics" view (s5 04:15 → 04:19), which is not built
  (see `statistics-desktop-partial`), so `/test/other-productivity-statistics` is reachable only from
  the capacity routines' own panel, not from the desktop. Area:
  [`submission-statistics.md`](submission-statistics.md). Noticed 2026-12-06.
- **`coder-desktop-reports-partial`** — of the Coder Desktop's Abstracting Reports menu only
  Selection File (Compile Selected Accounts) has a screen; Ignored/Late Edits, Code Edit Warnings,
  Other Vendor Group Report and HAC Diagnosis Report are greyed (their screens were dropped from the
  scope). Area: [`coder-desktop.md`](coder-desktop.md). Noticed 2026-12-06.
- **`main-menu-inferred-behaviour`** — Back / Home / Recent / Frequent and Subdivisions were never
  exercised in the footage: Recent / Frequent list launched items, Subdivisions reopens the session
  prompt, and the prompt's Cancel simply closes it. Area: [`main-menu.md`](main-menu.md).
  Noticed 2026-12-06. Behaviour inferred from labels.
- **`dictionary-unrecorded-tabs`** — tabs whose content never appears in the recording stay greyed:
  Grouper "Payer Specific Info", HCPCS/CPT "Code Edits and ASC Groups", Product Line Rule "Map Criteria" /
  "Selection", ABS Worklist "Criteria" / "Group Fields", ABS User Preferences desktop tabs (the product
  draws them enabled). Grouper lookup's "Payer" sort key is not offered (no payer sort in the entries
  API). Area: [`dictionaries.md`](dictionaries.md). Noticed 2026-12-06.
