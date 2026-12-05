# Video QA: APGAR Score Dictionary (`/test/dictionaries/apgar-score`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/apgar-score (2 screenshots, 0 state images; lookup fade-in described in spec)
- Clone: http://localhost:3000/test/dictionaries/apgar-score (empty) and /test/dictionaries/apgar-score/1 (entry "1") · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 1 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Layout | green title bar, centre-left column (x≈556–1238, ~36%), right green action strip with View / Report, green footer with History (centre-left) and Cancel (right) | same; column x≈542–1258 | ✅ |
| 2 | UI | Title bar after pick | entry caption "1 - 1" left, "Last Edit: 03/26/26 14:14" right | "1 - 1" left, "Last Edit: 03/26/26 23:44" right (same stored time rendered in the viewer's local zone) | ✅ |
| 3 | UI | Selector box | light bordered box, label + field; green with arrow when empty/focused, grey with value after pick | same | ✅ |
| 4 | UI | Field table | blue label column Mnemonic / Active / Name / Source, light value column | same | ✅ |
| 5 | UI | Facility grid | blue "Facility" header, 5 visible rows, vertical scrollbar | blue header, 5 visible rows, grid scrolls in its own container (10 rows) | ✅ |
| 6 | UI | Selected facility row | green | rgb(112,193,101) after click | ✅ |
| 7 | UI | Action strip | View on light bar (selected), Report below | same, View `aria-current` | ✅ |
| 8 | UI | Footer | History greyed when empty; History + Cancel after pick | History disabled when empty; History + Cancel after pick | ✅ |
| 9 | Typography | Family | Verdana | Verdana | ✅ |
| 10 | Typography | Title | "APGAR Score Dictionary" bold + "(EF2 TEST - TEST)" | 17 px 700 + 400 | ✅ |
| 11 | Typography | Selector label | ≈16–18 px regular | 16 px 400 | ✅ |
| 12 | Typography | Field labels | dark blue on blue | 16 px rgb(29,49,87) | ✅ |
| 13 | Typography | Values | ≈16 px #313a47 | 16 px rgb(31,42,56) | ✅ |
| 14 | Typography | Last Edit | ≈16–18 px #134625 | 16 px rgb(20,56,24) | ✅ |
| 15 | Typography | Footer buttons | ≈16 px | 16 px rgb(31,60,66) | ✅ |
| 16 | Text | Values for entry 1 | "1", "Yes", "1", "Standard" | identical | ✅ |
| 17 | Text | Facility rows | "HCA Florida Aventura Hospital", "… Kendall Clinics", "… Kendall Hospital", "… Mercy Hosp Clinics", "… Mercy Hospital" | fictional "Marlowe Coast Bayview Hospital", "… Cypress Hollow Clinics", … (renamed per the seed-data policy; same 5-row pattern) | ✅ |
| 18 | Function | Selector arrow → APGAR Score Lookup | lookup with Search, Mnemonic / Active / Name grid 0–10 "Yes", Identifier / Mnemonic / Name, Active / Inactive / Both, Cancel | identical contents; Prior / Next, Cancel, OK | ✅ |
| 19 | Function | Pick entry from lookup | values fill | double-click "1" fills, URL /apgar-score/1 | ✅ |
| 20 | Function | History | → Dictionary History | link /test/dictionaries/apgar-score/1/history | ✅ |
| 21 | Function | Report | → report criteria (`yes-o-no-o-all`) | link /test/dictionaries/apgar-score/report | ✅ |
| 22 | Function | Lookup filter default | "Active" highlighted in the sibling lookup (custom-output) | "Both" highlighted | ⚠️ |
| 23 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 24 | A11y | Selector labelled, lookup is a dialog | — | `<label>` "APGAR Score", dialog with title | ✅ |
| 25 | Console | Errors | — | none | ✅ |
| 26 | Data | Writes | none observed (View mode) | not applicable | ⏭️ |

## Top mismatches
1. Lookup "Active / Inactive / Both" filter defaults to "Both"; the lookups in the recording show "Active" highlighted (shared `frontend/components/common/LookupModal`). Minor.

## Not verified
- Edit mode (not shown in the recording for this dictionary).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
