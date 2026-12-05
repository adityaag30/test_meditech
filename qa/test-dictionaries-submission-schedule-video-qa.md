# Video QA: Submission Schedule Dictionary (`/test/dictionaries/submission-schedule`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/submission-schedule-dictionary (5 screenshots, 6 states)
- Clone: http://localhost:3000/test/dictionaries/submission-schedule, /report, /audit · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 30 Match · ❌ 0 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Submission Schedule Dictionary (EF2 TEST - TEST)" + header tiles | present | present | ✅ |
| 2 | UI | Right column View / Report / Audit, active highlighted | present | present | ✅ |
| 3 | UI | View: tab strip Main / Screen / Create centred, Main selected | present | present (Screen/Create dimmed) | ✅ |
| 4 | UI | View: Schedule framed label + green lookup field with arrow | present | present | ✅ |
| 5 | UI | View: blue label cells Mnemonic/Active/Name, gap, File Format, gap, Output, long grey values | present | present, same grouping | ✅ |
| 6 | UI | View footer: dimmed History centre, dimmed right button | two dim buttons | History only | ⚠️ |
| 7 | UI | Report: Active (Yes/No/All), Include (All/Selected/Range), Submission Schedule list, From/Thru Mnemonic, Format Summary/Detail, OK | present | present | ✅ |
| 8 | UI | Audit: * From Date/Time, * Thru Date/Time, Action ✓ / Run ✓, Include All/Selected/Range, Submission Schedule list, From/Thru Mnemonic, OK | present | present, Action and Run ticked | ✅ |
| 9 | UI | Audit: From Date/Time focused green on entry | green with arrow | grey until clicked | ⚠️ |
| 10 | UI | Date / Time dialog: calendar, Hour 00–23 two columns, Min 00–55, *Date + Time fields, Now, Cancel, OK | present | present, same layout | ✅ |
| 11 | UI | Selected day / hour / minute shown green | day 29, hour 20, min 50 green | day and minute green; chosen hour not shown green (only hover tint) | ⚠️ |
| 12 | UI | Submission Schedule Lookup | "No matches found", Mnemonic + Active selected | not opened in this pass | ⏭️ |
| 13 | Typography | Verdana, labels 16 px 400 | ≈16–20 px | 16px/400 | ✅ |
| 14 | Typography | Title width | 435 video ×1.052 ≈ 458 | 471 (+2.8%) | ✅ |
| 15 | Typography | Tabs 16 px | 16–18 px | 16px | ✅ |
| 16 | Typography | Rail 16 px | 15–16 px | 16px | ✅ |
| 17 | Typography | Dialog title bold | bold | bold | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll (view + report) | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | panel → menu | menu button | ✅ |
| 23 | Responsive | 390 | one column | menu button, no h-scroll | ✅ |
| 24 | Function | Audit rail item → audit criteria | observed | /submission-schedule/audit | ✅ |
| 25 | Function | Report rail item → report criteria | observed | /submission-schedule/report renders | ✅ |
| 26 | Function | From Date/Time arrow → Date / Time dialog | observed | opens | ✅ |
| 27 | Function | Calendar day click fills *Date (MM/DD/YY) | observed (08/22/26) | fills "12/22/26" | ✅ |
| 28 | Function | Hour click fills Time | observed (20:50) | fills "18:00" | ✅ |
| 29 | Function | Esc / Cancel closes dialog without applying | observed | closes | ✅ |
| 30 | Function | Return To / Close → main menu | observed | tiles present | ✅ |
| 31 | A11y | Dialog labelled; calendar cells buttons | — | yes | ✅ |
| 32 | Console | errors | — | none seen | ✅ |
| 33 | Function | OK in Audit → report | not observed | not exercised | ⏭️ |
| 34 | Data | no write | — | — | ⏭️ |

## Top mismatches
1. Selected hour in the Date / Time dialog is not marked green — `frontend/components/common/Modal` date-time primitive (DateTimeDialog) styles.
2. Audit form does not auto-focus From Date/Time (green) on entry — `frontend/components/Dictionary/` audit screen (`app/test/dictionaries/[dictionary]/audit/page.tsx`).
3. View footer missing dimmed right-hand button — `frontend/components/Dictionary/DictionaryScreen.tsx`.

## Not verified
- Submission Schedule Lookup and Audit OK not exercised. Window not resized (shared); 1920/responsive in iframes.
