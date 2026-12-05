# Video QA: Field Map Dictionary – SURGHXMAP (`/test/dictionaries/field-map`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/last-edit-12-10-25-15-44 (3 screenshots, 0 states)
- Clone: http://localhost:3000/test/dictionaries/field-map/SURGHXMAP?mode=edit · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 24 Match · ❌ 4 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

Video px → CSS px: s3 framing, app spans video x 30→1858, so CSS ≈ (video x − 30) × 1.05 (estimate; s3 has no factor in BUILD_PLAN).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "Field Map Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Green band "SURGHXMAP - Active Problem Surgical Events", Last Edit right | present | present | ✅ |
| 3 | UI | Identity panel (Map key, Mnemonic, Active, Name) | ≈162→924 | 138→828 | ⚠️ (≈96 px narrower) |
| 4 | UI | Map-definition panel + Type panel side by side | left ≈160→921, Type ≈935→1504 | 138→899, Type 913→1674 | ⚠️ (Type panel ≈170 px wider) |
| 5 | UI | Value-mapping and range panels span the main column, right edge beyond the Type panel | ≈160→1645 | 138→1488 (ends left of the Type panel's right edge) | ❌ |
| 6 | UI | Type list: header plain text, 5 rows, scroll arrows, "+ ×" below | plain header, scroll arrows | blue header band, no scroll arrows, "+ ×" present | ⚠️ |
| 7 | UI | Mapping table 2 columns split at ≈half, header "* Use This Value", left cells darker | yes | yes | ✅ |
| 8 | UI | Range section: blue header band, From / Thru / Use This Value, 5 rows, "+ ×" | yes | yes | ✅ |
| 9 | UI | Fallback panel: radios "Use Default Value / Return Original Value" in a value box, two inputs | yes | yes, Use Default Value checked | ✅ |
| 10 | UI | Required markers "* Active", "* Name", "* Allow Reverse Map" | asterisks shown | no asterisks | ❌ |
| 11 | UI | Active / Allow Reverse Map rendered as plain value boxes | plain boxes ("Yes", "No") | select dropdowns with ▾ | ⚠️ |
| 12 | UI | Footer History centred, Cancel / Save right; action strip with Edit highlighted | yes | yes (View / Edit / Report, Edit highlighted) | ✅ |
| 13 | UI | Active Type row green with dropdown arrow | 00:22:06 | green with ▾ on focus | ✅ |
| 14 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 15 | Typography | Title 17/700 "Field Map Dictionary" | ≈190 px | 195 px (+2.6%) | ✅ |
| 16 | Typography | Labels 16/400 "Allow Reverse Map" | ≈148 px | 151 px (+2%) | ✅ |
| 17 | Typography | "If There Is No Data Value Use" | ≈234 px | 240 px (+2.6%) | ✅ |
| 18 | Typography | Table headers 16/400 navy | regular | 16/400 #1d3157 | ✅ |
| 19 | Typography | Footer buttons 16/400 | 16 | 16 | ✅ |
| 20 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll, panel shown | ✅ |
| 24 | Responsive | 768 | panel → ☰ | panel hidden, modes menu button, no h-scroll | ✅ |
| 25 | Responsive | 390 | one column | no h-scroll, nothing clipped | ✅ |
| 26 | Data | Record values (SURGHXMAP, Yes, Active Problem Surgical Events, No, MIS Patient Problem Dict, 3 value mappings) | as listed | identical | ✅ |
| 27 | Data | Type row 1 "Authorization" | "Authorization" | empty (API `attributes.types: []`) | ❌ |
| 28 | Data | Last Edit | 12/10/25 15:44 (EST) | 12/11/25 01:14 Asia/Calcutta = 14:44 EST (stored `2025-12-10T19:44`, should be 20:44Z) | ❌ |
| 29 | Function | Type row lookup opens "MIS Field Map Type Lookup" (Authorization, Claim Code, … State Casemix) | page `mis-field-map-type-lookup` | opens with those rows | ✅ |
| 30 | Function | Esc closes the lookup, focus back to the Type row | — | yes | ✅ |
| 31 | A11y | Row inputs and +/× buttons named ("Type row 1", "Insert Type row", …) | — | yes | ✅ |
| 32 | Console | Errors | — | none | ✅ |
| 33 | Data | Save (write) | not shown | not exercised (shared seed) | ⏭️ |
| 34 | Function | History / Cancel | not shown | not clicked | ⏭️ |
| 35 | Function | Range From cell lookup | page change, trigger unconfirmed | not exercised | ⏭️ |

## Top mismatches
1. Seed is missing the "Authorization" Type row for SURGHXMAP — field-map seed in `backend/app/seed*` (`attributes.types`).
2. Required asterisks missing on Active, Name, Allow Reverse Map — `frontend/components/Dictionary/FormBody.tsx` / `Panels` layout for field-map.
3. Panel widths: mapping / range panels should be the widest blocks (to ≈1645), Type panel narrower (to ≈1504), identity panel to ≈924 — `frontend/components/Dictionary/Panels.module.css`.
4. Last Edit 1 h early (winter time stored with a −4 h offset) — dictionary seed timestamps.
5. Active / Allow Reverse Map drawn as selects, Type header as a blue band — `FormBody.tsx` / `GridEditor.tsx`.

## Not verified
- Geometry factor for the s3 recording is estimated (not in BUILD_PLAN); position rows use ±10 px judgement.
- Save / Cancel not exercised to keep the seed unchanged.
