# Parameters — domain facts

- **Keywords:** `ABS Parameters, ABS Toolbox Parameters, Other Vendor Encoder Parameters, abs-parameters, ABS entry, /api/abs-parameters, Dictionary History records Main/Queries/Facilities/OvEncoder, Query Lookup, Message/Task Type Dictionary, MIS Field Map Type Lookup`
- **Last verified:** `2026-12-06`
- **Reference app version verified against:** `screen recordings in the meditech video scope (EF2 TEST)`
- **Covers:** `/test/abs-parameters, /test/abs-parameters/history, /test/abs-toolbox-parameters, /test/other-vendor-encoder-parameters`

## Storage

- One parameter record for all three screens: dictionary `abs-parameters`, entry mnemonic `ABS`
  (`dictionary_entries.attributes`). No dedicated table; bounded (one row).
- Flat attributes: the Main / Stat Reports / Toolbox Main fields, and the Queries fields prefixed
  `query_`. Nested: `age_ranges` `[[lower, name]]`, `disch_dispositions` `[[disposition, category]]`,
  `facilities` (ordered facility mnemonics), and `facility_settings` / `encoder` / `toolbox`, each
  keyed by facility mnemonic.
- Seeds: `backend/scripts/seeds/seed_parameters.py` + `parameters_data.py` (idempotent). Seed state
  is the record before the recorded session (Last Edit 06/03/26 08:38 product time).
- Lookup-only dictionaries seeded for the screens: `registration-type`, `location`,
  `task-category`, `message-task-type`, `abs-query`, `financial-class` (empty: its lookup shows
  "No matches found", as in the recording). `patient-class` and `field-map-type` are reused.

## API

- `GET /api/abs-parameters` returns the record plus `names` (lookup slug → mnemonic → name),
  resolved with one query per lookup dictionary.
- `PUT /api/abs-parameters` takes any of `main`, `age_ranges`, `disch_dispositions`, `queries`,
  `facility_settings`, `encoder`. 422 on a facility not on the record, a duplicate list entry
  ("Duplicate Entry: …") or a code missing from its lookup dictionary. A save with no change
  writes nothing. Code: `backend/app/services/parameters_service.py`.
- History: each save writes `dictionary_entry_history` rows on entry `ABS`, one per changed
  record (`Main`, `Queries`) or per added / changed / removed instance (`AgeRanges`,
  `DischDispCategories`, `Facilities`, `FacIncludeRegTypes`, `FacExcludeLocations`,
  `FacNewbornRegTypes`, `FacEchartDocuments`, `FacRestrictPtClasses`, `BarLateEditFinClasses`,
  `BarCollectionNotesCats`, `CorrTaskTypes`, `CorrQueryForms`, `EncoderFacilities`, `OvEncoder`,
  `OvEncoderFacilities`, `OvEncoderOverGrpr`). A removed instance is an `edit` row with null values.

## Screens

- Shared primitives in `frontend/components/Parameters/` (ParamScreen, ParamGrid, Fields,
  CodeLookup, FacilityList / CodeListGrid). View shows blue label cells; Edit shows inputs and
  greys the other modes on the rail until Save or Cancel.
- ABS Parameters tabs: Main, Stat Reports, General, Billing, Corr Queues, Coding, Queries. General /
  Billing / Corr Queues values belong to the facility picked in the Facility list. Cancel with
  unsaved changes asks "Changes will not be saved. / Cancel anyway?"; Close asks "Exit anyway?".
- History (`/test/abs-parameters/history`, `?from=toolbox|encoder` for the other screens) reuses the
  Dictionary History activity view (`HistoryActivity`) with Main listing only its own rows. Record
  order and indent follow the recording (Main, Encoder, OvEncoder, EncoderFacilities,
  OvEncoderFacilities, OvEncoderOverGrpr, SelectionFiles, AgeRangesZold, Bar…, then the rest).
- ABS Toolbox Parameters is view only (Report greyed); `?tab=vendor&sub=hdm` opens Other Vendor →
  3M HDM/ProFee. Main / Stat Reports edit labels are flush left in bordered boxes; General labels
  are right-aligned. The (?) field-help marker (`ParamGrid` column `help`, `Fields helpLabels`)
  is drawn on the Inbound Interface Check Override header and the 3M HDM Optional Inbound rows.
- Other Vendor Encoder Parameters edits `encoder` per facility: Interactive Encoder, per patient
  class effective dates with Num / Grouper / Payer rows, Default Field Map Type (MIS Field Map Type
  Lookup), Copy From Effective Date, and ABS Fin. Class Override dates. Patient Class and
  Override views nest under the Facility / Interactive Encoder grid, each level a step right
  (`EncoderPanels.tsx`). In Edit, "Copy From Effective Date" is a field under the date list; its
  lookup lists the other dates and a click copies that date's groupers and field map settings.
  Override dates carry an "Abs Financial Class - Primary" list (+ adds through Financial
  Classes; duplicates → "Duplicate Entry"). Report mode collects
  All / Selected Facilities and opens Print Destination.
