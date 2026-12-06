# Domain Notes — MEDITECH Expanse · index

- **Reference app:** MEDITECH Expanse web client (Abstracting/Case Mix, HIM, Medical Records Management, Registration), observed from screen recordings
- **Build plan (routes, entities, build order):** [`video-scope/BUILD_PLAN.md`](video-scope/BUILD_PLAN.md)
- **Official API docs (if public):** `<URL — consult BEFORE building any endpoint>`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings dated 08/01/2026 (product dates in the footage)

> **This file is an index, not a corpus. Hard cap: 150 lines.**
>
> It holds only the domain facts that are **global and bounded** — the ones that do not
> grow as the app does. Everything that grows — entities, per-surface behavior, endpoint
> quirks — lives in `docs/domain/<area>.md` and gets a row in the table below.
>
> If this file is getting longer, it is holding detail that belongs in a domain file.
> Move it. The cap is what keeps the index readable in one un-truncated read, which is
> the only thing that makes it trustworthy.
>
> The `<...>` placeholders are TODOs, not blockers; never invent a fact to fill one, and
> never treat a recorded fact as stale without checking. Read
> [`docs/domain/README.md`](domain/README.md) before recording your first fact.

## Surfaces → domain files

The router, and the regression-sweep target list. One line per route; the detail behind
a route lives in that route's domain file. An area with no route of its own (a shared
entity group, a background job) still gets a row — put `—` in the Route column.

| Route | Renders | Domain file |
|---|---|---|
| `/` | `<app shell + main list>` | [`domain/<area>.md`](domain/<area>.md) |
| `/test/dictionaries/**` | dictionary View/Edit, history, report criteria, report preview | [`domain/dictionaries.md`](domain/dictionaries.md) |
| `/test` | Main Menu cascade, Recent / Frequent, session prompt, launch transition | [`domain/main-menu.md`](domain/main-menu.md) |
| `/test/abstracting-coder-desktop/**` | Coder Desktop home worklists, Account Lookup, account workspace (Summary, Edit/Check Abstract, HCPCS/CPT, Projects, Special Studies, ABS Inquiries, History, Record Inquiry, Reg Info), Person Lookup | [`domain/coder-desktop.md`](domain/coder-desktop.md) |
| `/test/registration-management/**` | Registration Management Single Mode / Home / Register, Account Lookup (all search modes, visit data), account FPOC view | [`domain/registration.md`](domain/registration.md) |
| `/test/record-locator-desktop`, `/test/signed-out-records-report/**`, `/test/record-locator-productivity-report/**` | HIM Record Locator Batch / Single / Worklist / Reports, Patient Lookup, sign-out / return / request writes, report prompts and previews | [`domain/record-locator.md`](domain/record-locator.md) |
| `/test/abs-coder-capacity`, `/test/other-productivity-statistics`, `/test/recalculate-capacity`, `/test/abs-conversion-*`, `/test/abs-dictionary-mass-edit-routine` | capacity editors, Recalculate Capacity, ABS Conversion Desktop / Initialize, Patient Class mass edit | [`domain/routines.md`](domain/routines.md) |
| `/test/abs-parameters/**`, `/test/abs-toolbox-parameters`, `/test/other-vendor-encoder-parameters` | ABS / Toolbox / Other Vendor Encoder parameter screens and their shared history | [`domain/parameters.md`](domain/parameters.md) |
| `/test/abstracting-system-status`, `/test/load-abs-drg-update-file`, `/test/grouper-load-status`, `/test/enter-edit-test-patient-data`, `/test/view-complication-comorbidity-exclusion`, `/test/general-equivalency-mappings` | system status monitor, grouper update load / status, test patient DRG grouping, CC exclusion, GEMs | [`domain/grouper-routines.md`](domain/grouper-routines.md) |
| `/test/activity-log`, `/test/activity-log-by-account`, `/test/folder-user-report`, `/test/current-scan-status`, `/test/transfer-to-permanent-storage-report`, `/test/edited-and-removed-forms-audit-report`, `/test/chart-document-error-report`, `/test/list-medical-records-management-parameters` | MRM report prompts → Print Destination (Edit Report Schedule) → run recorded | [`domain/mrm-reports.md`](domain/mrm-reports.md) |
| `/test/submission-management-desktop`, `/test/compile-selected-accounts`, `/test/abstracting-statistical-desktop` | Patient List Criteria, worklists, Selection File builder / compile, Unfinalized statistics grid and drill-down | [`domain/submission-statistics.md`](domain/submission-statistics.md) |

What is **not** built — limitations, TODOs, known deficiencies —
lives in [`docs/domain/KNOWN_GAPS.md`](domain/KNOWN_GAPS.md), never in a domain file.

## Deliberate deviations from the reference

Places where this clone knowingly differs from the reference app, and why. A deviation
that is not recorded here reads as a bug to the next agent — and gets "fixed" back.

- `<deviation>` — `<why>`

## Performance calibration

- **Tables that grow with usage** (indexes + eager loading + pagination rules apply):
  `dictionary_entries`, `dictionary_entry_words`, `dictionary_entry_facilities`,
  `dictionary_entry_history`, `dictionary_report_runs`, `coder_capacity_overrides`, `patients`, `accounts`,
  `abs_system_jobs`, `grouper_loads`, `grouper_load_dictionaries`, `report_runs`, `test_patients`,
  `test_patient_codes`, `test_patient_drg_results`, `gem_mappings`, `cc_diagnoses`, `cc_exclusions`,
  `record_portions`, `record_signouts`, `record_requests`
- **Bounded catalog tables** (small, no pagination/caching paranoia): `dictionaries`,
  `facilities`, `staff_users`, `dictionary_queue_status`
- **Hot render cascades** (parent→children chains that must never be lazy): `<...>`

## Visual identity

- **Brand tokens** (palette, status colors, fonts): `frontend/styles/tokens.css` (Verdana,
  canvas `#9aa6b1`); native control and scrollbar look (▲/▼ buttons, `.scroll-rail`):
  `frontend/styles/controls.css`.
- **Shared dialog conventions** (`frontend/components/common/`): dialogs open below the title
  bar; single-select lookups show Cancel only (multi-select add OK); message boxes widen to keep
  each line whole; Print Destination `variant="report"` adds colons, Fax and Schedule; DateModal
  `variant="boxed"` is the report-prompt calendar.
- **Reference app's CDN hosts** (must NEVER appear in the runtime request graph —
  download and bundle assets locally): `<...>`

## What does NOT go in this file

| Content | Where it goes |
|---|---|
| A fact about one surface or entity group | the owning `docs/domain/<area>.md` |
| An intentional API quirk (405 by design, nested list path) | the owning `docs/domain/<area>.md` — quirks grow one per endpoint |
| Something not built, a limitation, a TODO | `docs/domain/KNOWN_GAPS.md` |
| Measurements, benchmark runs, timing tables | JSON next to the thing measured, not prose here |
| *Why* a rule exists, where code enforces it | the code comment. This doc records the fact and the file path — see the one-authority rule in [`docs/domain/README.md`](domain/README.md) |
| Decision narrative already written in a code comment | nowhere. It is already recorded. |
