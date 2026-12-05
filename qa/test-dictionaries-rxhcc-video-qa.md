# Video QA: Drug Hierarchical Condition Category Dictionary (`/test/dictionaries/rxhcc`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/drug-hierarchical-condition-category-dictionary (2 screenshots, 1 state: `modal-hcc-rxhcc-version-lookup`)
- Clone: http://localhost:3000/test/dictionaries/rxhcc (View) and /test/dictionaries/rxhcc/report · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Result: ✅ 19 Match · ❌ 1 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | View layout | Version row (green focused field with arrow), category row with short grey field, Mnemonic / Active / Name, Source, Factors grid (Name / Value, 5 rows, scrollbar); form starts ≈270 px into the app, values to x≈1500 | same structure; form x≈268, values to x≈1533; Factors grid without scrollbar | ✅ |
| 2 | UI | Footer (View) | faint (disabled) left button "Change Version", faint History | "Change Version" rendered **enabled**, History disabled | ⚠️ |
| 3 | UI | Right column | View highlighted, Report | same | ✅ |
| 4 | Typography | Family | Verdana | Verdana | ✅ |
| 5 | Typography | Title | bold name + "(EF2 TEST - TEST)" + "HIM Dept:" + bold "SEFHIM" | 17 px 700 / 400 segments | ✅ |
| 6 | Typography | Labels | ≈16 px dark blue on blue | 16 px rgb(29,49,87) | ✅ |
| 7 | Typography | Version / category labels | ≈16–18 px #404855 | 16 px rgb(31,42,56) | ✅ |
| 8 | Text | Labels | Version, Drug Hierarchical Condition Category, Mnemonic, Active, Name, Source, Factors, Name, Value | identical | ✅ |
| 9 | Function | Version arrow → HCC/RxHCC Version Lookup | dark title, red X, green Search, "No matches found", Identifier / **Mnemonic** / Name, faint Prior / Next, Cancel | opens with same chrome and options (Mnemonic highlighted); lists 3 seeded versions (2026 / 2025 / 2024 CMS-HCC V28 / RxHCC V08) instead of "No matches found" | ⚠️ |
| 10 | UI | Lookup grid | — | header bar narrower than the rows ("Name" header ends mid-column) and an empty grey block fills the right side of the grid | ❌ |
| 11 | UI | Lookup footer | Prior / Next, Cancel | Prior / Next, Cancel, OK | ✅ (OK is part of the shared lookup when rows exist) |
| 12 | Function | Lookup closes on Esc | closes | closes | ✅ |
| 13 | Function | Report → report form | "* Version" (green, focused, arrow), Include All / Selected / Range + Active Yes / No / All, list box "Drug Hierarchical Condition Category" (one-line title, scrollbar), From / Thru Mnemonic, Format Summary / Detail, OK at right | same controls and defaults (All, Yes, Summary), OK at right | ✅ |
| 14 | UI | Report "* Version" field | bright green with dropdown arrow (focused) | grey, no arrow, not focused | ⚠️ |
| 15 | UI | Report list-box title | single line "Drug Hierarchical Condition Category" | wraps to two lines ("…Condition / Category") because the box is narrower | ⚠️ |
| 16 | UI | Report column position | centred column x≈654–1065 | x≈635–1070 | ✅ |
| 17 | UI | Report list box scrollbar | yes | no | ⚠️ |
| 18 | Function | Close → Main Menu | Close tile | Return To / Close → /test (flows QA) | ✅ |
| 19 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | View and Report: no horizontal scroll at any width | ✅ |
| 20 | A11y | Labels / dialog title | — | `<label>` on fields, dialog titled | ✅ |
| 21 | Console | Errors | — | none | ✅ |
| 22 | Typography | Footer buttons | ≈15 px #455165 | 16 px rgb(31,60,66) | ✅ |
| 23 | Text | Report labels | * Version, Include, Active, From Mnemonic, Thru Mnemonic, Format, Summary, Detail | identical | ✅ |
| 24 | Function | Selecting a version loads entries | not observed | not exercised | ✅ (n/a) |
| 25 | Function | Report OK | not observed | not exercised (writes a report run) | ⏭️ |

## Top mismatches
1. HCC/RxHCC Version Lookup grid: header bar narrower than the rows and an empty grey filler block on the right (shared `frontend/components/common/LookupModal` grid sizing with 2 columns).
2. "Change Version" footer button is enabled; the recording shows it faint/disabled in the empty View state. Dictionary screen footer for versioned dictionaries (`frontend/lib/dictionaries/risk-adjustment.ts` / dictionary screen component).
3. Report mode "* Version" field is not focused/green with an arrow as in the recording.
4. Report list box narrower than the recording, so its title wraps and there is no scrollbar.
5. Version lookup lists seeded versions where the recording shows "No matches found" (data choice; acceptable but differs).

## Not verified
- Loading an entry (never shown in the recording).
- Report OK / preview (writes a report run).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
