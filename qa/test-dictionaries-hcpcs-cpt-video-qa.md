# Video QA: HCPCS/CPT Dictionary (`/test/dictionaries/hcpcs-cpt`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hcpcs-cpt-dictionary (7 screenshots, 3 states)
- Clone: http://localhost:3000/test/dictionaries/hcpcs-cpt/0005F?version=20240101 (history `/0005F/history?version=20240101`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 25 Match · ❌ 3 Mismatch · ⚠️ 5 Partial · 🚫 1 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

Video px → CSS px: s2 framing, CSS = (video x − 45) × 1.052 (BUILD_PLAN §1a).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar + tiles | present | present | ✅ |
| 2 | UI | Green band "0005F - OSTEOARTHRITIS COMPOSITE", Last Edit right | present | present | ✅ |
| 3 | UI | Tab strip "Main" / "Code Edits and ASC Groups", centred | both enabled-looking | Main selected, second tab **disabled** (greyed) — documented in KNOWN_GAPS `dictionary-outpatient-gaps` | ❌ |
| 4 | UI | Version / HCPCS/CPT boxes | x≈84→648 | x 138→700 | ⚠️ (≈54 px right; width matches) |
| 5 | UI | Detail grid, label column ≈25% | 87→1710, label ≈376 px | 138→1674, label 353 px | ⚠️ (left edge ≈50 px right) |
| 6 | UI | Rows Mnemonic…Level, Type checkbox group, PLA blue header + 3 rows, Long Description, Effective From / Thru / Confidential | yes | yes, same order and grouping | ✅ |
| 7 | UI | Action panel View / Report; bottom bar History centre, Cancel right, dimmed left button | yes | yes ("Change Version" dimmed left) | ✅ |
| 8 | UI | History view: "Dictionary History", Activity / CMS System Status tabs, Transaction / Current | yes | yes | ✅ |
| 9 | UI | History view: Date/Time – User – Device transaction grid (12/17/25 14:40 Background Daemon …, 3 rows) | present | not rendered | 🚫 |
| 10 | UI | History view: Record list with scroll arrows, Instances block, History table | yes | yes (Instances appears after picking a versioned record) | ✅ |
| 11 | UI | HCPCS/CPT Version Lookup: 6 rows 20260101…20210101, first green, Identifier / Mnemonic / Name | yes | yes | ✅ |
| 12 | UI | Lookup footer | Prior / Next + Cancel | Prior / Next + Cancel + OK | ➕ |
| 13 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 14 | Typography | Title 17/700 "HCPCS/CPT Dictionary" | ≈210 px | 215 px (+2.4%) | ✅ |
| 15 | Typography | Record band "OSTEOARTHRITIS COMPOSITE" bold | ≈267 px | 275 px (+3%) | ✅ |
| 16 | Typography | Labels 16/400 "Manufacturer Name" | ≈156 px | 159 px (+2%) | ✅ |
| 17 | Typography | "Inpatient Only" | ≈113 px | 115 px | ✅ |
| 18 | Typography | PLA header "Proprietary Laboratory Analyses (PLA)" | ≈288 px | 307 px (+6.6%) | ❌ |
| 19 | Typography | Tabs 16 px | ≈15–18 px | 16 px | ✅ |
| 20 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll, panel shown | ✅ |
| 24 | Responsive | 768 | panel → ☰ | panel hidden, modes menu, no h-scroll | ✅ |
| 25 | Responsive | 390 | one column | no h-scroll | ✅ |
| 26 | Data | 0005F values: 0005F, Yes, OSTEOARTHRITIS COMPOSITE, Standard, Level I, checkboxes unticked | as listed | identical | ✅ |
| 27 | Data | Last Edit | 12/17/25 14:40 (EST) | 12/18/25 00:10 Asia/Calcutta = 13:40 EST | ❌ (1 h early) |
| 28 | Data | History "Main" row | (not legible) | 12/10/25 21:38 new = 11:08 EST; video transaction 12/10/25 12:08 | ⚠️ (same −1 h offset) |
| 29 | Data | LongDescription history: rows "12/17/25 14:40 edit" + "12/17/25 12:36 new" | 2 rows | 1 row (edit, 13:40 EST); "new" row missing | ⚠️ |
| 30 | Function | Version lookup opens from the Version field | 00:22:32 | opens | ✅ |
| 31 | Function | History opens Dictionary History view | 00:22:44 | `/0005F/history` | ✅ |
| 32 | Function | Record list → LongDescription selects it (green) and table shows When / Action / Long Description | 00:22:49 | yes, Instances "HCPCS/CPT Version 20260101" | ✅ |
| 33 | Function | Code Edits tab → Abstracting Code Edit Lookup (multi-select, HCPCS/CPT Unlisted …) | modal at 00:23:26 | tab disabled, cannot reach | ⚠️ (documented gap) |
| 34 | A11y | Tabs use `role=tab` / `aria-selected`; record list items are buttons | — | yes | ✅ |
| 35 | Console | Errors | — | none | ✅ |
| 36 | Function | Back from history, Cancel, Close | return to main menu unconfirmed | not exercised | ⏭️ |
| 37 | Function | HCPCS/CPT field lookup (`hcpcs-cpt-lookup-20240101`) | page change | not exercised (separate page id) | ⏭️ |
| 38 | Data | Writes | none (View mode) | n/a | ⏭️ |

## Top mismatches
1. History view lacks the Date/Time – User – Device transaction grid — `frontend/components/Dictionary/DictionaryHistoryScreen.tsx` / `HistorySection.tsx`.
2. "Code Edits and ASC Groups" tab disabled, so the Abstracting Code Edit Lookup seen in the video is unreachable (known gap `dictionary-outpatient-gaps`) — `frontend/components/Dictionary/TabForm.tsx`.
3. Edit timestamps 1 h early in winter (seed uses a fixed −4 h offset) — dictionary seed / history seed in `backend/app/seed*`.
4. Form and grid start ≈50 px right of the recording for this dictionary (video form at x≈84) — `Dictionary.module.css` (`.form` left padding).
5. PLA section header renders 6.6% wider than measured; LongDescription history lacks the "new" row.
6. Extra "OK" in the version lookup footer — `frontend/components/common/LookupModal/LookupModal.tsx`.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- Colours camera-shifted; not used for pass/fail.
