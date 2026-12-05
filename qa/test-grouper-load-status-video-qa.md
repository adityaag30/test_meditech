# Video QA: Grouper Load Status (`/test/grouper-load-status`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/grouper-load-status (3 screenshots, 1 state: modal-grounerloads = Grouper Version Lookup)
- Clone: http://localhost:3000/test/grouper-load-status · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 23 Match · ❌ 1 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Grouper Load Status (EF2 TEST - TEST) HIM Dept: SEFHIM", More/Help/User/Close | present | present | ✅ |
| 2 | UI | No green band; content starts directly under title bar | present | present | ✅ |
| 3 | UI | "* Upload Version" row inside a framed panel, label ≈19 px, wide input | framed panel | plain label + input, no frame | ⚠️ |
| 4 | UI | Upload Version focused (green) and empty on entry | green focused | grey until clicked | ⚠️ |
| 5 | UI | Grouper Loads grid ≈86% wide: caption + Start Date/Time, End Date/Time, Elapsed Time, User, Status; 3 rows; scroll arrows | present | present, 31→1769 at 1920; no scroll arrows | ✅ |
| 6 | UI | Dictionary grid ≈74% wide: Grouper Dictionary Name, Status, Last Code Loaded, Num Codes Loaded, Num Codes in File (two-line); ≈14 striped rows | present | present, 153→1647 at 1920 (78%) | ✅ |
| 7 | UI | Right green sidebar with no items | present | present | ✅ |
| 8 | UI | Bottom bar Refresh (left) / Close (right) | present | present | ✅ |
| 9 | UI | After version chosen: sort arrow on Start Date/Time | ▲ | ▲ | ✅ |
| 10 | UI | After version chosen: first Grouper Loads row green, then first dictionary row green | green rows | no row highlight | ❌ |
| 11 | UI | Grouper Version Lookup: title, red close, Search, Mnemonic/Name/Effective Date/Code Set; rows 43, 43.1, 42, 42.1, 41, 41.1, 40, 40.1, 39, 39.1 all ICD10; first row green; Identifier/Mnemonic/Name; Prior/Next/Cancel | present | identical rows and dates | ✅ |
| 12 | UI | Lookup footer | Prior, Next, Cancel | adds OK | ➕ |
| 13 | Typography | Verdana; grid headers 16 px | ≈15–21 px | 16px/400 | ✅ |
| 14 | Typography | "Grouper Loads" caption bold | bold | 16px/700 | ✅ |
| 15 | Typography | "Upload Version" label | ≈19 px | 16px | ⚠️ |
| 16 | Typography | Title width | 529 video ×1.087 ≈ 575 | 548 (−4.7%) | ⚠️ |
| 17 | Typography | Refresh / Close 16 px | ≈16–19 px | 16px | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | — | no h-scroll (sidebar has no items, so no menu button needed) | ✅ |
| 23 | Responsive | 390 | — | no h-scroll; grids scroll in their own container | ✅ |
| 24 | Function | Upload Version click → Grouper Version Lookup | observed | opens | ✅ |
| 25 | Function | Pick 42 → "Version 42" in field, lookup closes | observed | yes | ✅ |
| 26 | Function | Close (bottom) → main menu | observed | button present | ✅ |
| 27 | A11y | Lookup dialog labelled; grid headers are th | — | yes | ✅ |
| 28 | Console | errors | — | none seen | ✅ |
| 29 | Function | Refresh | not observed | not exercised | ⏭️ |
| 30 | Data | read-only screen | — | — | ⏭️ |

## Top mismatches
1. No green current-row highlight in either grid after a version is chosen — `frontend/components/GrouperRoutines/StatusGrid.tsx` / `GrouperLoadStatusScreen.tsx`.
2. Upload Version row lacks the framed panel and initial green focus — `frontend/components/GrouperRoutines/GrouperLoadStatusScreen.tsx`, `GrouperLoadStatus.module.css`.
3. Title ~5% narrower than recording at s4 framing (shared title bar) — `frontend/components/TitleBar`.
4. Shared LookupModal adds an OK button — `frontend/components/common/LookupModal`.

## Not verified
- Refresh not exercised. Window not resized (shared); 1920/responsive in iframes.
