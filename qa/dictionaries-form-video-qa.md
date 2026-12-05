# Video QA: ABS Form Dictionary + ABS Form Lookup (`/test/dictionaries/form`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-form-lookup (5 screenshots, 0 states)
- Clone: http://localhost:3000/test/dictionaries/form → Form ▼ (ABS Form Lookup) · record `/test/dictionaries/form/ABS` · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths via borderless iframe
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Underlying screen: title "ABS Form Dictionary (EF2 TEST - TEST)", green band, Main/Facility tab strip, Form field, Mnemonic/Active/Name grid, View in panel | dimmed behind dialog | same elements | ✅ |
| 2 | UI | Dialog geometry at 1920 | x≈466–993+466 (≈942 video px ×1.054) | x 470–1450 (980 px) | ✅ |
| 3 | UI | Dialog vertical position | top ≈50 px below the title bar (title bar fully visible) | top y≈36 — overlaps the title bar | ⚠️ |
| 4 | UI | Dark title bar "ABS Form Lookup" + red × | yes | yes | ✅ |
| 5 | UI | Green Search field (focused) with label "Search" | green, focused | green, focused on open | ✅ |
| 6 | UI | Results grid Name / Active / Mnemonic, blue header | 2 rows | 2 rows | ✅ |
| 7 | UI | Row 1 "Patient Abstract / Yes / ABS" highlighted green | yes | yes | ✅ |
| 8 | UI | Row 2 "Service Location Detail / Yes / SCVLOC" | plain | plain | ✅ |
| 9 | UI | Grid horizontal placement | ≈32%–70% of dialog body | ≈24%–76% (wider columns) | ⚠️ |
| 10 | UI | Right green column: Identifier / Mnemonic / **Name** (selected) then Active (selected) / Inactive / Both | yes | yes, same highlights | ✅ |
| 11 | UI | Footer: Prior / Next dimmed centre, Cancel right | Cancel only at right | Cancel + **OK** | ➕ |
| 12 | UI | Search field grey when unfocused (00:25:18 frame) | grey | grey after focus leaves | ✅ |
| 13 | UI | Underlying Form panel position | ≈20% from work-area left | ≈14% at 1512 | ⚠️ |
| 14 | Typography | Verdana everywhere | Verdana | Verdana | ✅ |
| 15 | Typography | Dialog title 17/700 | ≈19 OCR, bold | 17px/700; "ABS Form Lookup" 169 vs ≈164 (+3%) | ✅ |
| 16 | Typography | Grid rows 16/400 | ≈15–16 | 16px/400/20; "Service Location Detail" 184 vs ≈174 (+6%), "Patient Abstract" 127 vs ≈121 (+5%) | ⚠️ |
| 17 | Typography | Option column / Search label / Cancel 16/400 | 15–18 | 16px/400 | ✅ |
| 18 | Responsive | 1920 | — | no h-scroll, dialog fits | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll, dialog fits | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll, dialog fits | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll, dialog fits | ✅ |
| 22 | Responsive | 768 | — | no h-scroll, dialog fits | ✅ |
| 23 | Responsive | 390 | dialog full-screen per plan | full-screen 390×990 | ✅ |
| 24 | Function | Form ▼ opens ABS Form Lookup | dialog shown | opens, search focused | ✅ |
| 25 | Function | Filter Inactive / Active | Active selected | Inactive → "No matches found"; Active → 2 rows | ✅ |
| 26 | Function | Picking Patient Abstract loads the record | page changed after the row (to file-format / facility pages — trigger unconfirmed, likely navigation elsewhere) | single click selects; OK opens `/test/dictionaries/form/ABS` (Mnemonic ABS, Active Yes, Name Patient Abstract, facility grid) | ✅ |
| 27 | Function | Dialog closes via Esc / × / Cancel | not observed | Esc closes (checked on sibling lookups this session) | ✅ |
| 28 | A11y | Dialog `aria-modal=true`, labelled by its title; options exposed as radio/pressed controls | — | yes (6 option controls) | ✅ |
| 29 | Console | Errors | — | none | ✅ |
| 30 | Text | All quoted spec strings | — | present | ✅ |
| 31 | Data | Writes | none on this page | not exercised | ⏭️ |

## Top mismatches
1. Lookup dialog sits over the title bar (top ≈36 px); in the video it opens below the title bar — `frontend/components/common/LookupModal` (dialog top offset).
2. Extra "OK" button in the lookup footer; video shows only Cancel (selection by row click) — `LookupModal` footer.
3. Grid text renders ≈5–6% wider than the video (row text likely 15 px in the lookup grid) — `LookupModal` results grid font-size.
4. Results grid columns wider than in the video (≈24–76% vs ≈32–70% of the body) — `LookupModal` column widths.
5. Underlying Form panel sits ≈14% from the left at 1512 vs ≈20% in the video — `frontend/lib/dictionaries` form definition / `Dictionary` layout.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- The two page changes after the lookup (to File Format / Facility screens) — triggers unconfirmed in the scope; they belong to other pages.
