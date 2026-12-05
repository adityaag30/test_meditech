# Flow checklist — dictionary screens

Scope: `/Users/aditya3005/Projects/work/video-scoper/output/meditech` (`flows.json`, 929 flows).
Generated from the scope; `video-flows` ticks these off in `qa/video-flows.md`.

Legend: `⚠` = needs review (confidence < 0.6 or no element). Many state labels (`drawer-hca`, `drawer-chat`,
`drawer-microsoft-loop`, `drawer-scooter-dashboard`, ...) were named after the recording machine's browser
bookmark bar, not the overlay; judge each state by its screenshot. `browser` flows are the recording's own
tab/window switches and are not reproduced.

## activity-cms-system-status → `/test/dictionaries/[dictionary]/[entry]/history`

## dictionary-history → `/test/dictionaries/[dictionary]/[entry]/history`

## active → `/test/dictionaries/[dictionary]/report`

## print-destination → `/test/dictionaries/[dictionary]/report`

## yes-o-no-o-all → `/test/dictionaries/[dictionary]/report`
- [x] ⚠ s3 00:25:58.111 [default] click `—` → mis-facility-lookup/default (`(shared)`) (0.40)
- [x] ⚠ s3 00:26:21.398 [default] click `—` → yes-o-no-o-all/modal-print-destination (0.40)
- [x] ⚠ s3 00:26:23.856 [modal-print-destination] click `—` → yes-o-no-o-all/default (0.50)

## coder-desktop-submission-desktop-statistical-desktop → `/test/dictionaries/access`

## submission-desktop-statistical-desktop → `/test/dictionaries/access`
- [x] ⚠ s3 00:15:02.278 [modal-abs-access-lookup] back `—` → coder-desktop-submission-desktop-statistical-desktop/default (`/test/dictionaries/access`) (0.70)

## the-patient-class-and-body-button-restrictions-defined-on-this-page-will-impact-all → `/test/dictionaries/access`
- [x] ⚠ s3 00:14:20.285 [default] click `—` → submission-desktop-statistical-desktop/default (`/test/dictionaries/access`) (0.50)

## 709-flortaucipir-inj-1-millicuri → `/test/dictionaries/apc`
- [x] ⚠ s2 00:12:44.875 [default] click `—` → him-dept-sefhim/default (`/test/dictionaries/apc`) (0.50)

## apc-dictionary → `/test/dictionaries/apc`
- [x] ⚠ s2 00:12:11.256 [default] click `—` → apc-dictionary/modal-apc-version-lookup (0.50)
- [x] ⚠ s2 00:12:12.584 [modal-apc-version-lookup] click `—` → apc-dictionary/default (0.50)
- [x] ⚠ s2 00:12:22.452 [default] click `—` → 709-flortaucipir-inj-1-millicuri/default (`/test/dictionaries/apc`) (0.50)

## him-dept-sefhim → `/test/dictionaries/apc`
- [x]   s2 00:12:55.872 [default] click `radio-active-yes` → main-menu-efs-test/default (`/test`) (0.65)

## apg-version-dictionary → `/test/dictionaries/apc-version`
- [x] ⚠ s2 00:13:46.865 [default] click `—` → apg-version-dictionary/modal-apc-version-lookup (0.50)
- [x]   s2 00:13:48.194 [modal-apc-version-lookup] click `search-lookup` → apg-version-dictionary/default (0.80)
- [x] ⚠ s2 00:14:16.997 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## ambulatory-patient-grouping-dictionary → `/test/dictionaries/apg`
- [x] ⚠ s2 00:10:51.957 [default] click `—` → ambulatory-patient-grouping-dictionary/modal-apg-version-lookup (0.50)
- [x] ⚠ s2 00:10:58.303 [modal-apg-version-lookup] click `—` → ambulatory-patient-grouping-dictionary/default (0.65)
- [x]   s2 00:11:06.576 [default] click `sel-report-version` → ambulatory-patient-grouping-dictionary/modal-apg-version-lookup (0.80)
- [x]   s2 00:11:10.594 [default] click `sel-report-version` → main-menu-efs-test/default (`/test`) (0.80)

## apg-mdc-dictionary → `/test/dictionaries/apg-mdc`
- [x] ⚠ s2 00:11:41.290 [default] click `—` → apg-mdc-dictionary/modal-apg-version-lookup (0.50)
- [x] ⚠ s2 00:11:46.505 [modal-apg-version-lookup] click `—` → apg-mdc-dictionary/default (0.50)
- [x]   s2 00:11:56.406 [default] click `sel-report-version` → apg-mdc-dictionary/modal-apg-version-lookup (0.65)
- [x]   s2 00:12:00.525 [modal-apg-version-lookup] click `search-lookup` → apg-mdc-dictionary/default (0.65)
- [x]   s2 00:12:04.911 [default] click `input-from-mnemonic` → main-menu-efs-test/default (`/test`) (0.65)

## apgar-score → `/test/dictionaries/apgar-score`

## asc-group-dictionary → `/test/dictionaries/asc-group`
- [x]   s2 00:13:01.056 [default] click `radio-include-selected` → asc-group-dictionary/modal-asc-group-lookup (0.80)
- [x]   s2 00:13:29.857 [modal-asc-group-lookup] click `search-lookup` → asc-group-dictionary/default (0.95)
- [x]   s2 00:13:38.095 [default] click `sel-asc-group` → asc-group-dictionary/modal-asc-group-lookup (0.65)
- [x] ⚠ s2 00:13:42.248 [modal-asc-group-lookup] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## abs-coder → `/test/dictionaries/check`

## check → `/test/dictionaries/check`
- [x] ⚠ s3 00:17:32.436 [default] back `—` → search/default (`/test/abs-parameters`) (0.70)

## coder-is-required-if-the-drg-has-a-status-of-final → `/test/dictionaries/check`

## standard-instructions-customer-instructions-state-subm-fields → `/test/dictionaries/check`

## verdana → `/test/dictionaries/check`

## claim-data-set → `/test/dictionaries/claim-data-set`
- [x] ⚠ s3 00:17:53.299 [default] back `—` → claim-data-set-am-provres/default (`/test/dictionaries/claim-data-set`) (0.70)

## claim-data-set-am-provres → `/test/dictionaries/claim-data-set`

## mis-abs-code-edit-dictionary → `/test/dictionaries/code-edit`
- [x]   s2 00:10:31.493 [default] click `input-code-edit-list` → mis-abs-code-edit-dictionary/modal-abstracting-code-edit-lookup (0.80)
- [x] ⚠ s2 00:10:36.609 [modal-abstracting-code-edit-lookup] click `—` → mis-abs-code-edit-dictionary/default (0.50)
- [x]   s2 00:10:41.360 [default] click `input-code-edit-list` → mis-abs-code-edit-dictionary/modal-print-destination (0.80)
- [x]   s2 00:10:44.283 [modal-print-destination] click `input-printer` → mis-abs-code-edit-dictionary/default (0.85)
- [x]   s2 00:10:46.841 [default] click `input-code-edit-list` → main-menu-efs-test/default (`/test`) (0.80)

## coder → `/test/dictionaries/coder-capacity`

## from-date → `/test/dictionaries/coder-capacity`
- [x] ⚠ s3 00:18:50.804 [modal-date] back `—` → from-date/default (0.85)

## kce2244-a-thabitha → `/test/dictionaries/coder-capacity`

## override → `/test/dictionaries/coder-capacity`

## thru-date → `/test/dictionaries/coder-capacity`

## mnemonic → `/test/dictionaries/color-scheme`

## o-selected → `/test/dictionaries/color-scheme`
- [x] ⚠ s3 00:19:47.213 [modal-include] click-outside `—` → test-s0000395204680461-preview-7fid-f55cb18bf868417cb368a8ab81c91171-40-6056/default (`/test/dictionaries/color-scheme/report/preview`) (0.70)

## test-s0000395204680461-preview-7fid-f55cb18bf868417cb368a8ab81c91171-40-6056 → `/test/dictionaries/color-scheme/report/preview`

## custom-output → `/test/dictionaries/custom-output`

## diagnosis-source-dictionary → `/test/dictionaries/diagnosis-source`
- [x] ⚠ s2 00:26:14.295 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x] ⚠ s2 00:26:21.115 [default] click `—` → diagnosis-source-dictionary/modal-diagnosis-source-lookup (0.50)
- [x]   s2 00:26:23.573 [modal-diagnosis-source-lookup] click `search-lookup` → diagnosis-source-dictionary/default (0.65)
- [x] ⚠ s2 00:26:36.729 [modal-diagnosis-source-lookup] click `—` → diagnosis-source-dictionary/default (0.50)

## 001-heart-transplant-or-implant-of-heart-assist-system-with-mcc → `/test/dictionaries/drg-cost-weight-los`
- [x] ⚠ s4 00:02:00.255 [default] click `—` → 001-heart-transplant-or-implant-of-heart-assist-system-with-mcc/drawer-hca (0.65)
- [x] ⚠ s4 00:02:01.351 [drawer-hca] click `—` → 001-heart-transplant-or-implant-of-heart-assist-system-with-mcc/default (0.50)
- [x] ⚠ s4 00:02:24.141 [default] click `—` → drg-cost-weight-and-los-dictionary/default (`/test/dictionaries/drg-cost-weight-los`) (0.50)

## cms-diagnostic-related-group-lookup-42 → `/test/dictionaries/drg-cost-weight-los`
- [x]   s2 00:16:48.584 [default] click `search-drg` → main-menu-efs-test/default (`/test`) (0.80)

## drg-cost-weight-and-los-dictionary → `/test/dictionaries/drg-cost-weight-los`
- [x] ⚠ s2 00:17:01.773 [default] click `—` → drg-cost-weight-and-los-dictionary/modal-grouper-version-lookup (0.50)
- [x]   s2 00:17:03.101 [modal-grouper-version-lookup] click `menu-version-43-1` → drg-cost-weight-and-los-dictionary/default (0.80)
- [x]   s2 00:17:05.361 [default] click `input-effective-date-from` → heart-transplant-or-implant-of-heart-assist-system-with-mcc/default (`/test/dictionaries/drg-cost-weight-los`) (0.65)
- [x] ⚠ s2 00:17:18.450 [modal-grouper-version-lookup] click `—` → drg-cost-weight-and-los-dictionary/default (0.50)
- [x] ⚠ s2 00:17:20.376 [default] click `—` → drg-cost-weight-and-los-dictionary/modal-date (0.50)
- [x] ⚠ s2 00:17:20.908 [modal-date] click-outside `—` → drg-cost-weight-and-los-dictionary/default (0.70)
- [x]   s2 00:17:30.808 [default] click `input-effective-date-thru` → drg-cost-weight-and-los-dictionary/modal-abs-financial-class-lookup (0.65)
- [x] ⚠ s2 00:17:34.662 [modal-abs-financial-class-lookup] click `—` → drg-cost-weight-and-los-dictionary/default (0.50)
- [x] ⚠ s2 00:17:49.678 [default] click `—` → cms-diagnostic-related-group-lookup-42/default (`/test/dictionaries/drg-cost-weight-los`) (0.65)
- [x] ⚠ s2 00:17:57.916 [default] click `—` → drg-cost-weight-and-los-dictionary/drawer-1 (0.50)
- [x] ⚠ s2 00:17:58.447 [drawer-1] click `—` → drg-cost-weight-and-los-dictionary/drawer-chat (0.50)
- [x] ⚠ s2 00:18:00.342 [drawer-chat] click `—` → drg-cost-weight-and-los-dictionary/default (0.50)
- [x] ⚠ s2 00:18:19.484 [default] click `—` → drg-cost-weight-and-los-dictionary/modal-print-destination (0.50)
- [x] ⚠ s2 00:18:20.075 [modal-print-destination] click-outside `—` → drg-cost-weight-and-los-dictionary/default (0.70)
- [x]   s2 00:18:21.471 [default] click `card-abs-financial-class-list` → main-menu-efs-test/default (`/test`) (0.65)
- [x] ⚠ s4 00:01:56.235 [default] click `—` → drg-cost-weight-and-los-dictionary/modal-abs-financial-class-lookup (0.20)
- [x] ⚠ s4 00:01:57.332 [modal-abs-financial-class-lookup] click-outside `—` → drg-cost-weight-and-los-dictionary/default (0.50)
- [x] ⚠ s4 00:01:59.524 [default] click `—` → 001-heart-transplant-or-implant-of-heart-assist-system-with-mcc/default (`/test/dictionaries/drg-cost-weight-los`) (0.55)
- [x] ⚠ s4 00:02:32.414 [modal-grouper-version-lookup] click-outside `—` → drg-cost-weight-and-los-dictionary/default (0.70)
- [x] ⚠ s4 00:02:36.139 [default] click `—` → drg-cost-weight-and-los-dictionary/drawer-hca (0.65)
- [x] ⚠ s4 00:02:36.432 [drawer-hca] click `—` → drg-cost-weight-and-los-dictionary/default (0.30)
- [x] ⚠ s4 00:02:43.375 [modal-incidents-service] click-outside `—` → drg-cost-weight-and-los-dictionary/modal-1 (0.70)
- [x] ⚠ s4 00:02:45.203 [modal-1] click `—` → drg-cost-weight-and-los-dictionary/modal-gcn-transition-ma (0.65)
- [x] ⚠ s4 00:02:46.897 [modal-gcn-transition-ma] click `—` → drg-cost-weight-and-los-dictionary/modal-abs-financial-class-lookup (0.50)
- [x] ⚠ s4 00:03:00.551 [default] click `btn-close` → main-menu-efs-test/default (`/test`) (0.50)

## heart-transplant-or-implant-of-heart-assist-system-with-mcc → `/test/dictionaries/drg-cost-weight-los`
- [x]   s2 00:17:11.639 [default] click `sel-effective-date` → heart-transplant-or-implant-of-heart-assist-system-with-mcc/drawer-chat (0.65)
- [x]   s2 00:17:12.968 [drawer-chat] click `menu-date-10-01-23` → heart-transplant-or-implant-of-heart-assist-system-with-mcc/default (0.80)
- [x] ⚠ s2 00:17:15.659 [default] click `—` → drg-cost-weight-and-los-dictionary/default (`/test/dictionaries/drg-cost-weight-los`) (0.50)

## drg-reimbursement-rate-dictionary → `/test/dictionaries/drg-reimbursement-rate`
- [x] ⚠ s2 00:18:28.015 [default] click `—` → drg-reimbursement-rate-dictionary/modal-abs-financial-class-lookup (0.40)
- [x] ⚠ s2 00:18:29.144 [modal-abs-financial-class-lookup] click `—` → drg-reimbursement-rate-dictionary/default (0.50)
- [x] ⚠ s2 00:18:31.610 [default] click `—` → drg-reimbursement-rate-dictionary/drawer-chat (0.40)
- [x] ⚠ s2 00:18:33.496 [drawer-chat] click `—` → drg-reimbursement-rate-dictionary/default (0.50)
- [x]   s2 00:18:36.291 [default] click `input-effective-date-thru` → drg-reimbursement-rate-dictionary/drawer-chat (0.70)
- [x] ⚠ s2 00:18:52.439 [default] click `input-effective-date-from` → drg-reimbursement-rate-dictionary/drawer-hca (0.55)
- [x] ⚠ s2 00:18:54.059 [drawer-hca] click `—` → drg-reimbursement-rate-dictionary/default (0.50)
- [x] ⚠ s2 00:19:04.225 [default] click `input-effective-date-from` → drg-reimbursement-rate-dictionary/modal-print-destination (0.55)
- [x] ⚠ s2 00:19:04.591 [modal-print-destination] click-outside `—` → drg-reimbursement-rate-dictionary/modal-10-01-22 (0.70)
- [x]   s2 00:19:42.928 [default] click `input-effective-date-thru` → drg-reimbursement-rate-dictionary/modal-effective-date-thru (0.65)
- [x] ⚠ s2 00:19:42.928 [modal-effective-date-thru] click `—` → drg-reimbursement-rate-dictionary/default (0.50)
- [x] ⚠ s2 00:19:45.120 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x] ⚠ s4 00:04:34.123 [modal-abs-financial-class-lookup] click-outside `—` → drg-reimbursement-rate-dictionary/default (0.70)
- [x] ⚠ s4 00:04:36.582 [default] click `—` → drg-reimbursement-rate-dictionary/drawer-hca (0.30)
- [x] ⚠ s4 00:05:07.244 [default] click `—` → drg-reimbursement-rate-dictionary/modal-gcn-transition-ma (0.55)
- [x] ⚠ s4 00:05:14.686 [modal-gcn-transition-ma] click-outside `—` → main-menu-efs-test/default (`/test`) (0.50)

## last-edit-12-10-25-15-44 → `/test/dictionaries/field-map`
- [x] ⚠ s3 00:22:11.425 [default] click `—` → mnemonic-surghxmap/default (`/test/dictionaries/field-map`) (0.55)

## mnemonic-surghxmap → `/test/dictionaries/field-map`

## problem-lookup → `/test/dictionaries/field-map`
- [x]   s3 00:21:31.727 [default] click `btn-cancel` → last-edit-12-10-25-15-44/default (`/test/dictionaries/field-map`) (0.65)

## surghxmap-active-problem-surgical-events → `/test/dictionaries/field-map`
- [x] ⚠ s3 00:21:04.817 [default] click `—` → mis-field-map-type-lookup/default (`/test/dictionaries/field-map-type`) (0.50)
- [x] ⚠ s3 00:21:11.960 [default] click `—` → problem-lookup/default (`/test/dictionaries/field-map`) (0.50)

## field-map-type → `/test/dictionaries/field-map-type`

## mis-field-map-type-lookup → `/test/dictionaries/field-map-type`

## billing-info-administrative → `/test/dictionaries/file-format`
- [x] ⚠ s3 00:22:42.388 [default] click `—` → file-format-lookup/default (`/test/dictionaries/file-format`) (0.40)
- [x] ⚠ s3 00:23:00.260 [default] click `—` → yes-o-no-o-all/default (`/test/dictionaries/[dictionary]/report`) (0.40)

## file-format-lookup → `/test/dictionaries/file-format`
- [x] ⚠ s3 00:23:36.073 [default] back `—` → yes-o-no-o-all/default (`/test/dictionaries/[dictionary]/report`) (0.70)

## abs-form-lookup → `/test/dictionaries/form`

## grouper-dictionary → `/test/dictionaries/grouper`
- [x]   s2 00:20:53.091 [default] click `card-grouper-name-list` → grouper-dictionary/modal-grouper-name-lookup (0.70)
- [x]   s2 00:20:54.685 [modal-grouper-name-lookup] click `chk-grouper-alaska-apr-drg-apr` → grouper-dictionary/default (0.80)
- [x] ⚠ s2 00:21:18.538 [default] click `—` → grouper-dictionary/modal-grouper-name-lookup (0.50)
- [x] ⚠ s2 00:21:21.262 [modal-grouper-name-lookup] click `—` → grouper-dictionary/default (0.50)
- [x]   s2 00:26:49.618 [default] click `card-drg-related-data-grid` → icd-procedure-dictionary/default (`/test/dictionaries/icd-procedure`) (0.65)

## grouper-version-dictionary → `/test/dictionaries/grouper-version`
- [x]   s2 00:21:45.115 [default] click `tab-activity` → grouper-version-dictionary/modal-grouper-version-lookup (0.80)
- [x] ⚠ s2 00:21:46.210 [modal-grouper-version-lookup] click `—` → grouper-version-dictionary/default (0.50)
- [x]   s2 00:22:09.773 [default] click `input-thru-mnemonic` → grouper-version-dictionary/modal-grouper-version-lookup (0.80)
- [x]   s2 00:22:19.698 [default] click `tab-activity` → grouper-version-dictionary/modal-include (0.80)
- [x] ⚠ s2 00:22:19.930 [modal-include] click `—` → grouper-version-dictionary/default (0.50)
- [x] ⚠ s2 00:22:27.837 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x]   s4 00:03:06.333 [default] click `tab-cms-system-status` → grouper-version-dictionary/modal-grouper-version-lookup (0.70)
- [x] ⚠ s4 00:03:07.495 [modal-grouper-version-lookup] click-outside `—` → grouper-version-dictionary/default (0.70)
- [x] ⚠ s4 00:04:16.349 [default] click `—` → grouper-version-dictionary/modal-include (0.50)
- [x]   s4 00:04:19.871 [modal-grouper-version-lookup] click `search-grouper-version` → grouper-version-dictionary/default (0.60)
- [x]   s4 00:04:22.564 [default] click `btn-back` → grouper-version-dictionary/modal-selectedtno (0.75)
- [x]   s4 00:04:23.957 [modal-selectedtno] click `btn-print-cancel` → grouper-version-dictionary/default (0.80)

## hierarchical-condition-category → `/test/dictionaries/hcc`
- [x]   s2 00:31:41.498 [default] click `sel-version` → main-menu-efs-test/default (`/test`) (0.65)

## hcc-rxhcc-version-dictionary → `/test/dictionaries/hcc-rxhcc-version`
- [x] ⚠ s2 00:31:08.609 [default] click `—` → hcc-rxhcc-version-dictionary/modal-icohcc-rxhcc-version-lookup (0.50)
- [x] ⚠ s2 00:31:09.972 [modal-icohcc-rxhcc-version-lookup] click `—` → hcc-rxhcc-version-dictionary/modal-hcc-rxhcc-version-lookup (0.65)
- [x]   s2 00:31:12.163 [modal-hcc-rxhcc-version-lookup] click `search-lookup` → hcc-rxhcc-version-dictionary/default (0.80)
- [x]   s2 00:31:17.645 [default] click `input-from-mnemonic` → main-menu-efs-test/default (`/test`) (0.80)

## hcpcs-cpt-dictionary → `/test/dictionaries/hcpcs-cpt`
- [x] ⚠ s2 00:22:32.855 [default] click `—` → hcpcs-cpt-dictionary/modal-hcpcs-cpt-version-lookup (0.50)
- [x]   s2 00:22:34.182 [modal-hcpcs-cpt-version-lookup] click `radio-version-mnemonic` → hcpcs-cpt-dictionary/default (0.65)
- [x] ⚠ s2 00:22:38.834 [default] click `—` → hcpcs-cpt-lookup-20240101/default (`/test/dictionaries/hcpcs-cpt`) (0.50)
- [x]   s2 00:23:06.739 [default] click `input-version` → hcpcs-cpt-lookup-20240101/default (`/test/dictionaries/hcpcs-cpt`) (0.65)
- [x] ⚠ s2 00:23:26.543 [default] click `—` → hcpcs-cpt-dictionary/modal-abstracting-code-edit-lookup (0.50)
- [x] ⚠ s2 00:23:28.996 [modal-abstracting-code-edit-lookup] click `—` → hcpcs-cpt-dictionary/default (0.50)
- [x]   s2 00:23:33.116 [default] click `tab-code-edits-and-asc-groups` → main-menu-efs-test/default (`/test`) (0.65)

## hcpcs-cpt-lookup-20240101 → `/test/dictionaries/hcpcs-cpt`
- [x] ⚠ s2 00:22:39.929 [default] click `—` → hcpcs-cpt-dictionary/default (`/test/dictionaries/hcpcs-cpt`) (0.50)

## hcpcs-cpt-modifier-dictionary → `/test/dictionaries/hcpcs-cpt-modifier`
- [x] ⚠ s2 00:23:53.116 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## hcpcs-cpt-version-dictionary → `/test/dictionaries/hcpcs-cpt-version`
- [x] ⚠ s2 00:23:57.998 [default] click `—` → hcpcs-cpt-version-dictionary/modal-hcpcs-cpt-version (0.50)
- [x] ⚠ s2 00:23:59.427 [modal-hcpcs-cpt-version] click `—` → hcpcs-cpt-version-dictionary/default (0.50)
- [x]   s2 00:24:15.041 [default] click `tab-activity` → main-menu-efs-test/default (`/test`) (0.80)

## hold-reason → `/test/dictionaries/hold-reason`
- [x] ⚠ s3 00:25:43.860 [default] back `—` → hold-reason/modal-hold-reason-lookup (0.70)

## view → `/test/dictionaries/hold-reason/report/preview`
- [x] ⚠ s3 00:26:41.730 [default] click `b-1219-874` → yes-o-no-o-all/default (`/test/dictionaries/[dictionary]/report`) (0.55)

## icd-diagnosis-dictionary → `/test/dictionaries/icd-diagnosis`
- [x] ⚠ s2 00:24:24.310 [default] click `—` → typhoid-fever-with-heart-involvement/default (`/test/dictionaries/icd-diagnosis`) (0.40)
- [x] ⚠ s2 00:24:44.641 [default] click `radio-exempt-poa-all` → icd-diagnosis-lookup-41-1/default (`/test/dictionaries/icd-diagnosis`) (0.55)
- [x]   s2 00:25:30.668 [default] click `input-version` → icd-diagnosis-dictionary/modal-abstracting-code-edit-lookup (0.65)
- [x] ⚠ s2 00:25:33.742 [modal-abstracting-code-edit-lookup] click `—` → icd-diagnosis-dictionary/default (0.50)
- [x]   s2 00:25:36.166 [default] click `input-version` → icd-diagnosis-dictionary/modal-print-destination (0.65)
- [x]   s2 00:25:37.761 [modal-print-destination] click `input-printer` → icd-diagnosis-dictionary/default (0.80)
- [x] ⚠ s2 00:25:41.649 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x] ⚠ s4 00:07:30.837 [default] click `—` → icd-diagnosis-dictionary/modal-grouper-version-lookup (0.50)
- [x] ⚠ s4 00:07:32.253 [modal-grouper-version-lookup] click `—` → icd-diagnosis-dictionary/default (0.30)
- [x] ⚠ s4 00:07:35.244 [drawer-hca] click `—` → icd-diagnosis-dictionary/default (0.50)
- [x] ⚠ s4 00:08:02.650 [default] click `btn-ok` → icd-diagnosis-dictionary/modal-version (0.50)
- [x]   s4 00:08:05.441 [modal-version] click `btn-print-cancel` → icd-diagnosis-dictionary/default (0.80)

## typhoid-fever-with-heart-involvement → `/test/dictionaries/icd-diagnosis`
- [x] ⚠ s2 00:24:40.255 [default] click `—` → icd-diagnosis-dictionary/default (`/test/dictionaries/icd-diagnosis`) (0.50)
- [x] ⚠ s4 00:05:49.168 [default] click `—` → main-menu-efs-test/default (`/test`) (0.30)

## icd-diagnosis-classification-dictionary → `/test/dictionaries/icd-diagnosis-classification`
- [x] ⚠ s2 00:25:46.568 [default] click `—` → icd-diagnosis-classification-dictionary/drawer-chat (0.50)
- [x]   s2 00:25:48.492 [drawer-chat] click `search-lookup` → icd-diagnosis-classification-dictionary/default (0.95)
- [x] ⚠ s2 00:25:56.997 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## icd-diagnosis-mapping-to-hierarchical-condition-category-dictionary → `/test/dictionaries/icd-hcc-mapping`
- [x] ⚠ s2 00:31:45.385 [default] click `—` → icd-diagnosis-mapping-to-hierarchical-condition-category-dictionary/modal-hcc-rxhcc-version-lookup (0.50)
- [x]   s2 00:31:55.485 [modal-hcc-rxhcc-version-lookup] click `search-lookup` → icd-diagnosis-mapping-to-hierarchical-condition-category-dictionary/default (0.80)
- [x] ⚠ s2 00:31:59.869 [default] click `—` → main-menu-efs-test/default (`/test`) (0.65)

## bypass-cerebral-ventricle-to-intestine-with-autologous-tissue-substitute-open-approach → `/test/dictionaries/icd-procedure`
- [x] ⚠ s2 00:27:41.144 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x] ⚠ s4 00:08:25.440 [default] click `—` → icd-procedure-dictionary/default (`/test/dictionaries/icd-procedure`) (0.30)
- [x] ⚠ s4 00:08:46.773 [default] auto `—` → main-menu-efs-test/default (`/test`) (0.25)

## icd-procedure-dictionary → `/test/dictionaries/icd-procedure`
- [x] ⚠ s2 00:26:47.094 [default] click `—` → icd-procedure-lookup-42-1/default (`/test/dictionaries/icd-procedure`) (0.40)
- [x]   s2 00:27:07.192 [default] click `input-icd-procedure-list` → icd-procedure-lookup-42-1/default (`/test/dictionaries/icd-procedure`) (0.70)
- [x] ⚠ s2 00:27:21.411 [default] click `input-icd-procedure-list` → icd-procedure-dictionary/drawer-chut (0.55)
- [x] ⚠ s2 00:27:23.038 [drawer-chut] click `—` → icd-procedure-dictionary/default (0.50)
- [x] ⚠ s2 00:27:34.368 [default] click `—` → bypass-cerebral-ventricle-to-intestine-with-autologous-tissue-substitute-open-approach/default (`/test/dictionaries/icd-procedure`) (0.40)
- [x] ⚠ s4 00:08:16.437 [default] click `—` → icd-procedure-dictionary/modal-grouper-version-lookup (0.40)
- [x]   s4 00:08:17.201 [modal-grouper-version-lookup] click `menu-version-42` → icd-procedure-dictionary/default (0.75)
- [x]   s4 00:08:20.723 [default] click `radio-include-range` → bypass-cerebral-ventricle-to-intestine-with-autologous-tissue-substitute-open-approach/default (`/test/dictionaries/icd-procedure`) (0.60)
- [x]   s4 00:08:31.752 [default] click `radio-include-range` → icd-procedure-dictionary/drawer-hca (0.65)
- [x] ⚠ s4 00:08:32.550 [drawer-hca] click `menu-procedure-0016074` → icd-procedure-dictionary/default (0.45)

## icd-procedure-lookup-42-1 → `/test/dictionaries/icd-procedure`
- [x] ⚠ s2 00:26:50.150 [default] click `—` → icd-procedure-dictionary/default (`/test/dictionaries/icd-procedure`) (0.50)
- [x] ⚠ s2 00:28:41.208 [default] click `—` → major-diagnostic-category-dictionary/default (`/test/dictionaries/major-diagnostic-category`) (0.50)

## 8-diseases-disorders-of-the-musculoskeletal-system-conn-tissue → `/test/dictionaries/major-diagnostic-category`
- [x] ⚠ s2 00:28:14.565 [default] click `—` → 8-diseases-disorders-of-the-musculoskeletal-system-conn-tissue/dropdown-1 (0.50)
- [x] ⚠ s2 00:28:20.046 [dropdown-1] click-outside `—` → 8-diseases-disorders-of-the-musculoskeletal-system-conn-tissue/default (0.85)
- [x] ⚠ s2 00:28:27.953 [default] click `—` → major-diagnostic-category-dictionary/default (`/test/dictionaries/major-diagnostic-category`) (0.50)

## major-diagnostic-category-dictionary → `/test/dictionaries/major-diagnostic-category`
- [x] ⚠ s2 00:27:51.509 [default] click `—` → major-diagnostic-category-dictionary/modal-grouper-version-lookup (0.50)
- [x] ⚠ s2 00:28:03.568 [modal-grouper-version-lookup] click-outside `—` → major-diagnostic-category-lookup-42-1/default (`/test/dictionaries/major-diagnostic-category`) (0.70)
- [x] ⚠ s2 00:28:06.160 [default] click `—` → 8-diseases-disorders-of-the-musculoskeletal-system-conn-tissue/default (`/test/dictionaries/major-diagnostic-category`) (0.40)
- [x]   s2 00:28:33.767 [default] click `input-mdc-list` → major-diagnostic-category-lookup-42-1/default (`/test/dictionaries/major-diagnostic-category`) (0.80)
- [x] ⚠ s2 00:28:42.775 [default] click `—` → major-diagnostic-category-dictionary/modal-print-destination (0.65)
- [x] ⚠ s2 00:28:43.367 [modal-print-destination] click `input-printer` → major-diagnostic-category-dictionary/default (0.55)
- [x] ⚠ s2 00:28:51.075 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## major-diagnostic-category-lookup-42-1 → `/test/dictionaries/major-diagnostic-category`
- [x]   s2 00:28:05.794 [default] click `card-row-8` → major-diagnostic-category-dictionary/default (`/test/dictionaries/major-diagnostic-category`) (0.80)
- [x] ⚠ s2 00:28:41.208 [default] click `—` → major-diagnostic-category-dictionary/default (`/test/dictionaries/major-diagnostic-category`) (0.50)

## msa-cbsa-code-dictionary → `/test/dictionaries/msa-cbsa`
- [x]   s2 00:29:18.716 [default] click `sel-msa-cbsa-code` → msa-cbsa-code-dictionary/drawer-chat (0.80)
- [x] ⚠ s2 00:29:29.678 [drawer-chat] click `—` → msa-cbsa-code-dictionary/default (0.50)
- [x]   s2 00:29:34.062 [default] click `input-thru-mnemonic` → main-menu-efs-test/default (`/test`) (0.80)

## non-cms-diagnostic-related-group-dictionary → `/test/dictionaries/non-cms-drg`
- [x] ⚠ s2 00:29:41.114 [default] click `—` → non-cms-diagnostic-related-group-dictionary/modal-grouper-version-lookup (0.50)
- [x]   s2 00:29:54.327 [modal-grouper-version-lookup] click `menu-version-43` → non-cms-diagnostic-related-group-dictionary/default (0.80)
- [x] ⚠ s2 00:30:04.468 [default] click `—` → non-cms-diagnostic-related-group-dictionary/modal-grouper-name-lookup (0.50)
- [x]   s2 00:30:06.386 [modal-grouper-name-lookup] click `search-grouper-name` → non-cms-diagnostic-related-group-dictionary/default (0.70)
- [x]   s2 00:30:10.012 [default] click `sel-version` → non-cms-diagnostic-related-group-dictionary/drawer-chat (0.80)
- [x] ⚠ s2 00:30:12.931 [drawer-chat] click `—` → non-cms-diagnostic-related-group-dictionary/default (0.50)
- [x] ⚠ s2 00:30:31.877 [default] click `—` → non-cms-diagnostic-related-group-dictionary/drawer-chat (0.50)
- [x]   s2 00:30:40.937 [default] click `input-from-mnemonic` → main-menu-efs-test/default (`/test`) (0.80)
- [x] ⚠ s4 00:08:52.848 [modal-grouper-version-lookup] click-outside `—` → non-cms-diagnostic-related-group-dictionary/default (0.70)
- [x]   s4 00:09:01.285 [default] click `radio-active-yes` → non-cms-diagnostic-related-group-dictionary/drawer-hca (0.80)
- [x]   s4 00:09:10.621 [drawer-hca] click `icon-close-drg-lookup` → non-cms-diagnostic-related-group-dictionary/default (0.70)
- [x] ⚠ s4 00:09:22.182 [default] click `—` → non-cms-diagnostic-related-group-dictionary/drawer-hca (0.65)
- [x] ⚠ s4 00:09:22.182 [drawer-hca] click `—` → non-cms-diagnostic-related-group-dictionary/drawer-gcn-transition-ma (0.65)
- [x] ⚠ s4 00:09:25.409 [drawer-gcn-transition-ma] dismiss `—` → non-cms-diagnostic-related-group-dictionary/default (0.45)
- [x] ⚠ s4 00:09:31.218 [default] click `—` → main-menu-efs-test/default (`/test`) (0.30)
- [x]   s4 00:09:40.520 [modal-grouper-version-lookup] click `menu-version-42` → non-cms-diagnostic-related-group-dictionary/default (0.75)
- [x] ⚠ s4 00:09:43.808 [modal-grouper-name-lookup] click-outside `—` → non-cms-diagnostic-related-group-dictionary/default (0.50)
- [x] ⚠ s4 00:09:49.522 [drawer-hca] click `—` → non-cms-diagnostic-related-group-dictionary/default (0.30)
- [x] ⚠ s4 00:09:50.952 [default] click `—` → non-cms-diagnostic-related-group-dictionary/modal-version (0.40)
- [x] ⚠ s4 00:09:54.240 [modal-version] click-outside `—` → main-menu-efs-test/default (`/test`) (0.50)

## patient-class-dictionary → `/test/dictionaries/patient-class`
- [x]   s2 00:00:11.726 [default] click `card-facility-mercy` → patient-class-dictionary/drawer-hca (0.80)
- [x] ⚠ s2 00:00:13.184 [drawer-hca] click `—` → patient-class-dictionary/default (0.50)
- [x]   s2 00:01:17.799 [default] click `card-facility-mercy` → main-menu-efs-test/default (`/test`) (0.65)

## ambdab-amb-direct-appointment-booking → `/test/dictionaries/patient-list-format`
- [x] ⚠ s2 00:01:51.518 [default] click `—` → patient-list-format-dictionary/default (`/test/dictionaries/patient-list-format`) (0.50)

## patient-list-format-dictionary → `/test/dictionaries/patient-list-format`
- [x] ⚠ s2 00:01:23.313 [default] click `—` → patient-list-format-dictionary/drawer-hca (0.65)
- [x] ⚠ s2 00:01:23.811 [drawer-hca] click `—` → patient-list-format-dictionary/default (0.50)
- [x]   s2 00:01:27.399 [default] click `sel-patient-list-format` → ambdab-amb-direct-appointment-booking/default (`/test/dictionaries/patient-list-format`) (0.80)
- [x] ⚠ s2 00:02:07.198 [default] click `—` → patient-list-format-dictionary/modal-include (0.40)
- [x]   s2 00:02:07.696 [modal-include] click `menu-print-preview` → patient-list-format-dictionary/modal-yes (0.65)
- [x] ⚠ s2 00:02:09.624 [modal-yes] click `—` → patient-list-format-dictionary/default (0.50)
- [x]   s2 00:02:11.584 [default] click `radio-include-selected` → main-menu-efs-test/default (`/test`) (0.70)

## product-line-dictionary → `/test/dictionaries/product-line`
- [x]   s2 00:02:23.644 [default] click `radio-active-all` → product-line-dictionary/modal-product-line-lookup (0.65)
- [x]   s2 00:02:32.645 [modal-product-line-lookup] click `search-product-line` → product-line-dictionary/default (0.95)
- [x]   s2 00:02:45.004 [default] click `sel-product-line` → main-menu-efs-test/default (`/test`) (0.80)

## product-line-rules-dictionary → `/test/dictionaries/product-line-rule`
- [x] ⚠ s2 00:02:51.516 [default] click `—` → product-line-rules-dictionary/modal-product-line-rules-lookup (0.50)
- [x] ⚠ s2 00:03:02.047 [modal-product-line-rules-lookup] click `—` → product-line-rules-dictionary/default (0.50)
- [x] ⚠ s2 00:03:08.824 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## all-code-diagnosis-procedure-hcpcs-and-status → `/test/dictionaries/program`
- [x] ⚠ s2 00:04:00.881 [default] click `—` → program-dictionary/default (`/test/dictionaries/program`) (0.50)

## program-dictionary → `/test/dictionaries/program`
- [x] ⚠ s2 00:03:16.207 [default] click `—` → program-dictionary/modal-program-lookup (0.50)
- [x] ⚠ s2 00:03:23.640 [modal-program-lookup] click `—` → all-code-diagnosis-procedure-hcpcs-and-status/default (`/test/dictionaries/program`) (0.50)
- [x]   s2 00:04:12.677 [default] click `tab-main` → program-dictionary/modal-program-lookup (0.65)
- [x] ⚠ s2 00:04:15.697 [modal-program-lookup] click `—` → program-dictionary/default (0.50)
- [x] ⚠ s2 00:04:20.348 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## cod-comm-coding-comments → `/test/dictionaries/project`
- [x] ⚠ s2 00:05:05.031 [default] click `—` → project-dictionary/default (`/test/dictionaries/project`) (0.50)

## project-dictionary → `/test/dictionaries/project`
- [x] ⚠ s2 00:04:31.516 [default] click `—` → project-dictionary/modal-project-lookup (0.50)
- [x] ⚠ s2 00:04:33.238 [modal-project-lookup] click `—` → project-dictionary/default (0.50)
- [x]   s2 00:04:46.661 [default] click `input-facility-list` → project-dictionary/modal-mis-facility-lookup (0.65)
- [x] ⚠ s2 00:04:49.948 [modal-mis-facility-lookup] click `—` → project-dictionary/default (0.50)
- [x] ⚠ s2 00:05:01.742 [default] click `—` → cod-comm-coding-comments/default (`/test/dictionaries/project`) (0.50)
- [x] ⚠ s2 00:05:06.990 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## readmission-dictionary → `/test/dictionaries/readmission`
- [x]   s2 00:05:11.841 [default] click `btn-view` → readmission-dictionary/modal-readmission-lookup (0.65)
- [x]   s2 00:05:18.683 [modal-readmission-lookup] click `input-search` → readmission-dictionary/default (0.65)
- [x] ⚠ s2 00:05:21.475 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## referral-source-dictionary → `/test/dictionaries/referral-source`
- [x]   s2 00:05:28.320 [default] click `input-referral-source` → referral-source-dictionary/modal-referral-source-lookup (0.80)
- [x]   s2 00:05:36.822 [modal-referral-source-lookup] click `input-search` → referral-source-dictionary/default (0.80)
- [x] ⚠ s2 00:05:42.072 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## drug-hierarchical-condition-category-dictionary → `/test/dictionaries/rxhcc`
- [x] ⚠ s2 00:30:57.088 [default] click `—` → drug-hierarchical-condition-category-dictionary/modal-hcc-rxhcc-version-lookup (0.50)
- [x] ⚠ s2 00:30:59.573 [modal-hcc-rxhcc-version-lookup] click `—` → drug-hierarchical-condition-category-dictionary/default (0.50)
- [x] ⚠ s2 00:31:04.490 [default] click `—` → main-menu-efs-test/default (`/test`) (0.65)

## special-study-dictionary → `/test/dictionaries/special-study`
- [x] ⚠ s2 00:05:51.074 [default] click `—` → special-study-dictionary/modal-special-study-lookup (0.50)
- [x]   s2 00:06:07.784 [modal-special-study-lookup] click `input-search` → special-study-dictionary/default (0.80)
- [x]   s2 00:06:10.841 [default] click `input-special-study` → main-menu-efs-test/default (`/test`) (0.95)

## submission-schedule-dictionary → `/test/dictionaries/submission-schedule`
- [x]   s2 00:06:15.691 [default] click `radio-report-include` → submission-schedule-dictionary/modal-submission-schedule-lookup (0.65)
- [x]   s2 00:06:22.635 [modal-submission-schedule-lookup] click `input-search` → submission-schedule-dictionary/default (0.80)
- [x]   s2 00:06:32.110 [default] click `radio-report-active` → submission-schedule-dictionary/modal-date (0.95)
- [x]   s2 00:06:34.395 [modal-date] click `btn-next-year-date` → submission-schedule-dictionary/modal-date-time (0.80)
- [x] ⚠ s2 00:06:36.288 [modal-date-time] click-outside `—` → submission-schedule-dictionary/default (0.70)
- [x]   s2 00:06:37.923 [default] click `input-from-date-time` → submission-schedule-dictionary/modal-date (0.80)
- [x] ⚠ s2 00:06:40.939 [modal-date] click-outside `—` → submission-schedule-dictionary/modal-date-time (0.70)
- [x]   s2 00:06:48.286 [default] click `input-from-date-time` → submission-schedule-dictionary/modal-submission-schedule-lookup (0.80)
- [x] ⚠ s2 00:06:50.772 [modal-submission-schedule-lookup] click `—` → submission-schedule-dictionary/default (0.50)
- [x]   s2 00:06:54.925 [default] click `input-report-from-mnemonic` → main-menu-efs-test/default (`/test`) (0.65)

## abs-user-preferences-dictionary → `/test/dictionaries/user-preferences`
- [x]   s2 00:06:59.576 [default] click `sel-user` → abs-user-preferences-dictionary/drawer-chat (0.70)
- [x] ⚠ s2 00:07:00.640 [drawer-chat] click `—` → abs-user-preferences-dictionary/default (0.50)
- [x]   s2 00:07:15.966 [default] click `tab-submission-desktop` → abs-user-preferences-dictionary/drawer-1 (0.70)
- [x] ⚠ s2 00:07:16.851 [drawer-1] click `—` → abs-user-preferences-dictionary/drawer-chat (0.50)
- [x] ⚠ s2 00:07:18.214 [drawer-chat] click `—` → main-menu-efs-test/default (`/test`) (0.50)
- [x]   s2 00:07:25.859 [default] click `tab-submission-desktop` → abs-user-preferences-dictionary/drawer-chat (0.80)
- [x]   s2 00:07:32.236 [default] click `tab-coder-desktop` → abs-user-preferences-dictionary/drawer-chat (0.80)
- [x] ⚠ s2 00:07:36.584 [default] click `—` → abs-user-preferences-dictionary/drawer-hca (0.50)
- [x] ⚠ s2 00:07:39.042 [drawer-hca] click `—` → abs-user-preferences-dictionary/default (0.50)
- [x] ⚠ s2 00:07:48.909 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## abs-worklist-dictionary → `/test/dictionaries/worklist`
- [x] ⚠ s2 00:09:11.697 [default] click `—` → abs-worklist-dictionary/modal-abs-worklist-lookup (0.50)
- [x] ⚠ s2 00:09:25.350 [modal-abs-worklist-lookup] click `—` → abs-worklist-dictionary/default (0.50)
- [x] ⚠ s2 00:09:25.948 [default] click `—` → hcpcs-discr-hcpcs-discrepancy/default (`/test/dictionaries/worklist`) (0.50)

## hcpcs-discr-hcpcs-discrepancy → `/test/dictionaries/worklist`
- [x] ⚠ s2 00:09:49.834 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)

## abs-worklist-group-dictionary → `/test/dictionaries/worklist-group`
- [x] ⚠ s2 00:07:54.957 [default] click `—` → abs-worklist-group-dictionary/modal-worklist-group-lookup (0.50)
- [x] ⚠ s2 00:08:17.413 [modal-worklist-group-lookup] click `—` → abs-worklist-group-dictionary/default (0.50)
- [x]   s2 00:09:03.757 [default] click `input-from-mnemonic` → abs-worklist-group-dictionary/modal-worklist-group-lookup (0.65)
- [x] ⚠ s2 00:09:07.577 [default] click `—` → main-menu-efs-test/default (`/test`) (0.50)
