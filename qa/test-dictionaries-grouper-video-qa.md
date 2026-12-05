# Video QA: Grouper Dictionary (`/test/dictionaries/grouper`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/grouper-dictionary (6 screenshots, 3 states: `modal-grouper-name-lookup` ×3)
- Clone: http://localhost:3000/test/dictionaries/grouper, /test/dictionaries/grouper/APR%20ALL%20VERSION (View, loaded), /test/dictionaries/grouper/report · 2026-12-06 · Viewport 1920×990 (same-origin iframe)
- Result: ✅ 22 Match · ❌ 2 Mismatch · ⚠️ 6 Partial · 🚫 2 Missing in clone · ➕ 0 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Section order (View) | title band (entry + Last Edit), centred Main / Payer Specific Info tabs, form block, Facility grid, DRG Related Data grid, footer History / Cancel, right column View / Report | same order | ✅ |
| 2 | UI | Form block horizontal position | form x≈300–1075, Facility grid x≈300–1510 (app starts x≈50, so ≈250 px in) | form x≈138–912, grid x≈138–1352 (≈110 px further left); widths match (≈775 / ≈1214) | ⚠️ |
| 3 | UI | Tabs | "Main" selected, "Payer Specific Info" enabled-looking | Main selected; Payer Specific Info rendered **disabled** (greyed) | ⚠️ |
| 4 | UI | Medicare Grouper help icon | round ⓘ/? icon before "Medicare Grouper" | no icon | 🚫 |
| 5 | UI | Facility grid when an entry is loaded | first row green, scrollbar at right | rows empty, no green first row, no scrollbar | ⚠️ |
| 6 | UI | DRG Related Data grid | 2 columns, "HL7 Segment and Field" header fully visible, scrollbar | second column too narrow: header truncated to "HL7 Segment and Fi…" | ❌ |
| 7 | UI | Title band | "APR ALL VERSION - APR All Version" bold left, "Last Edit: 11/20/25 10:10" right | same caption; "Last Edit: 11/20/25 19:40" (stored time in local zone) | ✅ |
| 8 | UI | Grouper Name row | light frame, grey field with value when loaded, green with arrow when empty | same | ✅ |
| 9 | UI | Footer | History centre, Cancel right (View); OK right (Report) | same | ✅ |
| 10 | Typography | Family | Verdana | Verdana | ✅ |
| 11 | Typography | Title + "HIM Dept: SEFHIM" | bold title, bold value | 17 px 700 / 400 segments | ✅ |
| 12 | Typography | Labels / grid headers | dark blue on blue, ≈16 px | 16 px rgb(29,49,87) | ✅ |
| 13 | Typography | Tabs | ≈15–16 px #3c4d5f | 16 px rgb(44,62,90) | ✅ |
| 14 | Typography | Last Edit | #0d4223 | 16 px rgb(20,56,24) | ✅ |
| 15 | Text | Loaded values | APR ALL VERSION / Yes / APR All Version / Standard / 3M Payer 36 | identical | ✅ |
| 16 | Function | Report (right column) | switches to report form | /test/dictionaries/grouper/report, Report highlighted | ✅ |
| 17 | UI | Report form | Include (All/Selected/Range) + Active (Yes/No/All) boxes side by side, Grouper Name list box (5 rows, scrollbar) x≈686–1146, From / Thru Mnemonic, Format (Summary/Detail) | same boxes and defaults (All, Yes, Summary); list box only ≈290 px wide vs ≈425 px, no scrollbar | ⚠️ |
| 18 | Function | Include = Range → From / Thru become required (*) | "* From Mnemonic", "* Thru Mnemonic" | asterisks appear, but the longer labels are **clipped by the input** ("* From Mnemoni…") | ❌ |
| 19 | UI | Selected radio highlight | chosen Include option row filled green (#4e8f53) | radio dot only, no green row | ⚠️ |
| 20 | Function | Include = Selected → Grouper Name Lookup | lookup opens (trigger unconfirmed) | "+" adds a row; its arrow opens the lookup | ✅ |
| 21 | UI | Grouper Name Lookup layout | title, red X, Search, check-all header, Mnemonic / Name / Payer grid, Prior / Next, Cancel / OK, right column | same | ✅ |
| 22 | Text | Lookup rows | ALABAMA BCBS EAPG 181 … ENH APGS 41 (20 rows), 4th row "AP NY" | same 20 rows and payers; 4th/5th order differ: "APC" then "APNY" (seeded as "APNY", video "AP NY") | ⚠️ |
| 23 | UI | Lookup grid width | full names visible ("COLORADO MEDICAID EAPG", "Connecticut Medicaid Assist. Prg APC") | grid narrower: both truncated with "…" | ⚠️ |
| 24 | Function | Lookup sort options | Identifier / Mnemonic / Name / **Payer**, Selected Items, Unselect All (disabled) | Identifier / Mnemonic / Name, Selected Items, Unselect All — **Payer missing** | 🚫 |
| 25 | Function | Lookup closes | Cancel / Esc | Esc closes | ✅ |
| 26 | Function | History | → Dictionary History | link …/APR%20ALL%20VERSION/history | ✅ |
| 27 | Function | Cancel → leaves | to Main Menu area | link back to /test/dictionaries/grouper | ✅ |
| 28 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll (View loaded and Report) | ✅ |
| 29 | A11y | Radios grouped and labelled; lookup dialog titled | — | yes | ✅ |
| 30 | Console | Errors | — | none | ✅ |
| 31 | Data | Report run | — | not exercised (OK would write a report run) | ⏭️ |

## Top mismatches
1. Report form: with Include = Range the "* From Mnemonic" / "* Thru Mnemonic" labels are clipped by their inputs. Dictionary report form component (`frontend/app/test/dictionaries/[dictionary]/report/page.tsx` → report criteria component).
2. DRG Related Data grid: "HL7 Segment and Field" column too narrow, header truncated. `frontend/lib/dictionaries/drg.ts` (grouper screen definition column widths).
3. Grouper Name Lookup: "Payer" sort option missing in the right column; grid too narrow so long mnemonics/names truncate. `frontend/lib/dictionaries/drg.ts` lookup config + `frontend/components/common/LookupModal`.
4. Medicare Grouper help icon missing. `frontend/lib/dictionaries/drg.ts` (~line 310).
5. "Payer Specific Info" tab is disabled (`disabled: true`, `frontend/lib/dictionaries/drg.ts:293`) while the video shows it enabled.
6. Form block sits ≈110 px further left than the recording.
7. Report list box narrower than the video; selected radio rows not highlighted green.

## Not verified
- Report OK → preview (writes a report run).
- Payer Specific Info tab content (not shown in the video).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
