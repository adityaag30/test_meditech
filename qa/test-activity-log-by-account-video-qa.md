# Video QA: Activity Log by Account (`/test/activity-log-by-account`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/activity-log-by-account (8 screenshots, 5 states — 3 `drawer-https-ehrefl2-exp-hca` = "Question" dialog, 2 `dropdown-med-rec-num`)
- Clone: http://localhost:3000/test/activity-log-by-account · 2026-12-06 · Viewport 1920×990 (same-origin iframe at 1920 px; window not resized, shared with other agents)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: Return To tile, title, More/Help/User(HB)/Close | present | present | ✅ |
| 2 | UI | Title text | "Activity Log by Account (HCA EF2 TESTN - Test) Facility: COCKNAMB" | "Activity Log by Account (MCH EF2 TESTN - Test) Facility: MCCHAMB" (fictional substitution per BUILD_PLAN §5) | ✅ |
| 3 | UI | Slate-blue page background, centred work area ≈54% wide, right green column ≈7% | present | same proportions | ✅ |
| 4 | UI | Dark-green top band, pale body, light-green bottom bar | present | present | ✅ |
| 5 | UI | Form panel centred with 3 rows Med Rec Num / Name / Account Num | x≈643, 499 px wide | x≈620, ≈505 px wide, same rows | ✅ |
| 6 | UI | Name field grey read-only | grey | grey #a5afb8, readOnly | ✅ |
| 7 | UI | Med Rec Num focused green on load | green focused field with arrow | not focused on load (focus on BODY), field transparent | ⚠️ |
| 8 | UI | Bottom bar: Cancel + OK (OK disabled-looking) + icon row | present | Cancel, disabled OK, icon row | ✅ |
| 9 | UI | Error dialog: dark title "Error", red X icon, "Not a valid account #", green footer, Close | present | identical structure | ✅ |
| 10 | UI | Question dialog: title + red close box, Birth Sex dropdown (green) / Birthdate, Cancel/OK footer | present | present, Birth Sex green | ✅ |
| 11 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 12 | Typography | Title 17 px, bold product + facility value | bold "Activity Log by Account", "COCKNAMB"; "Facility:" looks bold too | 17 px; 700 on product + facility value, "Facility:" 400 | ⚠️ |
| 13 | Typography | Return To 13 px bold | 13/700 | 13/700 | ✅ |
| 14 | Typography | Form labels 16 px | ≈16 px | 16 px / 20 lh #2e3540 | ✅ |
| 15 | Typography | Row pitch ≈22 px | 22 | 22 (495→517→539) | ✅ |
| 16 | Typography | Cancel/OK 16 px | 16 | 16 px; OK dim #8e9aa8 | ✅ |
| 17 | Typography | Inputs Verdana 16 px | — | Verdana 16 px | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll | ✅ |
| 19 | Responsive | 1280 | — | no h-scroll | ✅ |
| 20 | Responsive | 1024 | — | no h-scroll | ✅ |
| 21 | Responsive | 768 | — | no h-scroll | ✅ |
| 22 | Responsive | 390 | — | no h-scroll, nothing clipped | ✅ |
| 23 | Function | Name typed in Med Rec Num → "Question" dialog | opened | opened (typed "WALSH" + Enter) | ✅ |
| 24 | Function | Question dialog closes on Esc | — | closes | ✅ |
| 25 | Function | Invalid account (`9`) → Error "Not a valid account #"; Close dismisses | observed | dialog opens, Close focused; Enter closes and focus returns to Account Num | ✅ |
| 26 | Function | Valid MRN B000000820 fills Name | "A,Z" | "Arden,Zion" (fictional full name for the same record) | ✅ |
| 27 | Function | After MRN, focus moves to Account Num (green) | Account Num focused | focus stays on Med Rec Num | ⚠️ |
| 28 | A11y | Labels bound to inputs; dialogs `role=dialog` | — | `<label for>` on all 3; dialog role; focus moved into dialog | ✅ |
| 29 | A11y | Return To / User names | "Return To", "User" | "EReturn To", "HBUser" | ⚠️ |
| 30 | Function | Return To → main menu | page → main menu | link to `/test` (not clicked) | ⏭️ |
| 31 | Data | OK runs report | never enabled in video | not exercised | ⏭️ |
| 32 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Med Rec Num is not focused (green) on load: `frontend/components/ReportPrompt/PatientFields.tsx` / `ReportPromptScreen.tsx`.
2. After a valid Med Rec Num, focus should advance to Account Num (green): `PatientFields.tsx` `commitMrn`.
3. Title "Facility:" segment should be bold as well: `frontend/components/ReportPrompt/ReportPromptScreen.tsx` (title segments).
4. Accessible names "EReturn To" / "HBUser" include decorative text: `frontend/components/TitleBar`.

## Not verified
- Window not resized (shared); widths measured in a same-origin iframe.
- OK / report run, Return To click, console errors (see rows 30–32).
