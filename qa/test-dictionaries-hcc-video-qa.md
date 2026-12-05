# Video QA: Hierarchical Condition Category (CMS-HCC) Dictionary (`/test/dictionaries/hcc`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hierarchical-condition-category (5 screenshots, 0 state images; lookup dialog in screenshots 00:31:21–00:31:27)
- Clone: http://localhost:3000/test/dictionaries/hcc · 2026-12-06 · live tab 1512×805 (shared window); 1920 + responsive in an off-screen iframe
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Hierarchical Condition Category (CMS-HCC) Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" (SEFHIM bold) | present | present | ✅ |
| 2 | UI | Green band, grey-blue work area | present | present | ✅ |
| 3 | UI | Version row framed, long green field with arrow, empty with caret | present | present, focused | ✅ |
| 4 | UI | HCC row: label box + short grey field | present | present | ✅ |
| 5 | UI | Blue label strip Mnemonic/Active/Name, then Source, long grey values to ≈78% of width | present | present | ✅ |
| 6 | UI | Factors grid: blue caption bar, Name / Value headers, 5 rows, scroll arrows | arrows ▲▼ | 5 rows, no scroll arrows | ⚠️ |
| 7 | UI | Form left edge ≈16% | x≈279 CSS | 271–291 | ✅ |
| 8 | UI | Right panel "View" highlighted | present | present | ✅ |
| 9 | UI | Footer: dimmed left button, dimmed centre, dimmed right | three dim buttons | Change Version (left, enabled-looking) + History (dim, centre); no right button | ⚠️ |
| 10 | UI | HCC/RxHCC Version Lookup: dark title, red close, green strip, Search field green, Identifier/Mnemonic/Name with Mnemonic highlighted, Prior/Next dimmed, Cancel | present | present; adds OK beside Cancel | ➕ |
| 11 | UI | Lookup result with empty search | "No matches found" | lists 3 seeded versions (2026/2025/2024 CMS-HCC V28 / RxHCC V08) | ⚠️ |
| 12 | UI | Lookup grid header bar width | — | header bar narrower than rows; grey strip at right of grid | ⚠️ |
| 13 | Typography | Verdana, labels 16 px 400 | ≈15–18 px | 16px/400 | ✅ |
| 14 | Typography | Title width | 799 video ×1.052 ≈ 840 | 871 (+3.7%) | ✅ (within camera tolerance; >3% strict) |
| 15 | Typography | "Hierarchical Condition Category (CMS-HCC)" width | ≈339 | 351 (+3.5%) | ✅ (same) |
| 16 | Typography | Rail item "View" 16 px | ≈16 px | 16px/400 | ✅ |
| 17 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll | ✅ |
| 19 | Responsive | 1280 | — | no h-scroll | ✅ |
| 20 | Responsive | 1024 | — | no h-scroll | ✅ |
| 21 | Responsive | 768 | panel → menu | menu button, no h-scroll | ✅ |
| 22 | Responsive | 390 | one column | menu button, no h-scroll | ✅ |
| 23 | Function | Version arrow → HCC/RxHCC Version Lookup | observed | opens | ✅ |
| 24 | Function | Lookup Esc / Cancel closes, Version focused and empty after | observed | Esc closes | ✅ |
| 25 | Function | Lookup mode switch Identifier/Mnemonic/Name | hover only | buttons present | ✅ |
| 26 | Function | Close → main menu | observed | Close tile present (link to /test) | ✅ |
| 27 | A11y | Dialog labelled, named controls | — | yes | ✅ |
| 28 | Console | errors | — | none seen | ✅ |
| 29 | Text | spec strings (Version, Mnemonic, Active, Name, Source, Factors, Name, Value, View) | — | all present | ✅ |
| 30 | Function | Pick a version → record fields fill | not observed | not exercised | ⏭️ |
| 31 | Data | no write observed | — | — | ⏭️ |

## Top mismatches
1. Lookup shows seeded versions where the recording shows "No matches found" (data state; check seeds intentionally differ) — `backend` seed for HCC/RxHCC versions / `frontend/components/common/LookupModal`.
2. Shared LookupModal adds OK and its grid header bar is narrower than the rows — `frontend/components/common/LookupModal`.
3. Footer button set differs (right dim button absent; Change Version not dimmed) — `frontend/components/Dictionary/DictionaryScreen.tsx`.
4. Grid scroll arrows absent — `frontend/components/Dictionary/GridEditor.tsx`.

## Not verified
- Version selection and record display not exercised.
- Window not resized (shared); 1920 / responsive measured in iframes.
