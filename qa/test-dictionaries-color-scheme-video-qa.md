# Video QA: Color Scheme Dictionary (`/test/dictionaries/[dictionary]` → `color-scheme`, record `1PCSACP01`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/mnemonic (2 screenshots, 2 states — both states belong to the Field Map Dictionary and are out of this page, N/A)
- Clone: http://localhost:3000/test/dictionaries/color-scheme and /test/dictionaries/color-scheme/1PCSACP01 · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 22 Match · ❌ 1 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header "Color Scheme Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM", Return To, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Record band: "1PCSACP01 - Advanced Care Planning" left (bold), "Last Edit: 12/10/25 11:47" right | present | present; time rendered in local TZ (21:17 here) | ✅ |
| 3 | UI | Key field "Color Scheme" left-aligned at ≈x 127, grey read-only with value when loaded; green + ▼ when empty | present | present (label at x 162) | ✅ |
| 4 | UI | Identity block Mnemonic / Active / Name / Type with values 1PCSACP01 / Yes / Advanced Care Planning / WebEhr SB | present | identical | ✅ |
| 5 | UI | Field list: blue "Field" header, 9 rows, "Name" selected green, ▲/▼ scroll arrows | arrows present | 9 rows, Name green; no ▲/▼ arrows | ⚠️ |
| 6 | UI | Colour-rule grid: columns Evaluate For Color / Evaluate Modifier / Operator / Value One / Value Two / Fg Style / Bkg Style, 5 rows, ▲/▼ arrows | present | columns + 5 rows; no ▲/▼ arrows | ⚠️ |
| 7 | UI | Rule row 1: "Same Name Flag", "Exists", Bkg "Yellow" on yellow; row highlighted green | row green | values correct, Yellow on #e8e81c; row not highlighted green | ⚠️ |
| 8 | UI | Footer: History centre, Cancel right | present | present | ✅ |
| 9 | UI | Action strip View highlighted, **Report greyed** | Report disabled | Report enabled (#22331d) | ❌ |
| 10 | UI | Color Scheme Lookup: title, red ×, Search, table Name / Active / Mnemonic / Type with 20 rows (first green), options Identifier/Mnemonic/Name(sel)/Active(sel)/Inactive/Both, Prev dim / Next, Cancel | present (00:19:26) | present, 20 rows, same order; Name & Active selected; Prior dim, Next enabled | ✅ |
| 11 | UI | Lookup size | ≈59% wide, full height | ≈51% wide, ≈ 2/3 height | ⚠️ |
| 12 | UI | Lookup footer OK | not seen | present | ➕ |
| 13 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 14 | Typography | Title 17 px bold/regular | §1a | 17 px 700/400 | ✅ |
| 15 | Typography | Record band 16 px bold dark green | ≈16 px bold #001800 | 16 px 700 #0b2a10 on #3c8048 | ✅ |
| 16 | Typography | Labels / grid headers 16 px | 16 px | 16 px #1d3157 on #7096c8 | ✅ |
| 17 | Typography | Values / list rows 16 px | ≈15–20 px | 16 px 400 #1f2a38 | ✅ |
| 18 | Typography | Footer buttons 16 px | ≈14–19 px | 16 px #1f3c42 | ✅ |
| 19 | Text | All quoted strings (Color Scheme, Mnemonic, Active, Name, Type, Field, Name with Account Flag, Resuscitation Status, Registration Status/Type, rule headers, Same Name Flag, Exists, Yellow, History, Cancel, Color Scheme Lookup (OCR "Scneme"), Advanced Care Planning, Basic Color Scheme, Breast Imaging Center, ED Physician, Email) | as spec | present | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 21 | Responsive | 1280 | — | ok | ✅ |
| 22 | Responsive | 1024 | — | ok | ✅ |
| 23 | Responsive | 768 | — | ok, modes menu | ✅ |
| 24 | Responsive | 390 | — | ok | ✅ |
| 25 | Function | Key field ▼ opens Color Scheme Lookup | opens | opens | ✅ |
| 26 | Function | Choosing "Advanced Care Planning" loads record 1PCSACP01 | loads | double-click loads /color-scheme/1PCSACP01 | ✅ |
| 27 | Function | Field list row selection | Name selected | clicking another field selects it (rule grid empty for it) | ✅ |
| 28 | Console | no errors | — | none | ✅ |
| 29 | Function | History / Cancel | not observed | not exercised | ⏭️ |
| 30 | Data | writes | none | — | ⏭️ read-only |

## Top mismatches
1. "Report" action enabled; video shows it greyed for this dictionary — per-dictionary action config in `frontend/components/Dictionary/`.
2. Field list and colour-rule grid lack the ▲/▼ scroll arrows; first rule row not highlighted green — Dictionary record sub-grids.
3. Lookup narrower/shorter than the recording, long names ellipsised ("Case Management Color S…"), extra OK button — `frontend/components/common/LookupModal`.

## Not verified
- History / Cancel actions; pixel-exact geometry (camera footage); `resize_window` not used (shared window, iframe used).
