# Routines — domain facts

- **Keywords:** `ABS Coder Capacity, Other Productivity Statistics, Recalculate Capacity, capacity_recalculations, ABS Conversion Desktop, ABS Conversion Initialize, ABS Conversion Volume Lookup, conversion_runs, ABS Dictionary Mass Edit Routine, Inpatient Rehab Dxs Screen, rehab_dxs_screen, /api/coder-capacity/recalculations, /api/abs-conversion, /api/abs-dictionary-mass-edit`
- **Last verified:** `2026-12-06`
- **Reference app version verified against:** `screen recordings in the meditech video scope (EF2 TEST)`
- **Covers:** `/test/abs-coder-capacity, /test/other-productivity-statistics, /test/recalculate-capacity, /test/abs-conversion-desktop, /test/abs-conversion-initialize, /test/abs-dictionary-mass-edit-routine`

## Capacity, conversion, mass edit

### Coder capacity editors

- `/test/abs-coder-capacity` (banner "Turnaround/<year>") and `/test/other-productivity-statistics`
  (banner "Other Productivity Statistics/<year-1> - <year>") share
  `frontend/components/CoderCapacityRoutines/CoderCapacityScreen.tsx` and edit the signed-on
  user's Coder Capacity dictionary entry through `/api/coder-capacity` — the same rows the
  dictionary editor writes (`backend/app/services/coder_capacity_service.py`).
- The capacity grid is the shared `components/Dictionary/CapacityOverride.tsx`; override values
  accept up to 9 digits on the keypad and display with thousands separators (`555,555,555`).
- Cancel returns to the statistical desktop without asking (as recorded). Close, and the rail's
  Yearly / Detail / Recalculate Capacity, open a Confirmation first: "Changes will not be saved." /
  "Exit anyway?"; Yes goes to that destination.
- The right rail (`statistics.tsx`, 190 px so labels stay on one line) lists Daily, Monthly,
  Yearly, Summary, Detail, Coding, Productivity, Coder Capacity, Recalculate Capacity,
  Preferences; on the capacity editor Yearly, Detail and Coder Capacity sit on light bars.

### Recalculate Capacity

- `/test/recalculate-capacity`: Begin Date, End Date (DateModal; the End Date picker opens on the
  Begin Date's month with earlier days greyed) and a Coder list (▲/▼ scroll column) filled from the
  multi-select "ABS Coder Lookup" over coder-capacity entries. All three are required.
- OK posts `POST /api/coder-capacity/recalculations`; each coder gets one row in the growing
  `capacity_recalculations` table (days, total capacity, override days, run_at, run_by). List
  with `GET /api/coder-capacity/recalculations?coder=&cursor=&limit=` (keyset, newest first).
  OK then opens Other Productivity Statistics.

### ABS Conversion

- Volumes live in the growing `conversion_runs` table (`backend/app/models/conversion.py`);
  `volume` is unique. Status is `Saved`, `Loaded` or `Initialized`.
- Desktop views: Home (volume grid, volume descending, keyset paged on scroll), Summary (Volume
  lookup, read-only run detail), Load File (new volume form; Volume defaults to the next number;
  Save creates the run as `Saved`), Errors and Validation (criteria + Compile). Rail 137 px:
  Parameters / Specification / Single Mode read as available on Home but have no action, and are
  greyed in the other views; the Home grid opens with its first row green. Initialize lists the
  desktop's views greyed around its selected Initialize item.
- Leaving a dirty Load File asks "Save changes?". Compile with missing required fields reports
  "A field needs to be filled in." plus one "<field> on WorklistSearchErrors" line per field.
- The Volume Lookup matches on volume number prefixes only, so a letter search returns
  "No matches found".
- Initialize (`/test/abs-conversion-initialize`): choosing All Databases or All Volumes is checked
  by `POST /api/abs-conversion/initializations`, which answers 409 "Can only run ABS Conversion
  Initialize All Volumes in a Conversion HCIS." (or the All Databases wording). Single Volume
  needs Initialize By Volume; OK marks the run `Initialized` (409 if it already is). Disable
  Mutexes is a text box ("No"; a value starting with Y reads as Yes).

### ABS Dictionary Mass Edit Routine

- `/test/abs-dictionary-mass-edit-routine` edits the Patient Class dictionary. Scope: All
  Patient Classes (list excludes) or Select (list includes), and likewise for Facilities.
- "Add Inpatient Rehab Dxs Screen" posts
  `POST /api/abs-dictionary-mass-edit/patient-class/rehab-dxs-screen`
  (`backend/app/services/mass_edit_service.py`). It adds the "Inpatient Rehab Diagnosis Data"
  body button `[button, hot key, label]` and the `rehab_dxs_screen` attribute
  (customer-defined screen, send message, workload recipient group, email notification) to each
  entry in scope. It follows the For Existing policy (keep / add missing / add and update /
  overwrite) and writes one `DictionaryEntryHistory` row (action `edit`, record `Main`) per
  changed entry, all in one transaction.
- The lookups come from the `customer-defined-screen` and `message-task-recipient-group`
  dictionaries (seeded by `backend/scripts/seeds/seed_mass_edit.py`). Label is required, and
  Workload Recipient Group is required unless Send Message is "No".
