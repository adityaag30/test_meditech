# Video QA: Record Locator Desktop (`/test/record-locator-desktop`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/record-locator-desktop (6 screenshots, 20 states; `drawer-hca*`, `drawer-gcn-transition-ma*`, `modal-hca*`, `modal-*-transition-ma`, `modal-scooter-dashboard`, `drawer-t` = recording noise, N/A)
- Clone: http://localhost:3000/test/record-locator-desktop · 2026-12-06 · Viewport 1920×990 (same-origin iframe; real clicks/typing)
- Result: ✅ 20 Match · ❌ 0 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 5 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Page title | "Record Locator Desktop" | "Record Locator Desktop - MEDITECH" tab title, bold header | ✅ |
| 2 | UI | Layout | slate canvas, centred work area, green right action column, bottom button bar | same | ✅ |
| 3 | UI | Select From radios | Requests, Signed Out Records, Appointments, Discharges | identical; Signed Out Records default | ✅ |
| 4 | UI | Worklist (Signed Out) panels | Location and User list panels, boxed with scrollbars | Location / User panels present, no boxed frame or scrollbar | ⚠️ |
| 5 | UI | Requests mode | 2×2 Location / User / Reason / Priority | same 2×2 grid | ✅ |
| 6 | UI | Date range fields | wide (~355 px) fields | 12/27/25 – 12/06/26, fields ~70 px wide | ⚠️ |
| 7 | UI | Footer buttons | List, Print List (disabled), Criteria, Compile | identical | ✅ |
| 8 | UI | Right action column | Batch, Single, Worklist, Sign Out, Return, Request, Cancel Req, Check In, Undo Chk In, Perm Locs, Outguide, History, Record Inquiry, Reports, EMR | identical, disabled items greyed | ✅ |
| 9 | UI | Batch: Sign Out Record Portions To box | Location / or User, * Date Out, Comment, Action for Portions Currently Signed Out | identical; Date Out defaults 12/06/26 | ✅ |
| 10 | UI | Batch: records grid | * Record, Birthdate, Birth Sex, * Portion, Request (34/17/6/22/21 %) with scrollbar | same columns and proportions; no scrollbar | ⚠️ |
| 11 | UI | Batch: action column state | Single / Worklist greyed while in Batch | Single / Worklist stay enabled | ⚠️ |
| 12 | UI | Batch footer | Cancel, Save | Cancel, Save | ✅ |
| 13 | UI | Patient Lookup layout | name / birth / ID field groups, Best Match bar, results grid, right ID panel, Clear Search / Prior / Next / Cancel / OK | same structure and labels | ✅ |
| 14 | UI | Patient Lookup results grid | Name column wide, names fully visible ("A,Z…"), single-line rows | Name column narrow, names truncated ("Abbing…"), addresses wrap to tall rows | ⚠️ |
| 15 | Typography | Family | Verdana | Verdana | ✅ |
| 16 | Typography | Title | 17 px bold | 17 px 700 / 22 px | ✅ |
| 17 | Typography | Labels / legends | 16 px regular | "Select From" legend 16 px 400 | ✅ |
| 18 | Typography | Buttons | ~16 px | Compile 16 px rgb(31,60,66) | ✅ |
| 19 | Typography | Action links | ~16 px | Batch 16 px | ✅ |
| 20 | Function | Switch Select From radio | panels change per selection | Requests shows 2×2, Signed Out shows Location/User | ✅ |
| 21 | Function | Batch link | opens batch sign-out screen | opens batch screen | ✅ |
| 22 | Function | Click Record cell | opens Patient Lookup | opens Patient Lookup | ✅ |
| 23 | Function | Lookup search | type name + Enter lists best matches with totals | "a" + Enter → Best/Probable/Possible counts, Total 6731 (video 936: different data volume) | ✅ |
| 24 | Function | Esc closes lookup | closes | closes | ✅ |
| 25 | Function | Save / Cancel in batch | Error / "Changes will not be saved." confirmation | dialogs present in code (BatchView.tsx); not clicked to avoid writes | ⏭️ |
| 26 | Function | Location / Reason / Registration Type lookups (`modal-location-lookup`, `modal-chart-request-reason-lookup`, `modal-registration-type-lookup`) | lookup modals | not exercised (time budget) | ⏭️ |
| 27 | Function | Reports menu | Pending Requests, Permanent Location, Record Locator Productivity, Returned Records, Signed Out Records | not opened (time budget) | ⏭️ |
| 28 | Function | Compile / Print List | compile worklist | not exercised | ⏭️ |
| 29 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | n/a (recorded at 1920) | no horizontal overflow at any width (scrollWidth = innerWidth) | ✅ |
| 30 | Responsive | 1920 window resize | — | Chrome window shared, not resized; widths checked inside a same-origin iframe | ⏭️ |
| 31 | Console | Errors | — | none | ✅ |

## Top mismatches
1. Patient Lookup results grid: the Name column is too narrow and truncates names, and address cells wrap into tall rows (#14).
2. Date range fields are about 70 px wide against about 355 px in the video (#6). The Worklist list panels have no boxed frame or scrollbar (#4).
3. In Batch mode, Single and Worklist stay enabled, but the video shows them greyed (#11). The batch grid has no scrollbar (#10).

## Not verified
- Save/Cancel dialogs, Compile and Print List were not clicked, to avoid writes to shared data.
- The Location, Reason and Registration Type lookups and the Reports menu were not opened (time budget).
- The real window was not resized. Responsive widths were measured inside an iframe.
