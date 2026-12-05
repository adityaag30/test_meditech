# Flow trigger decisions — MEDITECH Expanse

- **Last verified:** 2026-12-06 · scope `/Users/aditya3005/Projects/work/video-scoper/output/meditech/flows.json` (929 flows)
- Results of clicking them through: [`qa/video-flows.md`](../../qa/video-flows.md).

## Rules applied to whole categories

| Category | Flows | Trigger chosen | Evidence | Confidence |
|---|---|---|---|---|
| `browser` | 134 | none (recording tab / window switch) | `reason` = click in the browser chrome | high |
| same-route state named after a bookmark / other app (`drawer-hca`, `drawer-chat`, `drawer-microsoft-loop`, `drawer-scooter-dashboard`, `drawer-gcn-*`, `modal-the-controller-for`, …) | 203 | none | state labels match the recording machine's bookmark bar (BUILD_PLAN §1) | high |
| `/test` → routine | 53 | the Main Menu row of the target (cascade) | menu tree in `frontend/lib/mainMenu.ts`; element ids such as `menu-color-scheme` → Mass Edit, `nav-home` → HCC/RxHCC Version are wrong matches (point 2 nearest row is a different column) | medium |
| routine → `/test` | 59 | title-bar Close / Return To, or the routine's Cancel | element ids like `radio-active-yes`, `input-from-mnemonic`, `tab-activity`, `card-*` cannot navigate (point 3); the next frame is the Main Menu | medium |
| `click-outside` / `dismiss` | 106 | backdrop click / Esc on the open overlay | shared `Modal` primitive | high |

## Individual decisions (cross-route, not via the Main Menu)

| Flow | Seen at | Trigger chosen | Evidence | Confidence |
|---|---|---|---|---|
| abstracting-coder-desktop-ef2 → compile-selected-accounts-ef2 | s1 00:18:56.790 | Coder Desktop Reports → Abstracting Reports → Selection File | frames s1 18:55 / 20:13 (menu over the workspace); spec nav-reports | 0.8 |
| compile-selected-accounts-ef2 → abstracting-coder-desktop-ef2 | s1 00:23:46.205 | Compile Selected Accounts Close → Coder Desktop Reports | frame s1 23:16 (Reports menu, Selection File highlighted) | 0.8 |
| main-menu-efs-test → abs-dictionary-mass-edit-routine | s4 00:19:09.728 | Main Menu Administrative → Abstracting/Case Mix → System Management → Dictionary Mass Edit | frame s4 19:08 (cursor on Dictionary Mass Edit); element id menu-color-scheme is wrong | 0.9 |
| main-menu-efs-test → abstracting-system-status | s4 00:16:48.639 | Main Menu … System Management → System Status (flow typed browser) | frame s4 16:47 (cursor on System Status) | 0.9 |
| abstracting-statistical-desktop → abs-coder-capacity | s5 00:03:35.386 | Statistical Desktop panel → Coder Capacity | spec nav-coder-capacity | 0.7 |
| abstracting-statistical-desktop → other-productivity-statistics | s5 00:04:19.503 | Statistical Desktop Productivity view → Coder Capacity | frames s5 04:15 / 04:19 (view switch not shown; spec Unknowns) | 0.5 |
| other-productivity-statistics → abs-coder-capacity | s5 00:04:34.081 | capacity panel Coder Capacity (btn-key-6 is a keypad key: wrong match) | next frame is the capacity editor | 0.5 |
| other-productivity-statistics → recalculate-capacity | s5 00:04:53.549 | capacity panel Recalculate Capacity (btn-key-7 wrong match) | next frame Recalculate Capacity | 0.5 |
| grouper-dictionary → icd-procedure-dictionary | s2 00:26:49.618 | Close → Main Menu → ICD Procedure (card-drg-related-data-grid cannot navigate) | menu frame not captured between | 0.4 |
| icd-procedure-lookup-42-1 → major-diagnostic-category-dictionary | s2 00:28:41.208 | Close → Main Menu → MDC | menu frame not captured | 0.4 |
| chart-document-error-report → edited-and-removed-forms-audit-report | s9 00:03:18.091 | Close → Main Menu → Edited and Removed Forms | menu frame not captured | 0.4 |
| folder-user-report → current-scan-status | s9 00:09:25.217 | Cancel → Main Menu → Current Scan Status | btn-cancel returns to Main Menu | 0.5 |
| record-locator-desktop → record-locator-productivity-report | s7 00:03:43.577 | Record Locator Reports → Record Locator Productivity | auto: Reports menu item, frame s7 03:4x | 0.6 |
| record-locator-desktop → signed-out-records-report | s7 00:04:26.864 | Record Locator Reports → Signed Out Records | auto: Reports menu item | 0.6 |
| signed-out-records-report → test-s0000374821808500-preview | s7 00:05:00.413 | report OK → Print Destination OK → preview | report prompt pattern | 0.7 |
| test-s0000374821808500-preview → signed-out-records-report | s7 00:05:05.030 | preview Close (b-1385-866) | preview sheet close | 0.6 |
| activity-log-by-account → patient-lookup | s9 00:06:50.312 | Patient Lookup opened on Activity Log by Account (page id patient-lookup maps to the Record Locator route only by id) | spec of activity-log-by-account | 0.6 |
| patient-lookup → activity-log-by-account | s9 00:06:59.179 | Patient Lookup row B000000815 + OK | element card-result-b000000815 | 0.7 |
| yes-o-no-o-all → mis-facility-lookup | s3 00:25:58.111 | Facility grid lookup on report criteria → MIS Facility Lookup | report criteria spec | 0.5 |
| mis-facility-lookup → yes-o-no-o-all | s3 00:26:12.893 | MIS Facility Lookup OK | shared LookupModal | 0.5 |
| view → yes-o-no-o-all | s3 00:26:41.730 | preview Close (b-1219-874) | preview sheet close | 0.6 |
| surghxmap-active-problem-surgical-events → mis-field-map-type-lookup | s3 00:21:04.817 | Field Map Type lookup on Field Map | mis-field-map-type-lookup overlay | 0.6 |
| saturday-aug-1-2026 → hcpcs-cpt | s1 00:03:18.091 | Coder Desktop Single Mode → Account Lookup → OK | spec nav-single-mode | 0.6 |
