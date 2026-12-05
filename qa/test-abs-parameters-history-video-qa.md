# Video QA: Dictionary History — Transaction / Current (`/test/abs-parameters/history`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/transaction-current (5 screenshots, 0 states)
- Clone: http://localhost:3000/test/abs-parameters/history (also `?from=encoder&mode=edit`) · 2026-12-05 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window, scaled for screenshots)
- Result: ✅ 25 Match · ❌ 3 Mismatch · ⚠️ 4 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: Return To tile, dictionary title, More/Help/User/Close | present (s3_00-06-04) | present, "ABS Parameters (EF2 TEST - TEST)" | ✅ |
| 2 | UI | Green record band with "Last Edit:" stamp at right | "Last Edit: 06/03/26 08:38" on green | "Last Edit: 12/05/26 20:17" #0c3e1c on #3c8048, right-aligned | ✅ |
| 3 | UI | Left padding of content | title/toggle/record list start ≈ x 42 (≈20 px inset from content edge) | "Dictionary History" h2 and toggle at x 0 (flush); record list at x 19 | ❌ |
| 4 | UI | Transaction / Current toggle, two bordered buttons, active lighter | active lighter | Transaction #e3e8ed (active) vs Current #b4c0ce | ✅ |
| 5 | UI | Record list box ≈19% wide, blue "Record" header, 5 visible rows, scrollbar, selected row green | header #56698f, selected #62826b, child rows indented | header #7096c8, selected #70c165, 5 rows visible; child rows (Encoder → OvEncoder …) not indented | ⚠️ |
| 6 | UI | Current view: version grid Date/Time · User · Device above Record list | present (s3_00-05-42), 5 rows, selected row green | not rendered on this route (no Date/Time / Device grid in Current view) | 🚫 |
| 7 | UI | Current view: History grid drops User / Client columns | dropped | User / Client columns still shown (empty cells) | ❌ |
| 8 | UI | History section label + full-width grid with blue header, horizontal scroll | present | present; grid scrolls in its own container | ✅ |
| 9 | UI | History grid rows | 4 rows, no trailing blank rows | 3 data rows + 3 empty filler rows | ⚠️ |
| 10 | UI | Instances variant (record with instances) | Instances grid + short History (s3_00-11-56) | selecting AgeRanges shows instance grid ("Lower Age Limit" column) + History | ✅ |
| 11 | UI | Right action panel, highlighted mode item | "Edit" highlighted (edit entry), "View" at 00:11:56 | View highlighted by default; `?mode=edit` highlights Edit (#d6dce2) | ✅ |
| 12 | UI | Vertical position of panel items | highlighted item ≈ y 630 (panel middle) | ≈ y 492–532 | ⚠️ |
| 13 | UI | Footer bar: disabled centre button + Back right | present | "View Instance" disabled (#8e9aa8) centre, Back right | ✅ |
| 14 | Typography | Font family Verdana loaded on all roles | Verdana (BUILD_PLAN §1a) | Verdana, `document.fonts.check` true | ✅ |
| 15 | Typography | Title bar title | 17 px / 700 / #d4d2d3 | 17 px / 700 / #d4d2d3 | ✅ |
| 16 | Typography | Title tile labels (Return To/More/Help/User/Close) | 13 px 700 #a7a5a6 | 13 px 700 #a7a5a6 | ✅ |
| 17 | Typography | Section titles "Dictionary History" / "History" | ≈17–20 px bold #182130 | 17 px 700 #1c2736 | ✅ |
| 18 | Typography | Toggle buttons | 16 px #3a424d | 16 px 400 #2d394f | ✅ |
| 19 | Typography | Grid header / cells | 16 px, header #1e3457 | th 16 px #1d3157; td 16 px #1f2a38 | ✅ |
| 20 | Typography | Last-edit stamp | ≈18 px (OCR) / context role 16 px | 14 px | ⚠️ |
| 21 | Typography | Panel items / footer buttons | 16 px, panel #22331d, disabled #9bb48e | 16 px, disabled #9bb48e, Back #1f3c42 | ✅ |
| 22 | Text | "Dictionary History", "Transaction", "Current", "Record", "History", "When", "Action", "User", "Client", "Back" | as spec | all present exactly | ✅ |
| 23 | Text | History field columns | "Default Most Responsible Provider Type", "Default Admit Provider Type", "Suppress PRE Status Accounts from Name Lookup", "Default Sort Order for Rank List", "Standard LoS", "Utilize Submission File Correction Que…" | "Attending Provider Display Duration", "Auto Calculate Main Provider", "Suppress PRE Status Accounts", "Default Sort Order for Rank List", "Standard LOS", "Age Range for Reports", "Utilize Submission Correction Queue" | ❌ |
| 24 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 25 | Responsive | 1280 | — | no h-scroll, nothing clipped | ✅ |
| 26 | Responsive | 1024 | — | no h-scroll, nothing clipped | ✅ |
| 27 | Responsive | 768 | panel → ☰ menu | no h-scroll; "ABS Parameters modes" menu button appears | ✅ |
| 28 | Responsive | 390 | title wraps, More/Help hidden | no h-scroll; title wraps; More/Help hidden; History grid scrolls in container | ✅ |
| 29 | Function | Transaction / Current toggle switches view | switches | switches (aria-pressed), but Current view lacks version grid (row 6) | ✅ |
| 30 | Function | Record list row selects the record's history | selected row green | clicking AgeRanges re-renders grid for that record | ✅ |
| 31 | Function | Back leaves the history screen | returns to parameters screen | navigates to /test/abs-parameters (default) — Back target follows `from` | ✅ |
| 32 | Console | No errors during checks | — | none | ✅ |
| 33 | A11y | Record list rows are `role=option` with aria-selected; toggles are buttons | — | as stated | ✅ |
| 34 | Data | Writes | none on this read-only screen | — | ⏭️ read-only screen |
| 35 | UI | Version-grid row selection (Current view) | row 1 selected green | grid absent | ⏭️ blocked by row 6 |

## Top mismatches
1. Current view has no Date/Time · User · Device version grid (s3_00-05-42) — `frontend/components/Parameters` (ParametersHistoryScreen); the dictionary route already has one in `frontend/components/Dictionary/HistorySection.tsx` to reuse.
2. Current view keeps User / Client columns in the History grid; video drops them — same component.
3. Content flush to the left edge (title + toggle at x 0) vs ≈20 px inset in the video — ParametersHistoryScreen styles.
4. History field column set differs from the recording ("Default Most Responsible Provider Type", "Default Admit Provider Type", …) — seed / column definitions for ABS Parameters history.
5. Child records in the Record list are not indented; panel items sit higher than in the video; Last Edit stamp is 14 px.

## Not verified
- Pixel-exact positions (camera footage, BUILD_PLAN §1 says pixel-for-pixel is not achievable).
- Chrome window is 1512 px wide and shared with other agents, so `resize_window` was not used; 1920 and responsive widths were checked in a same-origin iframe at the exact width.
- Focus trapping not applicable (no modals on this screen).
