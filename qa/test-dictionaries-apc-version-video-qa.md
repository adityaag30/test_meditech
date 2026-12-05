# Video QA: APC Version Dictionary (`/test/dictionaries/apc-version`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/apg-version-dictionary (6 screenshots, 2 states: `modal-apc-version-lookup`, `modal-apg-version-lookup`)
- Clone: http://localhost:3000/test/dictionaries/apc-version and `/test/dictionaries/apc-version/20251001` (+ `/history`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized, shared with other agents)
- Result: ✅ 27 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "APC Version Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | bold dictionary name + SEFHIM | same text; 700 on name + SEFHIM | ✅ |
| 2 | UI | Green record band "20251001 - October 1, 2025 APC Version" + "Last Edit" right | "Last Edit: 12/10/25 11:37" | "Last Edit: 12/10/25 21:07" — same instant rendered in the viewer's local zone (AGENTS.md timestamp rule) | ✅ |
| 3 | UI | APC Version row in a grey panel, centred | x≈620–1000 | x≈588–825, centred | ✅ |
| 4 | UI | Record grid Mnemonic/Active/Name: blue label column, grey value column | ≈80 + 340 px wide (video ≈590 px total) | 89 + 535 px (≈624 total) | ✅ |
| 5 | UI | Effective Date row 10/01/25 | present | present | ✅ |
| 6 | UI | Right sidebar View (highlighted) / Report | present | present, View `aria-current=page` | ✅ |
| 7 | UI | Bottom bar History centred, Cancel right | present | present | ✅ |
| 8 | UI | History view: Activity / CMS System Status toggles top centre | present | present | ✅ |
| 9 | UI | Dictionary History: Transaction/Current, Record list (Main green, Identifiers), History table When/Action/User/Client/Mnemonic/Active/Name/Effective Date | present | present, one "new" row | ✅ |
| 10 | UI | CMS System Status: queue table Main(green)/Mass/Prio/Retr, Pending Transactions box, "No Custom Flags Exist", "Edit Controls Using Default Definition" | present (table ≈755 CSS px) | present, table ≈755 px, values identical | ✅ |
| 11 | UI | CMS queue table vertical scrollbar | scrollbar visible | no scrollbar (4 rows fit) | ⚠️ |
| 12 | UI | History bottom bar: dim "View Instance" centre, "Back" right | present | present | ✅ |
| 13 | UI | Lookup modal: dark title + red ×, green band, Search, Mnemonic/Active/Name table (20 rows, first green), right column Identifier/Mnemonic/Name + Active/Inactive/Both, Prior/Next dim | present | present, same rows and highlights | ✅ |
| 14 | UI | Lookup Mnemonic column width | full "20260701" | truncated "202607…" (column too narrow) | ❌ |
| 15 | UI | Lookup footer buttons | Cancel only | Cancel + OK | ➕ |
| 16 | UI | Lookup Search field | grey, empty | focused, bright green | ⚠️ |
| 17 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 18 | Typography | Title 17 px / 22 lh | 17 | 17/22 #d4d2d3 | ✅ |
| 19 | Typography | Record band 16 px bold, dark green | bold | 16 px 700 #0b2a10 | ✅ |
| 20 | Typography | Field labels / values 16 px | 16 | 16/20 #1d3157 labels, #1f2a38 values | ✅ |
| 21 | Typography | Modal title 17 px bold | bold ≈17 | 17 px 700 | ✅ |
| 22 | Typography | Bottom buttons 16 px | 16 | 16/20 | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll | ✅ |
| 26 | Responsive | 768 | — | no h-scroll, panel → menu button | ✅ |
| 27 | Responsive | 390 | — | no h-scroll, menu button | ✅ |
| 28 | Function | APC Version arrow → APC Version Lookup | opened | opens, focus in Search | ✅ |
| 29 | Function | Pick 20251001 in lookup → record loaded | loaded | navigates to `/apc-version/20251001`, modal closes | ✅ |
| 30 | Function | Lookup closes on Esc | — | closes | ✅ |
| 31 | Function | History → Dictionary History; CMS System Status toggle; Back → record | observed | all work (`/20251001/history`, Back returns to record) | ✅ |
| 32 | A11y | Lookup button named "Look up APC Version"; dialog role; Return To / User names | — | lookup named; names "EReturn To" / "HBUser" include decorative text | ⚠️ |
| 33 | Function | Report action | form seen 00:14:10 (not in evidence) | link present, not compared | ⏭️ |
| 34 | Function | Close → main menu | observed | link present, not clicked | ⏭️ |
| 35 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Lookup Mnemonic column ellipsises "20260701" → "202607…": `frontend/components/Dictionary/VersionLookup.tsx` / `frontend/components/common/LookupModal` column widths.
2. Lookup footer shows an extra "OK" button (recording shows only Cancel): `frontend/components/common/LookupModal`.
3. Lookup Search field is focused bright green on open; recording shows it grey.
4. CMS queue table has no scrollbar track (recording shows one).
5. Accessible names "EReturn To" / "HBUser": `frontend/components/TitleBar`.

## Not verified
- `modal-apg-version-lookup` state (APG part of the segment, dropped by the scope as a different page).
- Report form, Close navigation, console errors.
- Window not resized; widths measured in a same-origin iframe.
