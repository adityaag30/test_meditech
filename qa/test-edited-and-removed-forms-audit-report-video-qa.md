# Video QA: Edited and Removed Forms Audit Report (`/test/edited-and-removed-forms-audit-report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/edited-and-removed-forms-audit-report (2 screenshots, 0 states)
- Clone: http://localhost:3000/test/edited-and-removed-forms-audit-report · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 21 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, title, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Title text | "Edited and Removed Forms Audit Report (HCA EF2 TESTN - Test) Facility: COCKNAMB" | "… (MCH EF2 TESTN - Test) Facility: MCCHAMB" (fictionalised org) | ⚠️ deliberate rename |
| 3 | UI | Slate background, centred work area ≈53% wide, dark-green top band, green right column ≈7.5% | present | present | ✅ |
| 4 | UI | Patient panel: Med Rec Num / Name (grey read-only) / Account Num | present | present; Name field grey read-only | ✅ |
| 5 | UI | Criteria panel: *From/Thru Date, gap, *From/Thru User, gap, *From/Thru Form, gap, Activity Type; ≈7 px between panels | present | present, same grouping, ≈5 px gap | ✅ |
| 6 | UI | Panel width ≈490 px (≈26%) | ≈490 px | ≈405 px (field column narrower) | ⚠️ |
| 7 | UI | Focused Account Num field green with ▼ | green after patient chosen | white until focused (patient not pre-filled on load) | ⏭️ state depends on input |
| 8 | UI | Bottom bar: Cancel, OK (disabled-looking) + icon row | present | Cancel enabled, OK disabled, icons | ✅ |
| 9 | UI | Account number lookup modal: title, red ×, Search, "No matches found", Prior/Next dim, Cancel | present (00:05:31) | title, Search, Prior/Next, Cancel present; **no "No matches found" message**; extra OK | ⚠️ |
| 10 | UI | Lookup footer OK | not seen | present | ➕ |
| 11 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 12 | Typography | Title 17 px, report name + facility bold | §1a | 17 px 700/400/700 | ✅ |
| 13 | Typography | Panel labels 16 px dark | ≈16–19 px #2b3645 | 16 px 400 #2e3540 | ✅ |
| 14 | Typography | Cancel / OK 16 px; OK dim | 16 px, OK low contrast | Cancel #1f3c42, OK #8e9aa8 disabled | ✅ |
| 15 | Text | "Med Rec Num", "Name", "Account Num", "*From Date", "*Thru Date", "*From User", "*Thru User", "*From Form", "*Thru Form", "Activity Type", "Cancel", "OK", "Account number lookup" | as spec | present | ✅ |
| 16 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 17 | Responsive | 1280 | — | ok | ✅ |
| 18 | Responsive | 1024 | — | ok | ✅ |
| 19 | Responsive | 768 | — | ok | ✅ |
| 20 | Responsive | 390 | — | ok, More/Help hidden | ✅ |
| 21 | Function | Account Num ▼ opens "Account number lookup" | opens | opens | ✅ |
| 22 | Function | Lookup Cancel closes | closes | closes | ✅ |
| 23 | Function | Med Rec Num lookup | (patient B000000813 / A,Z chosen before frame) | "Look up patient" opens Account Lookup with seeded patients; Esc closes | ✅ |
| 24 | Function | Cancel → main menu | page → main-menu-efs-test | navigates to /test | ✅ |
| 25 | A11y | Lookup buttons named; Name field read-only | — | as stated | ✅ |
| 26 | Console | no errors | — | none | ✅ |
| 27 | Data | Running the report (OK) | not observed (OK disabled) | not exercised | ⏭️ |

## Top mismatches
1. Account number lookup shows no "No matches found" message when empty and adds an OK button — `frontend/components/common/LookupModal` (empty-state message) used by this route's page `frontend/app/test/edited-and-removed-forms-audit-report/page.tsx`.
2. Form panels ≈405 px wide vs ≈490 px in the recording — RoutineFields panel width on this page.
3. Title org/facility renamed (HCA/COCKNAMB → MCH/MCCHAMB) — deliberate, listed for awareness.

## Not verified
- Report run (OK); patient-selection-then-Account-focus sequence; pixel-exact geometry; `resize_window` not used (shared window, iframe used).
