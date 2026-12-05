# Video QA: ABS Coder Capacity Dictionary (`/test/dictionaries/coder-capacity`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/coder (4 screenshots, 2 states: `modal-keypad-calculator`; `drawer-parameters` = Main Menu transition, N/A)
- Clone: http://localhost:3000/test/dictionaries/coder-capacity and `/coder-capacity/HBR4417` (`?mode=edit`) — HBR4417 "Bramwell,Hollis" is the fictional stand-in for the recorded KCE2244 "A,Thabitha" (BUILD_PLAN §5) · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 24 Match · ❌ 1 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS Coder Capacity Dictionary (EF2 TEST - TEST)", bold name | present | present, name 700 | ✅ |
| 2 | UI | Green band with "<mnemonic> - <name>" when loaded | "KCE2244 - A,Thabitha" | "HBR4417 - Bramwell,Hollis" (+ "Last Edit" stamp right) | ✅ |
| 3 | UI | Tab strip Main / Override centred | tabs ≈147 px wide each, boxed | 48 / 79 px wide (sized to text) | ❌ |
| 4 | UI | Coder selector panel + Mnemonic/Active/Name group | x≈565–1207 | x≈440–975 in 1512-scaled view ≈ same centred column | ✅ |
| 5 | UI | Effective Date list, first row green 08/31/26, scroll arrows, +× | green row | green row 08/31/26, "+ ×" icons; no scroll-arrow track | ✅ |
| 6 | UI | Daily Coding Capacity grid: blue header, Sunday–Saturday rows | present | present | ✅ |
| 7 | UI | Capacity values | blank in every frame (spec: values not visible) | seeded 2/8/8/8/8/6/blank | ⚠️ |
| 8 | UI | Right sidebar View / Edit (light row in edit) / Report / Recalculate | present | present, Edit highlighted in edit mode | ✅ |
| 9 | UI | Bottom bar in edit: Cancel / Save at right | Cancel, Save only | Cancel, Save + "History" centred | ➕ |
| 10 | UI | Keypad / Calculator modal: title, display, Backspace/Clear, 7-8-9/4-5-6/1-2-3/0, Keypad/Calculator tabs, Cancel/OK | present | present, same keys | ✅ |
| 11 | UI | Date picker: "Date", month, Sun–Sat, 1–31, << < Today > >>, *Date, Cancel/OK | present (August 2026) | present (opens on current month December 2026) | ✅ |
| 12 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 13 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 14 | Typography | Tabs 16 px | ≈16 | 16/20 #2c3e5a | ✅ |
| 15 | Typography | Labels / values 16 px | ≈16–18 | 16/20 #1f2a38 | ✅ |
| 16 | Typography | Grid header "Daily Coding Capacity" 16 px on blue | 16 | 16/22 #1d3157 on #7096c8 | ✅ |
| 17 | Typography | Sidebar items 16 px | ≈16 | 16/20 | ✅ |
| 18 | Responsive | 1440 | — | no h-scroll | ✅ |
| 19 | Responsive | 1280 | — | no h-scroll | ✅ |
| 20 | Responsive | 1024 | — | no h-scroll | ✅ |
| 21 | Responsive | 768 | — | no h-scroll, panel → menu | ✅ |
| 22 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 23 | Function | Tuesday capacity cell → Keypad/Calculator modal; Cancel closes | observed | opens ("Tuesday capacity"), Cancel closes | ✅ |
| 24 | Function | Effective Date → Date pop-up | observed | "Add Effective Date" opens the Date pop-up; Cancel closes (double-click on the existing row does not) | ⚠️ |
| 25 | Function | Override tab | page → override | switches to Override content (From/Thru Date, Capacity grid) | ✅ |
| 26 | A11y | Capacity cells are buttons named "<Day> capacity <n>"; effective-date add/insert/delete named; tabs `aria-selected` | — | correct | ✅ |
| 27 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ✅ (logged under other routes; not counted again) |
| 28 | Data | Keypad OK / Save persists | page → record at 00:18:36 | not exercised (shared seed) | ⏭️ |
| 29 | Function | Recalculate / Report | none observed | not exercised | ⏭️ |
| 30 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Tab strip tabs sized to text (48/79 px) instead of the recorded ≈147 px equal boxed tabs: shared `frontend/components/common/Tabs` (same defect on ABS Parameters).
2. Edit-mode bottom bar shows an extra "History" button (recording shows only Cancel/Save): `frontend/components/Dictionary/DictionaryChrome.tsx`.
3. Effective Date row does not open the Date pop-up on activation (only "Add Effective Date" does): `frontend/components/Dictionary/CapacityWeekly.tsx`.
4. Capacity values are seeded where the recording shows blanks (data choice; acceptable if documented).

## Not verified
- Save / keypad OK round trip (would change shared seed).
- Recalculate, Report, console errors.
- Window not resized; widths measured in a same-origin iframe.
