# Video-clone build report

Scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech. Per-route QA detail: qa/*-video-qa.md. Flows: qa/video-flows.md.

QA columns are passed/checked rows from each route's video-qa report. Elements and states are the scope's counts for the route's pages.

| Route | Pages | Elements (scope) | States in scope (non-noise) | Flows pass/total | QA UI · Typo · Resp · Behav | Open gaps (top) |
|---|---|---|---|---|---|---|
| `/test` | 3 | 192 | 29 | 77/77 | 15/18 · 7/8 · 1/1 · 7/10 | View Background Jobs no submenu; canvas colour lighter; timestamp lacks EDT |
| `/test/abs-coder-capacity` | 1 | 43 | 7 | 7/7 | 6/9 · 5/5 · 6/6 · 6/12 | Yearly/Detail rail bars missing; next row not active after keypad OK; Cancel shows exit confirm |
| `/test/abs-conversion-desktop` | 2 | 75 | 3 | 9/9 | 10/16 · 6/7 · 6/6 · 5/8 | ErrorDialog 260px clips message; Parameters/Specification/Single Mode disabled |
| `/test/abs-conversion-initialize` | 1 | 15 | 3 | 4/4 | 7/14 · 6/7 · 6/6 · 3/4 | error dialog 260px red 3 lines; grid headers centred; Disable Mutexes is select |
| `/test/abs-dictionary-mass-edit-routine` | 1 | 110 | 12 | 8/8 | 13/20 · 5/5 · 4/6 · 2/2 | overflows main at 768/390; title wraps; lookup column order |
| `/test/abs-parameters` | 15 | 433 | 8 | 12/12 | 5/17 · 8/9 · 5/5 · 4/4 | tab content half width/left; tabs text-sized; labels clipped |
| `/test/abs-parameters/history` | 1 | 20 | 0 | 1/1 | 7/14 · 7/8 · 5/5 · 3/3 | Current view lacks version grid; User/Client cols remain; content flush x0 |
| `/test/abs-toolbox-parameters` | 2 | 83 | 0 | 1/1 | 11/18 · 7/8 · 6/6 · 3/4 | Override caption not in header; panels fixed 600px; opens Main not 3M tab |
| `/test/abstracting-coder-desktop` | 1 | 45 | 0 | 1/1 | 11/13 · 7/7 · 1/1 · 3/4 | Workload/Forms Mgmt/Preferences disabled; grid no scrollbar |
| `/test/abstracting-coder-desktop/[account]` | 5 | 185 | 65 | 50/50 | 8/10 · 7/7 · 1/1 · 7/9 | Reg Info address panel full width; side-menu states wrong; Reg Info tabs/Edit disabled |
| `/test/abstracting-statistical-desktop` | 1 | 46 | 4 | 7/8 | 11/15 · 5/6 · 6/6 · 4/6 | partial headerless column on scroll; group-by tabs disabled |
| `/test/abstracting-system-status` | 1 | 16 | 0 | 1/1 | 8/16 · 5/5 · 6/6 · 3/3 | extra Job Description column; Monthly grid ~2 rows; Importing message missing |
| `/test/activity-log` | 1 | 44 | 1 | 1/1 | 9/19 · 3/5 · 6/6 · 9/10 | Date calendar wide flat grid; Print Destination lacks Fax/Schedule; Restrict rows disabled |
| `/test/activity-log-by-account` | 1 | 11 | 5 | 8/8 | 9/10 · 6/7 · 5/5 · 4/5 | MRN not focused on load; focus not advanced; Facility not bold |
| `/test/chart-document-error-report` | 1 | 25 | 11 | 5/5 | 8/12 · 5/6 · 5/5 · 6/7 | asterisk on all headers; lookup extra side panel+OK |
| `/test/compile-selected-accounts` | 2 | 50 | 28 | 30/30 | 10/18 · 6/7 · 6/6 · 6/6 | List Status/Halt disabled; Group Fields disabled; Thru Exact truncated |
| `/test/current-scan-status` | 1 | 21 | 1 | 1/1 | 9/12 · 5/5 · 1/1 · 6/8 | Print Destination lacks Fax/Schedule; Preferences/Refresh disabled |
| `/test/dictionaries/[dictionary]/[entry]/history` | 2 | 39 | 0 | 0/0 | 11/15 · 4/4 · 5/6 · 4/8 | View vs Edit in strip; rows off-viewport at 390 |
| `/test/dictionaries/[dictionary]/report` | 3 | 77 | 4 | 3/3 | 9/14 · 3/3 · 5/6 · 2/4 | "From Mnemonic" label clipped; File Format Summary twice; APGAR shows Facility panel |
| `/test/dictionaries/access` | 3 | 119 | 1 | 2/2 | 9/15 · 6/6 · 5/6 · 3/3 | legend truncated; label clipped at 390; tabs text-sized |
| `/test/dictionaries/apc` | 3 | 55 | 1 | 5/5 | 9/17 · 6/8 · 6/6 · 6/8 | panels 40% narrow; Mnemonic truncated; arrow won't reopen after Esc |
| `/test/dictionaries/apc-version` | 1 | 29 | 2 | 3/3 | 12/16 · 6/6 · 5/5 · 4/4 | lookup Mnemonic truncated; extra OK |
| `/test/dictionaries/apg` | 1 | 27 | 2 | 4/4 | 10/14 · 6/6 · 5/5 · 3/4 | Version not focused; no ▲/▼ scrollbar; lookup extra OK |
| `/test/dictionaries/apg-mdc` | 1 | 24 | 2 | 5/5 | 10/17 · 4/5 · 6/6 · 6/8 | Version plain box; extra Format group; Change Version enabled |
| `/test/dictionaries/apgar-score` | 1 | 10 | 0 | 0/0 | 10/10 · 7/7 · 1/1 · 5/6 | lookup filter defaults Both not Active |
| `/test/dictionaries/asc-group` | 1 | 30 | 3 | 4/4 | 7/10 · 5/5 · 6/6 · 9/12 | report column 60–70px left; lookup OK enabled; focus not restored |
| `/test/dictionaries/check` | 5 | 63 | 3 | 1/1 | 11/14 · 4/4 · 5/6 · 3/5 | Last Edit wraps; no scroll arrows; default checkboxes |
| `/test/dictionaries/claim-data-set` | 2 | 31 | 0 | 1/1 | 8/12 · 6/6 · 6/6 · 1/1 | form column 80 vs 62%; +× icons vs scroll arrows; Name lacks * |
| `/test/dictionaries/code-edit` | 1 | 45 | 3 | 5/5 | 12/17 · 5/8 · 6/6 · 7/9 | Report column offset; header not bold; Last Edit 1h early |
| `/test/dictionaries/coder-capacity` | 5 | 119 | 7 | 1/1 | 8/11 · 6/6 · 5/5 · 2/3 | tabs text-sized; extra History; Effective Date row doesn't open picker |
| `/test/dictionaries/color-scheme` | 2 | 56 | 5 | 1/1 | 6/12 · 6/6 · 5/5 · 3/4 | Report enabled (greyed in video); no ▲/▼; first rule not highlighted; lookup narrow |
| `/test/dictionaries/color-scheme/report/preview` | 1 | 0 | 0 | 0/0 | 4/8 · 1/3 · 6/6 · 3/3 | no color-scheme run seeded (404 w/o ?run); row pitch 20 vs 15–16; title bold |
| `/test/dictionaries/custom-output` | 1 | 11 | 2 | 0/0 | 9/11 · 6/6 · 1/1 · 4/4 | focus not restored after lookup; extra OK; missing footer button |
| `/test/dictionaries/diagnosis-source` | 1 | 38 | 2 | 4/4 | 7/10 · 4/4 · 6/6 · 7/10 | winter timestamps seeded 1h early; Report enabled w/o entry; Cancel target wrong |
| `/test/dictionaries/drg-cost-weight-los` | 4 | 185 | 18 | 21/21 | 8/13 · 4/4 · 6/6 · 4/8 | error dialog clipped; extra Change Version; footer missing Cancel |
| `/test/dictionaries/drg-reimbursement-rate` | 1 | 71 | 8 | 9/9 | 9/16 · 5/5 · 6/6 · 5/6 | groups split; code vs name; lookup extra Active col + OK |
| `/test/dictionaries/field-map` | 4 | 73 | 0 | 4/4 | 8/16 · 6/6 · 6/6 · 4/4 | no Authorization type seeded; asterisks missing; 1h early |
| `/test/dictionaries/field-map-type` | 2 | 22 | 0 | 0/0 | 9/10 · 5/5 · 5/5 · 2/2 | extra OK in lookup |
| `/test/dictionaries/file-format` | 2 | 21 | 1 | 3/3 | 8/14 · 5/5 · 5/5 · 3/5 | extra Edit item, Summary disabled; no ▲/▼; tab strip narrow |
| `/test/dictionaries/form` | 1 | 13 | 0 | 0/0 | 9/13 · 3/4 · 6/6 · 7/7 | lookup overlaps title bar; extra OK; text 5–6% wide |
| `/test/dictionaries/grouper` | 1 | 54 | 3 | 5/5 | 6/15 · 5/5 · 1/1 · 6/8 | clipped labels; lookup lacks Payer sort; Payer Specific Info disabled; form offset 110px |
| `/test/dictionaries/grouper-version` | 1 | 62 | 8 | 12/12 | 10/12 · 5/5 · 6/6 · 8/11 | winter timestamp 1h early; Flags/Gems rows not greyed |
| `/test/dictionaries/hcc` | 1 | 20 | 0 | 1/1 | 7/12 · 4/4 · 6/6 · 4/4 | lookup shows rows vs No matches; extra OK; footer differs |
| `/test/dictionaries/hcc-rxhcc-version` | 1 | 33 | 2 | 4/4 | 9/12 · 6/6 · 6/6 · 3/4 | lookup rows vs No matches; no scroll controls; field click doesn't open lookup |
| `/test/dictionaries/hcpcs-cpt` | 2 | 74 | 3 | 8/8 | 8/17 · 6/7 · 6/6 · 5/6 | history lacks transaction grid; Code Edits tab disabled (gap); 1h early |
| `/test/dictionaries/hcpcs-cpt-modifier` | 1 | 38 | 0 | 1/1 | 8/12 · 5/5 · 5/5 · 3/3 | first Eff Date row not green; extra 2P seed row; extra OK |
| `/test/dictionaries/hcpcs-cpt-version` | 1 | 31 | 1 | 3/3 | 8/13 · 6/6 · 5/5 · 4/5 | lookup Mnemonic truncated; lookup covers field |
| `/test/dictionaries/hold-reason` | 1 | 37 | 1 | 1/1 | 8/14 · 4/5 · 6/6 · 6/7 | lookup truncates cells; overlaps title; focus not restored |
| `/test/dictionaries/hold-reason/report/preview` | 1 | 0 | 0 | 1/1 | 6/9 · 2/3 · 1/1 · 3/3 | no Detail run seeded; title bold |
| `/test/dictionaries/icd-diagnosis` | 3 | 121 | 5 | 13/13 | 9/13 · 4/4 · 6/6 · 7/10 | Code Edit lookup narrow; boxes 25% wide; extra validation dialog |
| `/test/dictionaries/icd-diagnosis-classification` | 1 | 19 | 0 | 1/1 | 9/13 · 4/4 · 6/6 · 3/3 | grid spacing 140 vs 124; footer missing Cancel; no scroll arrows |
| `/test/dictionaries/icd-hcc-mapping` | 1 | 36 | 2 | 3/3 | 7/14 · 5/5 · 6/6 · 3/4 | no inset; Version not dropdown; grid one tall row |
| `/test/dictionaries/icd-procedure` | 3 | 129 | 2 | 13/13 | 7/14 · 4/6 · 6/6 · 8/9 | report panels narrow; Version prefilled; extra OK |
| `/test/dictionaries/major-diagnostic-category` | 3 | 80 | 5 | 12/12 | 10/12 · 5/5 · 5/5 · 4/4 | extra Code Set line; Version prefilled |
| `/test/dictionaries/msa-cbsa` | 1 | 28 | 0 | 1/1 | 6/11 · 5/5 · 5/5 · 3/4 | no ▲/▼; lookup default Mnemonic not Name |
| `/test/dictionaries/non-cms-drg` | 1 | 90 | 9 | 12/12 | 9/17 · 4/4 · 6/6 · 6/6 | Grouper lookup order/Payer; header wraps; Version prefilled |
| `/test/dictionaries/patient-class` | 1 | 38 | 0 | 1/1 | 10/13 · 5/5 · 1/1 · 5/6 | help icon missing; facility list no ▾/scrollbar; focus not restored |
| `/test/dictionaries/patient-list-format` | 2 | 85 | 2 | 6/6 | 9/10 · 4/4 · 6/6 · 8/10 | seed "ESOP" vs video "ESDP" |
| `/test/dictionaries/product-line` | 1 | 32 | 1 | 3/3 | 11/15 · 4/4 · 6/6 · 3/3 | All not green pill; footer button missing; no scroll arrows |
| `/test/dictionaries/product-line-rule` | 1 | 34 | 2 | 3/3 | 10/15 · 5/5 · 6/6 · 2/2 | tabs look disabled; facility table single row; no scroll arrows |
| `/test/dictionaries/program` | 2 | 50 | 3 | 6/6 | 12/16 · 6/7 · 6/6 · 6/6 | Mnemonic truncated; 1h early; extra OK |
| `/test/dictionaries/project` | 2 | 71 | 4 | 7/7 | 9/14 · 5/5 · 5/5 · 3/3 | help icons missing; facility list no green/scrollbar; extra OK |
| `/test/dictionaries/readmission` | 1 | 18 | 1 | 3/3 | 5/8 · 5/5 · 5/5 · 2/3 | Report enabled (disabled in video); missing dim footer button |
| `/test/dictionaries/referral-source` | 1 | 27 | 2 | 3/3 | 10/15 · 4/4 · 6/6 · 6/6 | lookup overlaps; extra OK; 0 seeded entries |
| `/test/dictionaries/rxhcc` | 1 | 27 | 1 | 3/3 | 5/11 · 5/5 · 1/1 · 4/7 | lookup header narrow; Change Version enabled; lookup shows rows vs No matches |
| `/test/dictionaries/special-study` | 1 | 19 | 3 | 3/3 | 6/9 · 4/4 · 6/6 · 7/10 | focus not restored, arrow won't reopen; Report not greyed; no scrollbar |
| `/test/dictionaries/submission-schedule` | 1 | 59 | 6 | 10/10 | 8/12 · 5/5 · 6/6 · 7/7 | selected hour not green; Audit From not focused |
| `/test/dictionaries/user-preferences` | 1 | 30 | 2 | 2/2 | 6/12 · 5/5 · 6/6 · 3/5 | KTE3659 → "User not found" 404; Person Lookup lacks paging/Filter; opens View not Edit |
| `/test/dictionaries/worklist` | 2 | 45 | 1 | 4/4 | 9/14 · 5/7 · 6/6 · 6/7 | extra OK, Next disabled; tabs greyed; Report not dimmed |
| `/test/dictionaries/worklist-group` | 1 | 35 | 3 | 4/4 | 8/11 · 5/5 · 5/5 · 3/3 | extra Format group; extra OK |
| `/test/edited-and-removed-forms-audit-report` | 1 | 21 | 0 | 1/1 | 5/10 · 4/4 · 5/5 · 4/4 | no "No matches found"; panels ≈405 vs 490px |
| `/test/enter-edit-test-patient-data` | 1 | 54 | 5 | 9/9 | 10/22 · 5/5 · 6/6 · 7/7 | MIS Facility lookup multi-select variant; inputs not full width; Grouper side-by-side |
| `/test/folder-user-report` | 1 | 17 | 6 | 6/6 | 8/11 · 4/4 · 1/1 · 8/9 | error dialog narrower; Report Type not autofocused |
| `/test/general-equivalency-mappings` | 1 | 36 | 7 | 13/13 | 4/11 · 4/4 · 6/6 · 5/8 | version fields 90 vs 830px; versions modal differs; GEMs Overrides disabled (KNOWN_GAPS) |
| `/test/grouper-load-status` | 1 | 20 | 1 | 3/3 | 7/12 · 3/5 · 6/6 · 3/3 | no green current row; Upload Version unframed; title 4.7% narrow |
| `/test/list-medical-records-management-parameters` | 1 | 44 | 2 | 1/1 | 10/17 · 4/4 · 6/6 · 4/4 | Print Destination lacks Fax/Schedule; no colons; lookup extra sort+OK |
| `/test/load-abs-drg-update-file` | 1 | 20 | 1 | 4/4 | 2/12 · 5/6 · 6/6 · 3/7 | version list crash (FIXED after QA); Warning dialog 256 vs 650px; grid 720px |
| `/test/other-productivity-statistics` | 1 | 40 | 2 | 7/7 | 8/10 · 5/5 · 5/5 · 4/5 | rail 119 vs 171px wraps; Yes target unconfirmed |
| `/test/other-vendor-encoder-parameters` | 1 | 59 | 13 | 13/13 | 8/16 · 5/6 · 5/5 · 4/7 | grids half width; no Copy From Effective Date; Fin Class grid missing; Y vs checkbox |
| `/test/recalculate-capacity` | 1 | 28 | 2 | 5/5 | 9/13 · 4/5 · 6/6 · 8/8 | rail 120 vs 171px; End Date picker month; no scrollbar |
| `/test/record-locator-desktop` | 3 | 223 | 21 | 22/22 | 9/14 · 5/5 · 1/2 · 6/10 | Patient Lookup Name col narrow; date fields 70 vs 355px; Batch mode buttons stay enabled |
| `/test/record-locator-productivity-report` | 1 | 43 | 15 | 7/7 | 3/12 · 4/4 · 6/6 · 8/9 | form off-centre; dates prefilled; lookup title Person vs Supervisor |
| `/test/registration-management` | 1 | 67 | 0 | 0/0 | 13/15 · 4/5 · 6/6 · 5/7 | Select Account navigates instead of returning; lookup focus lost |
| `/test/signed-out-records-report` | 1 | 61 | 7 | 7/7 | 10/19 · 4/4 · 6/6 · 8/8 | Location lookup no Filter; Person Lookup Next/Filter disabled, loads all |
| `/test/signed-out-records-report/preview` | 1 | 0 | 0 | 1/1 | 8/12 · 2/3 · 6/6 · 1/1 | portrait vs landscape; boxed header; Page 1 vs 0 |
| `/test/submission-management-desktop` | 1 | 102 | 26 | 25/25 | 7/17 · 3/5 · 5/5 · 1/2 | Provider lookup generic; rail items missing/dimmed; list view lacks actions |
| `/test/transfer-to-permanent-storage-report` | 1 | 83 | 7 | 7/7 | 7/14 · 5/5 · 5/5 · 5/7 | Print/Archive items inert; schedule form narrow; Esc exits Schedule view |
| `/test/view-complication-comorbidity-exclusion` | 1 | 79 | 10 | 11/11 | 10/21 · 5/5 · 6/6 · 7/8 | DX/Version inputs short; ICD lookup extra Active column; Report form one box |

Flows total (in-app): 591/592
