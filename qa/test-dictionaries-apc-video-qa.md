# Video QA: APC Dictionary (`/test/dictionaries/apc`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/apc-dictionary (1 screenshot, 1 state)
- Clone: http://localhost:3000/test/dictionaries/apc (record: `?version=20251001`, APC 709) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled; the Chrome window is 1512 px wide)
- Result: ✅ 27 Match · ❌ 5 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

Video px → CSS px: s2 framing, CSS = (video x − 45) × 1.052 (BUILD_PLAN §1a).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar: Return To tile, title, More/Help/User/Close | present, dark bar | present, same order | ✅ |
| 2 | UI | Title text left edge | x≈95 | x=84 | ⚠️ (−11 px) |
| 3 | UI | Green record band: empty, then "709 - Flortaucipir inj 1 millicuri" + "Last Edit" on the right | as described | as described | ✅ |
| 4 | UI | Version panel / dropdown width | panel 132→1139 (≈1007 px), field ≈907 px | panel 138→747 (609 px), field 508 px | ❌ |
| 5 | UI | Attribute grid columns | labels 138→784, values →1667 | labels 138→780, values →1667 | ✅ |
| 6 | UI | Labels and groups (Mnemonic…Source / Non-CMS…Minimum Unadjusted Copayment) | 4 + 6 rows | 4 + 6 rows | ✅ |
| 7 | UI | Action panel column, View highlighted | x≈1796→1911 | 1801→1920 | ✅ |
| 8 | UI | "Report" item in empty state | dimmed (barely visible) | full-contrast #22331d | ⚠️ |
| 9 | UI | Bottom bar left button ("Change Version") in empty state | dimmed | enabled colour | ⚠️ |
| 10 | UI | History centred (disabled until a record loads), Cancel appears on load | yes | yes | ✅ |
| 11 | UI | APC Version Lookup dialog frame | 473→1459 | 470→1450 | ✅ |
| 12 | UI | Lookup Mnemonic column shows full "20260701" | full | truncated "202607…" | ❌ |
| 13 | UI | Lookup table width hugs its 2 columns | yes | extra grey area right of the Name column | ⚠️ |
| 14 | UI | Lookup footer buttons | Prior / Next (dimmed) + Cancel | Prior / Next + Cancel + **OK** | ➕ |
| 15 | Typography | Family Verdana, `document.fonts.check` | Verdana | Verdana, loaded | ✅ |
| 16 | Typography | Title 17 px / 700, "APC Dictionary" width | 138 px | 17 px/700, 142 px (+2.9%) | ✅ |
| 17 | Typography | Header tile labels 13 px / 700 | 13/700 | 13/700 | ✅ |
| 18 | Typography | Field labels 16 px / 400 ("Mnemonic", "National Unadjusted Copayment") | 80 / 253 px | 81 / 260 px (+2.6%) | ✅ |
| 19 | Typography | Action panel + bar buttons 16 px / 400 | 16 | 16 | ✅ |
| 20 | Typography | Dialog title "APC Version Lookup" 17 px / 700 | 184 px | 192 px (+4.3%) | ⚠️ |
| 21 | Typography | Lookup rows "July 1, 2026 APC Version" | 189 px | 201 px (+6%) | ❌ |
| 22 | Typography | Line-height 20 px body / 22 px title | 20 / 22 | 20 / 22 | ✅ |
| 23 | Responsive | 1920 | no h-scroll | scrollWidth 1920 | ✅ |
| 24 | Responsive | 1440 | recorded layout | no h-scroll, panel visible | ✅ |
| 25 | Responsive | 1280 | recorded layout | no h-scroll, panel visible | ✅ |
| 26 | Responsive | 1024 | panel narrows | no h-scroll, panel visible | ✅ |
| 27 | Responsive | 768 | panel → ☰ menu | panel hidden, "APC Dictionary modes" menu button, no h-scroll | ✅ |
| 28 | Responsive | 390 | one column, label-over-value | FieldGrid stacks, Return To label visually hidden, no overlap | ✅ |
| 29 | Function | Version arrow opens "APC Version Lookup" (20 rows, first highlighted green, Identifier / Mnemonic / Name modes) | opened at 00:12:11 | opens, 20 rows, Mnemonic mode highlighted | ✅ |
| 30 | Function | Esc closes the lookup | closes by 00:12:12 | closes | ✅ |
| 31 | A11y | Focus returns to the trigger after Esc | — | focus goes to BODY | ❌ |
| 32 | Function | Arrow re-opens the lookup after Esc (real mouse click, reproduced twice) | — | does not open (focus lands in the Version input); a JS `click()` does open it | ❌ |
| 33 | Function | Pick "October 1, 2025 APC Version" | value shown in Version | row click + Enter fills it, URL `?version=20251001` | ✅ |
| 34 | Data | APC 709 loads all 10 values (709, Yes, Flortaucipir inj 1 millicuri, Standard, No, G, 0.0000, 3710.000, 0.00, 742.00) | as listed | identical | ✅ |
| 35 | Data | Last Edit stamp | 06/25/26 14:46 (EDT) | 06/26/26 00:16 in Asia/Calcutta = same instant | ✅ |
| 36 | Function | History opens the record's history | page → 709 record | `/test/dictionaries/apc/709/history?version=20251001` | ✅ |
| 37 | A11y | Dialog `aria-modal`, labelled; icon buttons named (Look up Version, Look up APC, User, Close) | — | yes | ✅ |
| 38 | Console | Errors on load and during checks | — | none | ✅ |
| 39 | Function | Report, Cancel, Return To, More, Help, User, Close | not exercised in video | not clicked | ⏭️ |
| 40 | Data | Writes | none observed (View mode) | n/a | ⏭️ |

## Top mismatches
1. Version / APC panels are ~40% narrower than the recording (609 vs ≈1007 px; field 508 vs ≈907 px) — `frontend/components/Dictionary/RecordForm.tsx` + `Dictionary.module.css` (`.box`).
2. Lookup Mnemonic column truncates "20260701" to "202607…", and the table does not hug its columns — `frontend/components/common/LookupModal/LookupModal.tsx` (column widths).
3. Arrow button does not reopen the lookup after it was closed with Esc (real click) — `frontend/components/common/LookupField` / `RecordForm.tsx` (open/close toggle vs input focus).
4. Focus not restored to the trigger when the lookup closes — `frontend/components/common/Modal` / `LookupModal`.
5. Extra "OK" button in the lookup footer — `LookupModal.tsx`.
6. "Report" action and "Change Version" not dimmed in the empty state — `DictionaryChrome.tsx` / `ActionPanel`.

## Not verified
- 1920 px was measured in a 1920×990 same-origin iframe scaled to the 1512 px Chrome window (the shared window was not resized, other agents use it); responsive widths the same way at 900 px height.
- Colours are camera-shifted in the recording; hex comparisons were not used as pass/fail.
- Search typing inside the lookup was not exercised (not shown in the video).
