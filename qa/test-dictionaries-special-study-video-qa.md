# Video QA: Special Study Dictionary (`/test/dictionaries/special-study`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/special-study-dictionary (2 screenshots, 3 states)
- Clone: http://localhost:3000/test/dictionaries/special-study · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 22 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Special Study Dictionary (EF2 TEST - TEST)" (no HIM Dept) + tiles | present | present | ✅ |
| 2 | UI | Empty green band | present | present | ✅ |
| 3 | UI | Special Study framed row with green lookup field + arrow | x ≈585–980 | same position/proportion | ✅ |
| 4 | UI | Mnemonic / Active / Name table | ≈585–1260 | same | ✅ |
| 5 | UI | Facility list box: blue header, 5 rows, vertical scrollbar | scrollbar visible | header + 5 rows, no scrollbar drawn | ⚠️ |
| 6 | UI | Right column View (selected) / Report | Report looks greyed | Report enabled | ⚠️ |
| 7 | UI | Footer greyed buttons | greyed, unlabelled | dim "History" button | ✅ |
| 8 | UI | Special Study Lookup: dark title + red ×, green band, Search, "No matches found", right column Identifier/Mnemonic/Name + Active/Inactive/Both, dim Prior/Next, Cancel | present | present | ✅ |
| 9 | UI | Lookup footer | Cancel only | Cancel + dim OK | ➕ |
| 10 | Typography | Verdana loaded; no off-family controls | Verdana | 17/17 nodes; fonts.check true; 0 off-family | ✅ |
| 11 | Typography | Title 17 px, "Special Study Dictionary" bold | bold | 17px 700 / 400 | ✅ |
| 12 | Typography | Tile labels 13 px bold | 13/700 | 13px 700 | ✅ |
| 13 | Typography | Labels / grid 16 px 400 | 16 | 16px 400 lh 20 | ✅ |
| 14 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 15 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 16 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 17 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 18 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 19 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 20 | Text | All spec strings | present | all present | ✅ |
| 21 | Function | Lookup arrow → Special Study Lookup | opens | opens, focus in Search | ✅ |
| 22 | Function | Typing a value → "No matches found" | shown | shown (dictionary empty, as recorded) | ✅ |
| 23 | Function | Search-mode / status options switch (Identifier, Inactive highlighted) | highlighted | buttons toggle `aria-pressed`, highlight moves, selection kept on reopen | ✅ |
| 24 | Function | Red × / Cancel / Esc close the lookup | closes | closes | ✅ |
| 25 | Function | Re-opening the lookup right after closing it | — | first click on the arrow after closing does nothing; second click opens | ⚠️ |
| 26 | Function | Return To / Close → Main Menu | page changed to main menu | both `/test` | ✅ |
| 27 | A11y | Controls named; focus returns to trigger after modal close | — | 0 unnamed; focus falls to `<body>` after Esc | ⚠️ |
| 28 | Console | No errors | — | none | ✅ |
| 29 | Data | Dictionary empty, read-only | — | — | ⏭️ |

## Top mismatches
1. After closing the lookup, focus is not restored to the trigger and the first click on the arrow does not reopen it — `frontend/components/common/LookupModal/LookupModal.tsx` / shared Modal focus handling.
2. "Report" should look greyed when the dictionary has no entries / nothing loaded — shared dictionary screen actions.
3. Facility list box lacks the vertical scrollbar drawn in the recording; lookup footer has an extra dim OK.

## Not verified
- Exact geometry in a real 1920 window.
