# Video QA: Submission Management Desktop (`/test/submission-management-desktop`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/submission-management-desktop (7 screenshots, 32 states; bookmark-named states `drawer-hca*`, `drawer-chat*`, `drawer-gcn-transition-ma`, `modal-hca*`, `modal-gcn-transition-ma`, `modal-scooter-dashboard`, `modal-1`, `toast-1` = recording noise / transitions, N/A)
- Clone: http://localhost:3000/test/submission-management-desktop (`?view=list&list=recently-accessed`, `?view=criteria`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 20 Match · ❌ 4 Mismatch · ⚠️ 6 Partial · 🚫 2 Missing in clone · ➕ 0 Extra · ⏭️ 4 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Submission Management Desktop (EF2 TEST - TEST)", bold name | present | present | ✅ |
| 2 | UI | Green banner caption ("Saturday Aug 1, 2026" / "Recently Accessed" / "Patient List Criteria") centred, bold, ≈18 px | centred, bold | left-aligned (x=4), 21 px, weight 400 | ❌ |
| 3 | UI | Home list (`modal-list`): List / Last Accessed/Saved / Status, groups General / Daily / My Saved Worklists with −/+ toggles, "N Accounts" | present | present, same groups and rows | ✅ |
| 4 | UI | Home list group header rows on blue | blue rows | grey (#cfd3d8) rows | ⚠️ |
| 5 | UI | Home list width / position | x≈210–1610 (centred in main) | x≈69–1661 (left-aligned, wider) | ⚠️ |
| 6 | UI | Right rail items | Home, Workload, Worklist, Single Mode, Summary, Submission File, Check Error List, Halt Submissions, Purge Submissions, Check Abstract, **Edit Abstract**, ABS Inquiries, Batch Unfinalize, Batch Finalize, Reg Info, Echart, EMR, **Patient Accounting**, Reports, Preferences | "Edit Abstract" and "Patient Accounting" absent | 🚫 |
| 7 | UI | Rail enabled/dim state | Workload, Summary…Purge Submissions, Reports, Preferences shown enabled; Check Abstract…Patient Accounting dim (home view) | Workload, Summary…Purge, Reports, Preferences all disabled/dim | ❌ |
| 8 | UI | Rail selected item (Home / Worklist) light row | present | present (`aria-current`) | ✅ |
| 9 | UI | Recently Accessed list: All Accounts / Viewed/Worked / Selected toggles, "x of N Selected/Viewed/Worked" line, grid Name/Account/Reg DT/Dis DT/Loc/Patient Class/ABS Status | present, centred, checkbox column + row icons | present but left-aligned and without the checkbox column | ⚠️ |
| 10 | UI | List footer: List / Criteria / Compile / Refresh / Print List + Add / Remove / Save Selected to New List / Save All to New List | all present | first five only | 🚫 |
| 11 | UI | Patient List Criteria form: Facility checklist, From/Thru Reg Date, From/Thru Discharge Date, Attending Provider, Patient Class, Registration Type, Registration Status, Registration Service, ABS Financial Class, Abstract Status (None/In Process/Hold/Final), From/Thru Total Charges, All/Selected Locations, Exclude Location, Assigned User, Worklist Status | present | all present in two columns | ✅ |
| 12 | UI | Facility checklist checked | all facilities checked | unchecked | ⚠️ |
| 13 | UI | MIS Provider Lookup (Attending Provider) | "MIS Provider Lookup": Name/Active/Mnemonic/Type/Service/On Staff, info icons, detail panels (Address, NPI Number, Specialty…), Identifier/Mnemonic/Name/Phone/License, Active/Inactive/Both/Selected Items, Prior/Next/Filter/Remove Filter, Cancel/OK | "Person Lookup" with Name/Mnemonic only | ❌ |
| 14 | UI | Registration Type Lookup | present | "Registration Type Lookup" Mnemonic/Active/Name | ✅ |
| 15 | UI | Location Lookup | present | "Location Lookup" Mnemonic/Active/Name | ✅ |
| 16 | UI | Worklist Status dropdown: Unassigned/Assigned/Hold/Complete/Deleted/Pending | present | menu with the same 6 items | ✅ |
| 17 | UI | Account Lookup (Single Mode) | `drawer-1` Account Lookup with Prior/Next/Filter | "Account Lookup" Name/Birthdate/Account Num/Date/Med Rec Num/ABS Status/Reg Type | ✅ |
| 18 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 19 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 20 | Typography | Rail items 16 px | ≈15–16 | 16/20 | ✅ |
| 21 | Typography | Home list / grid rows | ≈16 px (18 px pitch) | 15 px / 18 lh | ⚠️ |
| 22 | Typography | Banner caption | ≈18 px bold | 21 px 400 | ❌ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll | ✅ |
| 26 | Responsive | 768 | — | no h-scroll; rail → "Submission desktop functions" menu | ✅ |
| 27 | Responsive | 390 | — | no h-scroll | ✅ |
| 28 | Function | Home list row links → list / criteria views; Worklist → Recently Accessed | observed | links route to `?view=list&list=…` / `?view=criteria` | ✅ |
| 29 | Function | Selected Locations → Location Lookup | lookup appeared | radio switches to a Location list; lookup opens from its "Add Location" row | ⚠️ |
| 30 | Function | Compile with empty dates → Error "2 fields need to be filled in / From Reg Date / From Discharge Date on Criteria" | observed | client-side check present in `SubmissionDesktop.tsx`; not exercised because the saved criteria already has From Reg Date 08/18/26 (Compile would write) | ⏭️ |
| 31 | A11y | Lookup add buttons named ("Add Attending Provider", "Add Location"…); remove buttons "Remove X from Y" | — | correct | ✅ |
| 32 | Function | Selection File view, Visit view (patient tabs), Halt Background / New File / Recompile | observed | not exercised in this pass | ⏭️ |
| 33 | Data | Compile / Save to list | — | not exercised (shared data) | ⏭️ |
| 34 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Attending Provider opens a generic "Person Lookup" (Name/Mnemonic) instead of the recorded "MIS Provider Lookup" (Active/Type/Service/On Staff columns, detail panels, Phone/License, Filter): `frontend/components/SubmissionDesktop/CriteriaForm.tsx` → use/extend `frontend/components/common/PersonLookup`.
2. Rail: "Edit Abstract" and "Patient Accounting" missing; Workload, Summary…Purge Submissions, Reports, Preferences rendered disabled/dim though the recording shows them enabled: `frontend/components/SubmissionDesktop/SubmissionDesktop.tsx` (rail items ~line 103).
3. Banner caption left-aligned 21 px regular; recording is centred bold ≈18 px: `SubmissionDesktop.module.css`.
4. List view footer lacks Add / Remove / Save Selected to New List / Save All to New List; account grid lacks the checkbox column and is not centred: `frontend/components/SubmissionDesktop/AccountList.tsx`.
5. Home list group rows not blue, list not centred, row text 15 px: `HomeLists.tsx` / module CSS.
6. Facility checklist on Patient List Criteria unchecked by default (recording: all checked).

## Not verified
- Compile error path (criteria already saved with a date; compiling would write shared data), Selection File and Visit views, Halt Background / New File / Recompile, console errors.
- Window not resized; widths measured in a same-origin iframe.
