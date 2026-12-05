# Video QA: ABS File Format Dictionary (`/test/dictionaries/[dictionary]` → `file-format`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/billing-info-administrative (6 screenshots, 0 states)
- Clone: http://localhost:3000/test/dictionaries/file-format (record checked: /test/dictionaries/file-format/837I) · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 23 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 2 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header "ABS File Format Dictionary (EF2 TEST - TEST)", Return To, More/Help/User/Close | present | present | ✅ |
| 2 | UI | Tab strip Main / Patient Class / Fields / Checks / Billing Info / Administrative / Clinical, centred | ≈710 px wide, tabs ≈95–110 px each | same tabs in order, Main selected; strip ≈580 px (tabs sized to text) | ⚠️ |
| 3 | UI | "File Format" framed panel with green ▼ field | present | present | ✅ |
| 4 | UI | Identity group Mnemonic / Active / Name | present | present | ✅ |
| 5 | UI | Program group File Program / Program Type / Period or Month / Num Period/Month / Allow Period/Month Override | present | present | ✅ |
| 6 | UI | Outbox Connection row | present | present | ✅ |
| 7 | UI | Field-map group Max Fatal Errors / Primary Field Map Type / Alt Field Map Type | present | present | ✅ |
| 8 | UI | Sort grid Sort Order / Sort Field with ▲/▼ arrows | arrows present | grid present, no ▲/▼ arrows | ⚠️ |
| 9 | UI | Facility / Active grid with ▲/▼ arrows | arrows present | grid present, no ▲/▼ arrows | ⚠️ |
| 10 | UI | Right sidebar items Summary / View (highlighted) / Report | 3 items | Summary (disabled) / View / **Edit** / Report | ➕ Edit item |
| 11 | UI | Summary item state | readable, greyish (#7a8483) | disabled #9bb48e | ⚠️ |
| 12 | UI | Bottom bar centred History (dim) | present (OCR "Thstory") | History disabled when empty; enabled once a record loads | ✅ |
| 13 | UI | File Format Lookup modal | not captured (page changed to `file-format-lookup`) | opens with 837I / AHCAIP / AHCAOP … | ✅ |
| 14 | UI | Loaded record content on non-Main tabs | not shown | Patient Class / Fields / Checks / Billing Info / Administrative / Clinical tabs render empty panels | ➕ empty panels (contents unknown in scope) |
| 15 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 16 | Typography | Title 17 px bold name | §1a | 17 px 700 | ✅ |
| 17 | Typography | Tabs 16 px | ≈16 px #2c3e5a-ish | 16 px 400 #2c3e5a; selected #e3e8ed | ✅ |
| 18 | Typography | Field labels 16 px blue | 16 px | 16 px 400 #1d3157 on #7096c8 | ✅ |
| 19 | Typography | Sidebar items 16 px | ≈14–15 px | 16 px | ✅ |
| 20 | Text | All quoted labels ("Num Penod/Month" OCR → "Num Period/Month" as shown in the screenshot) | as spec/screenshot | present | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 22 | Responsive | 1280 | — | ok | ✅ |
| 23 | Responsive | 1024 | — | ok | ✅ |
| 24 | Responsive | 768 | — | ok, modes menu | ✅ |
| 25 | Responsive | 390 | — | ok | ✅ |
| 26 | Function | File Format ▼ opens lookup | page → file-format-lookup | opens File Format Lookup | ✅ |
| 27 | Function | Selecting a lookup row loads the record | (implied) | double-click 837I → /file-format/837I, Main tab filled (ABS.CLAIM.837I, Claim, Month, 1, No, MCH.837.OUT, 0 …) | ✅ |
| 28 | Function | Tabs switch (aria-selected follows) | not observed | switch correctly | ✅ |
| 29 | Console | no errors | — | none | ✅ |
| 30 | Function | Summary / Report actions | not observed | not exercised | ⏭️ |
| 31 | Function | Facility "Active" column → `yes-o-no-o-all` popup | transition seen at 00:22:59, trigger unconfirmed | not exercised (no record rows in the empty state) | ⏭️ |
| 32 | Data | writes | none | — | ⏭️ read-only |

## Top mismatches
1. Sidebar shows an extra "Edit" action and "Summary" disabled; video lists Summary / View / Report only — per-dictionary action config in `frontend/components/Dictionary/`.
2. Sort and Facility grids lack the ▲/▼ scroll arrows — Dictionary grid sub-components.
3. Tab strip narrower than the recording (tabs sized to text, not fixed ≈100 px) — shared `frontend/components/common/Tabs`.
4. Non-Main tabs render empty panels for a loaded record (content not in the scope; logged for KNOWN_GAPS review).

## Not verified
- Summary / Report actions, Facility Active popup; pixel-exact geometry; `resize_window` not used (shared window, iframe used).
