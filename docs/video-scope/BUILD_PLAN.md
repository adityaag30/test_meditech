# Build plan — MEDITECH Expanse (abstracting, HIM, registration)

- **Scope dir:** `/Users/aditya3005/Projects/work/video-scoper/output/meditech` (read in place; pass to every `video-*` skill)
- **Last verified:** 2026-12-05 · 150 page specs (all with `spec.md`), 2766 keyframes, 929 flows, 11 recordings (s1–s11); every `additions/<tag>` folded (15/15, check-specs clean)
- **Flow checklists:** [FLOWS_SCREENS.md](FLOWS_SCREENS.md) · [FLOWS_DICTIONARIES.md](FLOWS_DICTIONARIES.md)

## 1. Units

- Every recording is 1920 px wide → **DPR 1**; CSS px = video px. Recorded viewport ≈ **1920 × 990 CSS px**.
- `content_top` per recording (subtract from frame y): s1 90 · s2 118 · s3 225 · s4 108 · s5 100 · s6 124 · s7 72 · s8 145 · s9 105 · s10 93 · s11 89.
- **The recordings are phone-camera footage of a monitor** (Windows taskbar, bezel, perspective skew). Consequences:
  - Colours are camera-blended: take the cleanest, most frequent value per role; never a value from a dimmed/loading frame.
  - Positions are skewed up to ~95 px between recordings (camera moved); use proportions within one screenshot, not absolute cross-recording coordinates.
  - Font sizes from OCR are approximate; the type scale is set from the screenshots (video-shell) and is uniform across MEDITECH screens.
  - "Pixel for pixel" is not achievable from this source; target is a faithful visual match at 1920 px. Logged in `docs/domain/KNOWN_GAPS.md`.
- **State labels are unreliable.** Many were named after the recording machine's browser bookmark bar (`drawer-hca`, `drawer-chat`, `drawer-microsoft-loop`, `drawer-scooter-dashboard`, `drawer-gcn-transition-ma`, `drawer-incidents-service`, …). Identify every state by its image, not its label.

## 1a. Typography

**Scale factor.** The monitor is 1920 CSS px wide but the app spans only ~1770–1830 video px in the footage, so CSS px = video px × **1.087** (s1/s4 framing, app 128→1895) or × **1.052** (s2 framing, app 45→1870). Widths below are converted with the factor of the recording they come from.

**Family: Verdana** (system font; stack `Verdana, "DejaVu Sans", "Bitstream Vera Sans", Geneva, Tahoma, sans-serif`, token `--font-family-base`, no web font loaded). Glyphs in the crops are wide, large x-height, Verdana-style `1`, `R`, `g`. Rendered widths in Chrome vs. evidence box × factor:

| String (evidence id) | Target | Verdana | Tahoma | sans-serif fallback (DejaVu Sans not installed on the check machine) |
|---|---|---|---|---|
| "Abstracting Coder Desktop" (main-menu t-abstracting-coder-desktop) | 214 | **215** @16 | 188 @16 | ~175 @16 |
| "Health Information Management" (t-health-information-managemen) | 263 | **262** @16 | 230 @16 | ~211 @16 |
| "Subdivisions" (t-subdivisions) | 99 | **100** @16 | 86 @16 | ~78 @16 |
| "Main Menu: EFS TEST (EF2 TEST - TEST)  Job: PARA.IT3M" (t-main-menu-efs-test-ef2-test, bold segments) | 536 | **536** @17 | — | — |
| "Change Version" (icd t-change-version) | 128 | **125** @16 | — | — |
| "Return To" bold (t-return-to) | 74 | **72** @13 bold | — | — |

Tahoma and the generic sans-serif fallback are 12–20% narrower (Arial, Segoe UI, Open Sans, Lucida Grande and Geneva were also rendered: none within ±3%); Verdana is within ±3% on every row. No letter-spacing needed.

| Role | Token | CSS px | Line-height | Weight | Colour | Evidence |
|---|---|---|---|---|---|---|
| Title bar title | `--font-size-title` | 17 | 22 | 700 for product/value segments, 400 for "(EF2 TEST - TEST)", "Job:" | `--color-titlebar-text` #d4d2d3 | main-menu t-main-menu-efs-test-ef2-test; icd title |
| Title bar tile labels (Return To, More, Help, User, Close) | `--font-size-header-label` | 13 | 16 | 700 | #a7a5a6 | t-return-to, t-more, t-help, t-close |
| Context strip | `--font-size-context` | 16 | 18 | 400 | #143818 | t-him-dept-sefhim, t-08-01-26-08-13-edt, hcpcs-cpt banner |
| Body / menu rows / field labels / tabs | `--font-size-body` | 16 | 20 (row pitch) | 400; open menu path 700 | #2e3540 menu, #1d3157 blue labels | t-clinical, t-abstracting-coder-desktop, icd t-mnemonic |
| Action panel items | `--font-size-panel` | 16 | 20 | 400 | #22331d, disabled #9bb48e | t-back, t-home, t-frequent, icd t-view / t-report |
| Bar buttons (Subdivisions, Change Version, Cancel, OK) | `--font-size-button` | 16 | 20 | 400 | #1f3c42 | t-subdivisions, icd t-change-version |
| Dialog title | `--font-size-modal-title` | 17 | 22 | 700 | #dfe3e6 on #31343b | icd modal-abstracting-code-edit-lookup, modal-print-destination |

## 1b. Responsive plan

All MEDITECH screens are **full-bleed** (no centred max-width): `AppScreen` is a CSS grid — title bar across the top; context strip, workspace (`<main>`, scrolls on its own) and bottom bar in a `minmax(0,1fr)` column; the green action panel a fixed column (`--size-panel-w`, 120 px default, per-screen `panelWidth` prop for wider desktop panels) running from under the title bar to the bottom.

- **≥1280:** recorded layout (title 54 px, strip ≥44 px, bottom bar 48 px, panel 120 px).
- **1024–1279:** panel narrows to 104 px; title ellipsises if it runs out of room.
- **768–1023:** panel hidden; its items move into a ☰ menu button (Menu primitive) in the title bar, left of the More/Help/User/Close tiles.
- **<768:** title wraps to two lines (14 px); "Return To" label becomes visually hidden (still the link name); More and Help tiles hidden (no observed behaviour), User and Close stay; context fields wrap; bottom-bar groups stack; `FieldGrid` goes label-over-value; dialogs go full-screen with their side panel below the body; cascading submenus open below their row.
- Verified with no horizontal scroll at 1920, 1440, 1280, 1024, 768, 390 on `/test`.
- **Coder Desktop** (`/test/abstracting-coder-desktop/**`): panel 190 px; worklist table inset ~6% each side, scrolls in its own container below 620 px; banner 4 columns → 2 at ≤1023 → 1 at ≤767; History filters 3 → 2 columns at ≤1279 → 1 at ≤767; Reg Info form / name grid stack at ≤1023; sub-screen grids 41/79/92% wide → full width at ≤767. No horizontal scroll at 1920/1280/768/390.
- **Registration Management** (`/test/registration-management/**`): panel 172 px; prompt box min(893 px, full) centred; prompt rows go label-over-field at ≤767; account banner 4 → 2 columns at ≤1023 → 1 at ≤767; section tab grid scrolls horizontally when narrower than 7 tracks; questionnaire rows wrap; lookup visit tables stack at ≤1023. No horizontal scroll at 1920/1024/768/390.

## 2. Route map

App area `/test` (the product's own path: `https://<host>/test/<session>/`). The real product serves every screen on **one session URL**; page ids are OCR-derived screen names, many of them noise (`verdana`, `check`, `o-selected`, `yes-o-no-o-all`). Routes are therefore named by product meaning, and pages showing the same screen (different records, tabs, or an overlay) share a route:

- Every abstracting dictionary is one data-driven screen: `/test/dictionaries/[dictionary]` (View / Edit / Report modes in the action panel), records at `/test/dictionaries/[dictionary]/[entry]`, history at `.../[entry]/history`, report criteria at `/test/dictionaries/[dictionary]/report`, preview at `.../report/preview`. Rows below list the concrete `[dictionary]` slug each page id seeds.
- Lookup dialogs (`*-lookup`, `search`, `dell`, `patient-lookup`, …) are overlay states of their parent route, built on one shared `LookupModal`.
- `mis-facility-lookup` and `print-destination` are shared primitives used by many routes.

| Route | File | Page ids (role) |
|---|---|---|
| `(shared)` | `frontend/components/common/LookupModal` | `mis-facility-lookup` — state: MIS Facility Lookup (shared LookupModal) |
| `/test` | `frontend/app/test/page.tsx` | `jod-para-it3m` — state: Dictionaries cascade open<br>`main-menu-efs-test` — main menu (cascade states)<br>`meditech-health-care-information-system` — state: empty workspace between routines |
| `/test/abs-coder-capacity` | `frontend/app/test/abs-coder-capacity/page.tsx` | `abs-coder-capacity` — routine |
| `/test/abs-conversion-desktop` | `frontend/app/test/abs-conversion-desktop/page.tsx` | `abs-conversion-desktop` — desktop<br>`abs-conversion-volume-lookup` — state: ABS Conversion Volume Lookup |
| `/test/abs-conversion-initialize` | `frontend/app/test/abs-conversion-initialize/page.tsx` | `abs-conversion-initialize` — routine |
| `/test/abs-dictionary-mass-edit-routine` | `frontend/app/test/abs-dictionary-mass-edit-routine/page.tsx` | `abs-dictionary-mass-edit-routine` — routine |
| `/test/abs-parameters` | `frontend/app/test/abs-parameters/page.tsx` | `abs-parameters` — parameters, Main tab<br>`attending-provider-display-duration` — Main tab provider options<br>`billing` — edit mode tabs<br>`capture-birthweight-from-clinicals-yes` — Main tab middle (edit)<br>`facility` — facility list<br>`hca-florida-aventura-hospital` — Billing tab edit + lookups<br>`hca-florida-northwest-hospital` — Billing tab view<br>`hca-florida-westside-hospital` — Main tab edit + Registration Type Lookup<br>`include-registration-types` — Main tab lower (edit)<br>`message-task-type-dictionary` — state: Message/Task Type lookup<br>`outpatient-questionnaire-abstracting-outpatient` — Main tab questionnaires section<br>`queries-read-from-other-applications` — Queries tab<br>`search` — state: Query lookup<br>`search-u75411051aa` — state: Query lookup identifier result<br>`statistical-report-age-ranges` — Stat Reports tab |
| `/test/abs-parameters/history` | `frontend/app/test/abs-parameters/history/page.tsx` | `transaction-current` — Dictionary History (Transaction/Current) |
| `/test/abs-toolbox-parameters` | `frontend/app/test/abs-toolbox-parameters/page.tsx` | `hca-florida-kendall-hospital` — 3M HDM/ProFee tab<br>`standard-options-us-options-other-vendor-scanning-archiving-normalized-data-statistical-desktop` — parameters tabs |
| `/test/abstracting-coder-desktop` | `frontend/app/test/abstracting-coder-desktop/page.tsx` | `saturday-aug-1-2026` — home worklists |
| `/test/abstracting-coder-desktop/[account]` | `frontend/app/test/abstracting-coder-desktop/[account]/page.tsx` | `abstracting-coder-desktop-ef2` — account loaded<br>`dell` — state: Person Lookup<br>`dell-2` — state: Person Lookup searched<br>`hcpcs-cpt` — abstract editing + lookups<br>`hcpcs-cpt-modifier-lookup` — state: HCPCS/CPT Modifier Lookup |
| `/test/abstracting-statistical-desktop` | `frontend/app/test/abstracting-statistical-desktop/page.tsx` | `abstracting-statistical-desktop` — desktop |
| `/test/abstracting-system-status` | `frontend/app/test/abstracting-system-status/page.tsx` | `abstracting-system-status` — status screen |
| `/test/activity-log` | `frontend/app/test/activity-log/page.tsx` | `facility-cocknamb` — report prompt |
| `/test/activity-log-by-account` | `frontend/app/test/activity-log-by-account/page.tsx` | `activity-log-by-account` — report prompt |
| `/test/chart-document-error-report` | `frontend/app/test/chart-document-error-report/page.tsx` | `chart-document-error-report` — report prompt |
| `/test/compile-selected-accounts` | `frontend/app/test/compile-selected-accounts/page.tsx` | `compile-selected-accounts` — selection file loaded<br>`compile-selected-accounts-ef2` — selection file builder |
| `/test/current-scan-status` | `frontend/app/test/current-scan-status/page.tsx` | `current-scan-status` — report prompt |
| `/test/dictionaries/[dictionary]/[entry]/history` | `frontend/app/test/dictionaries/[dictionary]/[entry]/history/page.tsx` | `activity-cms-system-status` — history Activity/CMS System Status tabs<br>`dictionary-history` — shared history view |
| `/test/dictionaries/[dictionary]/report` | `frontend/app/test/dictionaries/[dictionary]/report/page.tsx` | `active` — report criteria<br>`print-destination` — state: Print Destination (shared primitive)<br>`yes-o-no-o-all` — report criteria (APGAR, File Format, Hold Reason) |
| `/test/dictionaries/access` | `frontend/app/test/dictionaries/access/page.tsx` | `coder-desktop-submission-desktop-statistical-desktop` — dictionary screen<br>`submission-desktop-statistical-desktop` — record / lookup / report of this dictionary<br>`the-patient-class-and-body-button-restrictions-defined-on-this-page-will-impact-all` — record / lookup / report of this dictionary |
| `/test/dictionaries/apc` | `frontend/app/test/dictionaries/apc/page.tsx` | `709-flortaucipir-inj-1-millicuri` — record / lookup / report of this dictionary<br>`apc-dictionary` — dictionary screen<br>`him-dept-sefhim` — record / lookup / report of this dictionary |
| `/test/dictionaries/apc-version` | `frontend/app/test/dictionaries/apc-version/page.tsx` | `apg-version-dictionary` — dictionary screen |
| `/test/dictionaries/apg` | `frontend/app/test/dictionaries/apg/page.tsx` | `ambulatory-patient-grouping-dictionary` — dictionary screen |
| `/test/dictionaries/apg-mdc` | `frontend/app/test/dictionaries/apg-mdc/page.tsx` | `apg-mdc-dictionary` — dictionary screen |
| `/test/dictionaries/apgar-score` | `frontend/app/test/dictionaries/apgar-score/page.tsx` | `apgar-score` — dictionary screen |
| `/test/dictionaries/asc-group` | `frontend/app/test/dictionaries/asc-group/page.tsx` | `asc-group-dictionary` — dictionary screen |
| `/test/dictionaries/check` | `frontend/app/test/dictionaries/check/page.tsx` | `abs-coder` — record / lookup / report of this dictionary<br>`check` — dictionary screen<br>`coder-is-required-if-the-drg-has-a-status-of-final` — record / lookup / report of this dictionary<br>`standard-instructions-customer-instructions-state-subm-fields` — record / lookup / report of this dictionary<br>`verdana` — record / lookup / report of this dictionary |
| `/test/dictionaries/claim-data-set` | `frontend/app/test/dictionaries/claim-data-set/page.tsx` | `claim-data-set` — dictionary screen<br>`claim-data-set-am-provres` — record / lookup / report of this dictionary |
| `/test/dictionaries/code-edit` | `frontend/app/test/dictionaries/code-edit/page.tsx` | `mis-abs-code-edit-dictionary` — dictionary screen |
| `/test/dictionaries/coder-capacity` | `frontend/app/test/dictionaries/coder-capacity/page.tsx` | `coder` — dictionary screen<br>`from-date` — record / lookup / report of this dictionary<br>`kce2244-a-thabitha` — record / lookup / report of this dictionary<br>`override` — record / lookup / report of this dictionary<br>`thru-date` — record / lookup / report of this dictionary |
| `/test/dictionaries/color-scheme` | `frontend/app/test/dictionaries/color-scheme/page.tsx` | `mnemonic` — dictionary screen<br>`o-selected` — record / lookup / report of this dictionary |
| `/test/dictionaries/color-scheme/report/preview` | `frontend/app/test/dictionaries/color-scheme/report/preview/page.tsx` | `test-s0000395204680461-preview-7fid-f55cb18bf868417cb368a8ab81c91171-40-6056` — report preview |
| `/test/dictionaries/custom-output` | `frontend/app/test/dictionaries/custom-output/page.tsx` | `custom-output` — dictionary screen |
| `/test/dictionaries/diagnosis-source` | `frontend/app/test/dictionaries/diagnosis-source/page.tsx` | `diagnosis-source-dictionary` — dictionary screen |
| `/test/dictionaries/drg-cost-weight-los` | `frontend/app/test/dictionaries/drg-cost-weight-los/page.tsx` | `001-heart-transplant-or-implant-of-heart-assist-system-with-mcc` — record / lookup / report of this dictionary<br>`cms-diagnostic-related-group-lookup-42` — record / lookup / report of this dictionary<br>`drg-cost-weight-and-los-dictionary` — dictionary screen<br>`heart-transplant-or-implant-of-heart-assist-system-with-mcc` — record / lookup / report of this dictionary |
| `/test/dictionaries/drg-reimbursement-rate` | `frontend/app/test/dictionaries/drg-reimbursement-rate/page.tsx` | `drg-reimbursement-rate-dictionary` — dictionary screen |
| `/test/dictionaries/field-map` | `frontend/app/test/dictionaries/field-map/page.tsx` | `last-edit-12-10-25-15-44` — dictionary screen<br>`mnemonic-surghxmap` — record / lookup / report of this dictionary<br>`problem-lookup` — record / lookup / report of this dictionary<br>`surghxmap-active-problem-surgical-events` — record / lookup / report of this dictionary |
| `/test/dictionaries/field-map-type` | `frontend/app/test/dictionaries/field-map-type/page.tsx` | `field-map-type` — dictionary screen<br>`mis-field-map-type-lookup` — state: MIS Field Map Type Lookup (also over other-vendor-encoder, field-map) |
| `/test/dictionaries/file-format` | `frontend/app/test/dictionaries/file-format/page.tsx` | `billing-info-administrative` — dictionary screen<br>`file-format-lookup` — record / lookup / report of this dictionary |
| `/test/dictionaries/form` | `frontend/app/test/dictionaries/form/page.tsx` | `abs-form-lookup` — dictionary screen |
| `/test/dictionaries/grouper` | `frontend/app/test/dictionaries/grouper/page.tsx` | `grouper-dictionary` — dictionary screen |
| `/test/dictionaries/grouper-version` | `frontend/app/test/dictionaries/grouper-version/page.tsx` | `grouper-version-dictionary` — dictionary screen |
| `/test/dictionaries/hcc` | `frontend/app/test/dictionaries/hcc/page.tsx` | `hierarchical-condition-category` — dictionary screen |
| `/test/dictionaries/hcc-rxhcc-version` | `frontend/app/test/dictionaries/hcc-rxhcc-version/page.tsx` | `hcc-rxhcc-version-dictionary` — dictionary screen |
| `/test/dictionaries/hcpcs-cpt` | `frontend/app/test/dictionaries/hcpcs-cpt/page.tsx` | `hcpcs-cpt-dictionary` — dictionary screen<br>`hcpcs-cpt-lookup-20240101` — record / lookup / report of this dictionary |
| `/test/dictionaries/hcpcs-cpt-modifier` | `frontend/app/test/dictionaries/hcpcs-cpt-modifier/page.tsx` | `hcpcs-cpt-modifier-dictionary` — dictionary screen |
| `/test/dictionaries/hcpcs-cpt-version` | `frontend/app/test/dictionaries/hcpcs-cpt-version/page.tsx` | `hcpcs-cpt-version-dictionary` — dictionary screen |
| `/test/dictionaries/hold-reason` | `frontend/app/test/dictionaries/hold-reason/page.tsx` | `hold-reason` — dictionary screen |
| `/test/dictionaries/hold-reason/report/preview` | `frontend/app/test/dictionaries/hold-reason/report/preview/page.tsx` | `view` — report preview |
| `/test/dictionaries/icd-diagnosis` | `frontend/app/test/dictionaries/icd-diagnosis/page.tsx` | `icd-diagnosis-dictionary` — dictionary screen<br>`icd-diagnosis-lookup-41-1` — record / lookup / report of this dictionary<br>`typhoid-fever-with-heart-involvement` — record / lookup / report of this dictionary |
| `/test/dictionaries/icd-diagnosis-classification` | `frontend/app/test/dictionaries/icd-diagnosis-classification/page.tsx` | `icd-diagnosis-classification-dictionary` — dictionary screen |
| `/test/dictionaries/icd-hcc-mapping` | `frontend/app/test/dictionaries/icd-hcc-mapping/page.tsx` | `icd-diagnosis-mapping-to-hierarchical-condition-category-dictionary` — dictionary screen |
| `/test/dictionaries/icd-procedure` | `frontend/app/test/dictionaries/icd-procedure/page.tsx` | `bypass-cerebral-ventricle-to-intestine-with-autologous-tissue-substitute-open-approach` — record / lookup / report of this dictionary<br>`icd-procedure-dictionary` — dictionary screen<br>`icd-procedure-lookup-42-1` — record / lookup / report of this dictionary |
| `/test/dictionaries/major-diagnostic-category` | `frontend/app/test/dictionaries/major-diagnostic-category/page.tsx` | `8-diseases-disorders-of-the-musculoskeletal-system-conn-tissue` — record / lookup / report of this dictionary<br>`major-diagnostic-category-dictionary` — dictionary screen<br>`major-diagnostic-category-lookup-42-1` — record / lookup / report of this dictionary |
| `/test/dictionaries/msa-cbsa` | `frontend/app/test/dictionaries/msa-cbsa/page.tsx` | `msa-cbsa-code-dictionary` — dictionary screen |
| `/test/dictionaries/non-cms-drg` | `frontend/app/test/dictionaries/non-cms-drg/page.tsx` | `non-cms-diagnostic-related-group-dictionary` — dictionary screen |
| `/test/dictionaries/patient-class` | `frontend/app/test/dictionaries/patient-class/page.tsx` | `patient-class-dictionary` — dictionary screen |
| `/test/dictionaries/patient-list-format` | `frontend/app/test/dictionaries/patient-list-format/page.tsx` | `ambdab-amb-direct-appointment-booking` — record / lookup / report of this dictionary<br>`patient-list-format-dictionary` — dictionary screen |
| `/test/dictionaries/product-line` | `frontend/app/test/dictionaries/product-line/page.tsx` | `product-line-dictionary` — dictionary screen |
| `/test/dictionaries/product-line-rule` | `frontend/app/test/dictionaries/product-line-rule/page.tsx` | `product-line-rules-dictionary` — dictionary screen |
| `/test/dictionaries/program` | `frontend/app/test/dictionaries/program/page.tsx` | `all-code-diagnosis-procedure-hcpcs-and-status` — record / lookup / report of this dictionary<br>`program-dictionary` — dictionary screen |
| `/test/dictionaries/project` | `frontend/app/test/dictionaries/project/page.tsx` | `cod-comm-coding-comments` — record / lookup / report of this dictionary<br>`project-dictionary` — dictionary screen |
| `/test/dictionaries/readmission` | `frontend/app/test/dictionaries/readmission/page.tsx` | `readmission-dictionary` — dictionary screen |
| `/test/dictionaries/referral-source` | `frontend/app/test/dictionaries/referral-source/page.tsx` | `referral-source-dictionary` — dictionary screen |
| `/test/dictionaries/rxhcc` | `frontend/app/test/dictionaries/rxhcc/page.tsx` | `drug-hierarchical-condition-category-dictionary` — dictionary screen |
| `/test/dictionaries/special-study` | `frontend/app/test/dictionaries/special-study/page.tsx` | `special-study-dictionary` — dictionary screen |
| `/test/dictionaries/submission-schedule` | `frontend/app/test/dictionaries/submission-schedule/page.tsx` | `submission-schedule-dictionary` — dictionary screen |
| `/test/dictionaries/user-preferences` | `frontend/app/test/dictionaries/user-preferences/page.tsx` | `abs-user-preferences-dictionary` — dictionary screen |
| `/test/dictionaries/worklist` | `frontend/app/test/dictionaries/worklist/page.tsx` | `abs-worklist-dictionary` — dictionary screen<br>`hcpcs-discr-hcpcs-discrepancy` — record / lookup / report of this dictionary |
| `/test/dictionaries/worklist-group` | `frontend/app/test/dictionaries/worklist-group/page.tsx` | `abs-worklist-group-dictionary` — dictionary screen |
| `/test/edited-and-removed-forms-audit-report` | `frontend/app/test/edited-and-removed-forms-audit-report/page.tsx` | `edited-and-removed-forms-audit-report` — report prompt |
| `/test/enter-edit-test-patient-data` | `frontend/app/test/enter-edit-test-patient-data/page.tsx` | `enter-edit-test-patient-data` — routine |
| `/test/folder-user-report` | `frontend/app/test/folder-user-report/page.tsx` | `folder-user-report` — report prompt |
| `/test/general-equivalency-mappings` | `frontend/app/test/general-equivalency-mappings/page.tsx` | `general-equivalency-mappings` — inquiry |
| `/test/grouper-load-status` | `frontend/app/test/grouper-load-status/page.tsx` | `grouper-load-status` — status screen |
| `/test/list-medical-records-management-parameters` | `frontend/app/test/list-medical-records-management-parameters/page.tsx` | `list-medical-records-management-parameters` — report prompt |
| `/test/load-abs-drg-update-file` | `frontend/app/test/load-abs-drg-update-file/page.tsx` | `load-abs-drg-update-file` — routine |
| `/test/other-productivity-statistics` | `frontend/app/test/other-productivity-statistics/page.tsx` | `other-productivity-statistics` — routine |
| `/test/other-vendor-encoder-parameters` | `frontend/app/test/other-vendor-encoder-parameters/page.tsx` | `other-vendor-encoder-parameters` — parameters |
| `/test/recalculate-capacity` | `frontend/app/test/recalculate-capacity/page.tsx` | `recalculate-capacity` — routine |
| `/test/record-locator-desktop` | `frontend/app/test/record-locator-desktop/page.tsx` | `patient-lookup` — state: Patient Lookup<br>`record-locator-desktop` — Batch mode + states<br>`test-s0000374821808500` — Single mode |
| `/test/record-locator-productivity-report` | `frontend/app/test/record-locator-productivity-report/page.tsx` | `record-locator-productivity-report` — report prompt |
| `/test/registration-management` | `frontend/app/test/registration-management/page.tsx` | `test-s0000371517647171` — desktop |
| `/test/signed-out-records-report` | `frontend/app/test/signed-out-records-report/page.tsx` | `signed-out-records-report` — report prompt |
| `/test/signed-out-records-report/preview` | `frontend/app/test/signed-out-records-report/preview/page.tsx` | `test-s0000374821808500-preview` — report preview |
| `/test/submission-management-desktop` | `frontend/app/test/submission-management-desktop/page.tsx` | `submission-management-desktop` — desktop |
| `/test/transfer-to-permanent-storage-report` | `frontend/app/test/transfer-to-permanent-storage-report/page.tsx` | `transfer-to-permanent-storage-report` — report prompt |
| `/test/view-complication-comorbidity-exclusion` | `frontend/app/test/view-complication-comorbidity-exclusion/page.tsx` | `view-complication-comorbidity-exclusion` — inquiry |

Duplicates noted (same record, do not seed twice): `001-heart-transplant…` / `heart-transplant…` (DRG 001 under versions 42 and 43.1 — two cost-weight rows, one DRG); `dell` / `dell-2`; `search` / `search-u75411051aa`; `compile-selected-accounts` / `-ef2` (file number 1); `abs-coder-capacity` / `other-productivity-statistics` (same capacity editor, entered from two menus).

## 3. External pages

None of the script's "external" pages are outside the product: their URLs are OCR-garbled variants of the app host. They are mapped to routes above (`saturday-aug-1-2026` → coder desktop home, `hca-florida-kendall-hospital` → toolbox parameters, `compile-selected-accounts*`, `abs-conversion-initialize`, `abstracting-system-status`, `abs-parameters`, `chart-document-error-report`, `view` → preview, `dell*`, lookups → overlays). The recording's browser tabs/bookmarks (other web apps) are not part of the product and are not built. No `og-blocked` convention exists in the repo.

## 4. Shared chrome

Built once by `video-shell` in `frontend/app/test/layout.tsx` (+ `frontend/components/<Region>/`):

- **Title bar** (dark, ≈ y 58–130 video): green "E" tile + "Return To" (left), screen title ("Main Menu: EFS TEST (EF2 TEST - TEST) Job: PARA.IT3M", "<Dictionary> (EF2 TEST - TEST)"), right icon buttons **More**, **Help**, **User** (initials avatar), **Close**. Title is per-route (prop/context), buttons shared.
- **Context strip** (green, under the title bar): per-screen context — "HIM Dept: SEFHIM", "Facility: …", "Job: PARA.IT3M", date/time at the right. Per-route content, shared component.
- **Right action panel** (green column on dictionary/desktop screens): mode links (View / Edit / Report, Single Mode, …) — shared component, items per screen.
- **Bottom bar**: footer buttons (Change Version, History, Cancel, OK, Save, Prior/Next) — shared component, items per screen.
- **Menu-only regions** (main menu): right rail Back / Home / Recent / Frequent, bottom "Subdivisions" button.
- Shared-chrome labels from the script: More (83 pages), Help (83), User (81), Cancel (81).
- **Primitives** (`frontend/components/common/`): `Modal` (lookup dialogs, Print Destination, Error/Warning/Confirmation, Date, Date/Time, Time, Keypad/Calculator), `LookupModal` (search field, result list with Identifier/Mnemonic/Name sort, Active/Inactive/Both filter, Selected Items / Unselect All, Prior / Next / Cancel / OK; single + multi select), `Menu` (cascading main menu, More dropdown, select dropdowns), `Tabs`, `Toast` (one `toast-1` on submission desktop), `Button`, `FieldGrid` (label/value rows: text, lookup, yes/no, date, checkbox, radio, repeating grid).

## 5. Entities

Single user (`current_user_id`). Names in the recording belong to a real organization and real staff/patients; per `docs/APP_OUTPUT_AND_SEED_DATA.md` they are replaced by a **coherent fictional health system, "Marlowe Coast Health"**, keeping every code's shape (see §5b). Standard public code sets (ICD-10-CM/PCS, HCPCS/CPT, MS-DRG, APC, MDC, HCC) keep their real codes and names. Environment labels ("EF2 TEST - TEST", "EFS TEST", "Job: PARA.IT3M", "HIM Dept: SEFHIM") are product configuration and are kept.

| Entity (table) | Growth | Fields (example from OCR) | Read by | Written by |
|---|---|---|---|---|
| `facilities` | bounded | mnemonic `COCKN`→`MCCH`, name, HIM dept `SEFHIM`, acct # prefix | MIS Facility Lookup, parameters, reports, statistical desktop | — |
| `staff_users` | bounded | mnemonic `KCE2244`, name `A,Thabitha`→fictional, is_provider, initials | Person / Supervisor / User lookups, coder capacity, history "User" | user preferences |
| `dictionaries` | bounded | slug `icd-diagnosis`, title "ICD Diagnosis Dictionary", key label "ICD Diagnosis", versioned? | dictionary screens, menu | — |
| `dictionary_entries` | **growing** (code sets) | dictionary, version `43.1`, mnemonic `A01.02`, active `Yes`, name "Typhoid fever with heart involvement", source `Standard`, attributes (JSON: per-dictionary fields), facility rows | every dictionary screen, lookups, report preview | Edit mode save |
| `dictionary_entry_history` | **growing** | entry, when `08/01/26 10:55`, action `edit`/`new`, user, client `E4GPWQUAP36EFL2`→fictional device, changed fields | Dictionary History (Transaction / Current, Activity / CMS System Status) | every dictionary save |
| `dictionary_entries` (slug `grouper-version`) | bounded | mnemonic `42.1`, name "Version 42.1", `attributes.code_set` `ICD10`, `attributes.effective_date`; the one record of each grouper version (CC lists, GEMs, loads, test cases reference the entry id) | Grouper Version Dictionary, version lookups, grouper load status, CC exclusion | Load ABS DRG Update File |
| `dictionary_entries` (slug `drg-cost-weight-los`) | growing | one entry per (grouper version, DRG); `attributes.data` rows [ABS financial class, effective date, cost weight, ALOS, GLOS, SSO, IPPS] — e.g. 42 / Charity / 001 / 10/01/23 | DRG Cost Weight & LOS, test patient grouper | Edit mode |
| `dictionary_entries` (slug `abs-financial-class`, lookup-only) | bounded | `01 Medicare PPS` … `99 Self Pay` (18) | ABS Financial Class Lookup, reimbursement rates, parameters | — |
| `parameter_sets` | bounded | screen `abs-parameters` / `abs-toolbox` / `other-vendor-encoder`, facility, tab, values (JSON) | ABS Parameters tabs, Toolbox, Other Vendor Encoder, MRM params | Edit + Save; history row |
| `patients` | **growing** | name `A,Z`→fictional, MRN `B000000813`, birthdate `07/08/1990`, birth sex, phone, address | Patient / Account Lookup, coder desktop banner, record locator | Registration Management |
| `accounts` | **growing** | account num `V00000001651`, patient, facility, reg type, patient class, admit/discharge, ABS status, financial class, location `DEP REF V.LAB` | coder desktop, submission desktop, statistical desktop, reports | abstract editing |
| `abstract_codes` | **growing** | account, kind (dx/px/hcpcs), seq, code, name, date, modifier, quantity, POA | coder desktop abstract | Enter/Edit HCPCS/CPTs, diagnoses |
| `worklists` / `worklist_items` | growing | worklist `HCPCS DISCR`, group `.GENERAL`, item: account, status, last accessed | coder desktop home, submission desktop | open/save |
| `selection_files` | growing | file number `1`, title "File number 2", compile status, counts, criteria rows | Compile Selected Accounts, submission desktop | compile |
| `coder_capacity` | growing | coder, effective date `08/31/26`, weekday capacity; per-day override `99` | coder capacity screens, recalculate | Override / Save |
| `record_portions` / `record_signouts` / `record_requests` | **growing** | MRN, portion, signed out to location `1 NEURO ICU` / user, date out, reason, priority, comment | Record Locator Desktop, Signed Out Records report + preview, productivity report | sign out / return |
| `locations` | bounded | `1 NEURO ICU`, `1 ICU`, `2 EAST TOWER MED ORTHO`, … | Location Lookup, record locator, parameters | — |
| `report_runs` | growing | report key (`cc-exclusion`, `gems`, MRM keys, `rl-signed-out`, `rl-productivity`), criteria (JSON), destination `Preview`, copies, run by, run at; dictionary report runs stay in `dictionary_report_runs` (dictionary FK, version, format) | CC Exclusion / GEMs reports, MRM report prompts, Record Locator reports → preview | OK on any report prompt |
| `conversion_runs` | growing | description, volume, start/end, accounts/records read, errors | ABS Conversion Desktop / Initialize | initialize |
| `grouper_loads` | growing | version, start/end, elapsed, user, status, per-dictionary progress | Grouper Load Status | Load ABS DRG Update File |

Per-dictionary field layouts (labels, tabs, grids) are **screen definitions** (config, like column definitions) in `frontend/lib/dictionaries/<slug>.ts`; the values come from `dictionary_entries`. Dictionaries seeded (49): patient-class, patient-list-format, product-line, product-line-rule, program, project, readmission, referral-source, special-study, submission-schedule, user-preferences, worklist-group, worklist, code-edit, apg, apg-mdc, apc, apc-version, asc-group, non-cms-drg, drg-cost-weight-los, drg-reimbursement-rate, grouper, grouper-version, hcpcs-cpt, hcpcs-cpt-modifier, hcpcs-cpt-version, icd-diagnosis, icd-diagnosis-classification, diagnosis-source, icd-procedure, major-diagnostic-category, msa-cbsa, rxhcc, hcc-rxhcc-version, hcc, icd-hcc-mapping, hold-reason, apgar-score, check, claim-data-set, coder-capacity, access, custom-output, field-map-type, field-map, color-scheme, file-format, form.

### 5b. Fictional identity map (seed data)

| Recording | Seeded as |
|---|---|
| Organization "HCA", "HCA EF2 TESTN", "HCAEF2" | "Marlowe Coast Health", "MCH EF2 TESTN", "MCHEF2" |
| Aventura Hospital `COCAT` | Marlowe Coast Bayview Hospital `MCBV` |
| Kendall Hospital `COCKN` / Kendall Clinics `COCKNAMB` | Marlowe Coast Cypress Hollow Hospital `MCCH` / … Clinics `MCCHAMB` |
| Mercy Hospital `COCMHB` / Mercy Hosp Clinics `COCMHBAMB` | Marlowe Coast Harborline Hospital `MCHL` / … Clinics `MCHLAMB` |
| Northwest `COCNW` · Westside `COCWS` · Woodmont `COCUH` · University Hosp `COCUHA` | Northgate `MCNG` · Westbrook `MCWB` · Oakmere `MCOM` · Lakeshore University `MCLU` |
| Z.LEGACY facilities, BBK/LAB/PTH units | same pattern under `Z.LEGACY Marlowe Coast …` |
| Staff (coders, users, supervisors, providers), device ids | fictional `Last,First` names with same-shape mnemonics (3 letters + 4 digits) and device ids `MCWQ…EFL2` |
| Coder `KCE2244` "A,Thabitha" (coder capacity record) | the signed-on user `HBR4417` "Bramwell,Hollis"; access profiles "HCA Coder/Full/View" → "MCH …", "PSG AMB Coding …" (`1PSG.*`) → "MCP AMB Coding …" (`1MCP.*`) |
| Patients and their MRN / account / addresses / phones | fictional patients; same id shapes (`B0000…`, `M0000…`, `V0000…`); 555-01xx phones; `.invalid` emails |

## 6. Build order

1. `/video-shell` — tokens, typography, `/test` layout (title bar, context strip, action panel, bottom bar), primitives incl. `LookupModal`, `FieldGrid`, Print Destination.
2. **Dictionary framework** with its richest page first: `icd-diagnosis-dictionary` (View/Edit/Report, version lookup, entry lookup, record, history, report → print destination → preview), then the remaining pages of that route: `typhoid-fever-with-heart-involvement`, `icd-diagnosis-lookup-41-1`, `dictionary-history`, `activity-cms-system-status`, `active`, `yes-o-no-o-all`, `print-destination`, `mis-facility-lookup`, `view`.
3. Remaining dictionaries, most incoming flows first: icd-procedure, drg-cost-weight-los, major-diagnostic-category, check, coder-capacity, access, apc, hcpcs-cpt, file-format, field-map, color-scheme, then the rest of §5's list.
4. Desktops with record pages: Abstracting Coder Desktop (`abstracting-coder-desktop-ef2`, `hcpcs-cpt` + lookups, `saturday-aug-1-2026`), Record Locator Desktop (+ `patient-lookup`, single mode), Registration Management, Submission Management Desktop, Compile Selected Accounts, Abstracting Statistical Desktop.
5. Parameters: ABS Parameters (11 page ids + 3 lookups + history), ABS Toolbox Parameters, Other Vendor Encoder Parameters.
6. Routines and inquiries: coder capacity (×3), ABS conversion (×2), mass edit, system status, load DRG update file, grouper load status, test patient data, CC exclusion, GEMs.
7. HIM / MRM report prompts (×10) + previews.
8. Start page: Main Menu `/test` (cascade from all routes; `jod-para-it3m` and `meditech-health-care-information-system` states).
9. `/video-flows`, then `/video-qa` one page per route.

## 7. Flow checklist

929 flows (603 click, 85 click-outside, 65 auto, 30 dismiss, 12 back, 134 browser); 753 flagged for review. Listed per page with their target route in [FLOWS_SCREENS.md](FLOWS_SCREENS.md) and [FLOWS_DICTIONARIES.md](FLOWS_DICTIONARIES.md); `browser` flows (tab/window switches of the recording) are omitted. Main menu alone has 60 incoming flows (every routine returns there via Close / Return To).
