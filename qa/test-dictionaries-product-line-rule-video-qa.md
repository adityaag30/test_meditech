# Video QA: Product Line Rules Dictionary (`/test/dictionaries/product-line-rule`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/product-line-rules-dictionary (1 screenshot, 2 states — both the Product Line Rules Lookup)
- Clone: http://localhost:3000/test/dictionaries/product-line-rule and `/report` · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Product Line Rules Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Empty green band | empty | empty | ✅ |
| 3 | UI | Tab strip Main / Map Criteria / Selection centred, Main active | tabs readable (#4e5f79 on the inactive ones) | present; Map Criteria / Selection rendered as disabled (rgb(142,154,168)) | ⚠️ |
| 4 | UI | Product Line Group framed row with green focused dropdown ▾ | present | present | ✅ |
| 5 | UI | Mnemonic / Active / Name blue-label block + Reg Type Category row | present | present | ✅ |
| 6 | UI | Facility / Active table: 3 empty rows + scroll bar | 3 rows with scroll bar | one tall empty row, no scroll bar | ⚠️ |
| 7 | UI | Right panel View / Report, current highlighted | present | present | ✅ |
| 8 | UI | Footer: faint History (view) / OK (report) | present | present | ✅ |
| 9 | UI | Report: Include (All/Selected/Range) + Active (Yes/No/All), defaults All / Yes | present | present | ✅ |
| 10 | UI | Report: Product Line Rule list (5 rows + ▲▼) + From/Thru Mnemonic | rows + scroll arrows | plain grey list box, no arrows | ⚠️ |
| 11 | UI | Report: Facility list (5 rows + ▲▼) | rows + scroll arrows | 5 row lines, no arrows | ⚠️ |
| 12 | UI | Report: Format Summary/Detail | present | present | ✅ |
| 13 | Extra | "+ ×" add/remove icons under the report lists | not shown | present | ➕ |
| 14 | UI | Product Line Rules Lookup: Search, Identifier/Mnemonic/Name + Active/Inactive/Both (Name + Active highlighted), Prior/Next disabled, Cancel | present | present (plus disabled OK) | ✅ |
| 15 | Typography | Verdana loaded and used everywhere | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 16 | Typography | Title | 17 px bold | 17px / 700 / 22px | ✅ |
| 17 | Typography | Tabs | ≈16 px | 16px / 400 / 20px | ✅ |
| 18 | Typography | Field label + blue labels | 16 px | 16px / 400 / 20px | ✅ |
| 19 | Typography | Panel / footer | 16 px | 16px / 400 / 20px | ✅ |
| 20 | Text | All spec strings | per spec | present | ✅ |
| 21 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 22 | Responsive | 1440 | — | no h-scroll | ✅ |
| 23 | Responsive | 1280 | — | no h-scroll | ✅ |
| 24 | Responsive | 1024 | — | no h-scroll | ✅ |
| 25 | Responsive | 768 | — | no h-scroll | ✅ |
| 26 | Responsive | 390 | — | no h-scroll | ✅ |
| 27 | Function | Product Line Group ▾ → lookup; typing "a" → "No matches found"; Cancel closes | exactly this (00:02:53–00:03:02) | identical | ✅ |
| 28 | Function | Report → report form | 00:03:06 | /report | ✅ |
| 29 | A11y / Console | Named controls, dialog focus; no console errors | — | yes / none | ✅ |
| 30 | Function | Map Criteria / Selection tabs | not clicked | not exercised (disabled in clone) | ⏭️ |
| 31 | Data | Report OK run | not observed | not exercised | ⏭️ |
| 32 | Function | Return To / Close (→ main menu) / More / Help / User | not confirmed | Close/Return To href /test (shared chrome); not clicked | ⏭️ |

## Top mismatches
1. Facility table and report lists lack the recorded row lines / ▲▼ scroll bars (shared dictionary list/grid component).
2. Map Criteria and Selection tabs render as disabled; video shows them as normal (slightly lighter) tabs.
3. "+ ×" icons under report lists are not in the recording.

## Not verified
- Pixel comparison at 1920×990 (window not resized).
- Report run and the other tabs not exercised.
