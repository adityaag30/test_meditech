# Video QA: Dictionary report criteria (`/test/dictionaries/[dictionary]/report`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/active (1 screenshot, 0 states; spec covers 3 frames: APGAR Score, File Format, Hold Reason)
- Clone: http://localhost:3000/test/dictionaries/file-format/report (also /apgar-score/report) · 2026-12-06 · live tab 1512×805 (shared window); 1920 and responsive widths in an off-screen iframe
- Result: ✅ 21 Match · ❌ 2 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS File Format Dictionary (EF2 TEST - TEST)", More/Help/User/Close | present | present | ✅ |
| 2 | UI | Green band, centred criteria column | present | present | ✅ |
| 3 | UI | Active group "Yes / No / All" boxed radios | Yes selected | Yes selected | ✅ |
| 4 | UI | Include group "All / Selected / Range" | present | present | ✅ |
| 5 | UI | Dictionary list grid with header (APGAR Score / File Format / Hold Reason), 5 rows, scrollbar, + × icons | present | present (header per dictionary), + × under grid | ✅ |
| 6 | UI | From/Thru Mnemonic fields | present | present | ✅ |
| 7 | UI | Asterisks on mnemonic labels when Include = Range | "* From Mnemonic" fits | asterisk appears, but label clipped "* From Mnemoni", "* Thru Mnemoni" (scrollWidth 144 > 128) | ❌ |
| 8 | UI | Facility grid panel (File Format / Hold Reason) with + × | present | present | ✅ |
| 9 | UI | Facility panel absent on APGAR Score variant (00:15:58) | no Facility panel | APGAR report shows Facility panel | ⚠️ |
| 10 | UI | Format group Summary (selected) / Detail | present | present | ✅ |
| 11 | UI | Right rail: Summary / View, highlighted Report | "Summary", "View", "Report" | APGAR: Summary/View/Report ✅; File Format: extra disabled "Summary" plus "Edit" above View (Summary listed twice) | ➕ |
| 12 | UI | Footer OK at right | present | present | ✅ |
| 13 | UI | Focused entry row green with caret + dropdown arrow | green row | green row with arrow on focus | ✅ |
| 14 | UI | Radio styling | dark ring radios | native radios (blue accent when checked) | ⚠️ |
| 15 | Typography | Verdana loaded, labels 16 px 400 | ≈16 px | 16px/400 throughout | ✅ |
| 16 | Typography | Captions Active/Include/Format | ≈16–20 px | 16px/19px | ✅ |
| 17 | Typography | Title bar 17 px / tile labels 13 px 700 | as shell | as shell | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | panel → menu | panel hidden, menu button | ✅ |
| 23 | Responsive | 390 | one column | no h-scroll; one label clipped (same as #7) | ⚠️ |
| 24 | Function | Facility entry → MIS Facility Lookup | observed | lookup opens (Mnemonic/Name/HIM Dept/Acct # Prefix, Identifier/Mnemonic/Name sort, Selected Items, Prior/Next/Cancel/OK); Esc closes | ✅ |
| 25 | Function | Include Range selects and marks mnemonics required | observed | yes | ✅ |
| 26 | Function | List entry row → Print Destination (`print-destination`) | trigger unconfirmed | not exercised | ⏭️ |
| 27 | Function | OK → report preview | not observed | not exercised | ⏭️ |
| 28 | A11y | Facility entry input named | — | "Add Facility" | ✅ |
| 29 | A11y | Radios grouped and named | — | named radios | ✅ |
| 30 | Console | errors | — | none seen | ✅ |
| 31 | Data | no write on this screen | — | — | ⏭️ |

## Top mismatches
1. Required-asterisk mnemonic labels clipped by a fixed label column — `frontend/components/Dictionary/ReportFields.tsx` / `Report.module.css` (label width).
2. File Format rail lists "Summary" twice (disabled `summaryAction` item plus a normal Summary) and adds Edit — `frontend/components/Dictionary/DictionaryChrome.tsx` (line ~50) and the file-format dictionary definition.
3. APGAR Score report shows a Facility panel the recording does not — facility flag in the APGAR dictionary definition / `DictionaryReportScreen.tsx` (~line 191).
4. Native radio styling (blue accent) vs recorded dark rings — shared radio CSS.

## Not verified
- Print Destination trigger and OK → preview not exercised (trigger unconfirmed in spec).
- 1920 measured in an iframe; Chrome window not resized because other agents share it.
