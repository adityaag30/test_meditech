# Video QA: Referral Source Dictionary (`/test/dictionaries/referral-source`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/referral-source-dictionary (1 screenshot, 2 states)
- Clone: http://localhost:3000/test/dictionaries/referral-source (View) and `/report` (Report) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths via borderless iframe
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Referral Source Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" (bold name + SEFHIM) | yes | yes | ✅ |
| 2 | UI | View: Referral Source label + long green lookup field with ▼ | x≈570–1044 CSS at 1920 | x 544–1049 at 1920 | ✅ |
| 3 | UI | View: Mnemonic / Active / Name table directly below | yes | yes | ✅ |
| 4 | UI | Right panel View / Report with highlight on the active mode | yes | yes | ✅ |
| 5 | UI | Report: centred criteria panel with Active (Yes/No/All horizontal) and Include (All/Selected/Range horizontal) | yes | yes, same horizontal radio rows | ✅ |
| 6 | UI | Selected "Yes" radio has green highlight | green cell behind Yes | plain radio dot | ⚠️ |
| 7 | UI | Referral Source list box with ▲/▼ scrollbar | scrollbar | no scrollbar; "+ ×" icons under list | ⚠️ |
| 8 | UI | From / Thru Mnemonic inputs | right of labels | yes | ✅ |
| 9 | UI | Format group Summary (selected) / Detail under the panel | yes | yes | ✅ |
| 10 | UI | OK bottom-right in report mode | yes | yes | ✅ |
| 11 | UI | Report bottom-bar left | empty | empty | ✅ |
| 12 | UI | Referral Source Lookup modal: title + red ×, green Search, "No matches found", Identifier / Mnemonic / **Name**, **Active** / Inactive / Both, Prior/Next dimmed, Cancel | yes | all present | ✅ |
| 13 | UI | Lookup footer | Cancel only | Cancel + disabled OK | ➕ |
| 14 | UI | Lookup position | below title bar | overlaps title bar (top ≈36 px) | ⚠️ |
| 15 | UI | "No matches found" spacing | ≈60 px below the Search field | ≈28 px below | ⚠️ |
| 16 | Typography | Verdana | Verdana | Verdana | ✅ |
| 17 | Typography | Title 17/700 width | ≈247 | 252 (+2%) | ✅ |
| 18 | Typography | Labels / radios 16/400 | ≈18–20 OCR (uniform scale per BUILD_PLAN) | 16px/400 | ✅ |
| 19 | Typography | Dialog title 17/700 | bold | 17px/700 | ✅ |
| 20 | Responsive | 1920 (View, Report) | — | no h-scroll | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll | ✅ |
| 24 | Responsive | 768 | — | no h-scroll | ✅ |
| 25 | Responsive | 390 | — | no h-scroll | ✅ |
| 26 | Function | Referral Source field opens the lookup; typed search → "No matches found" | yes | yes ("ZZ" → No matches found) | ✅ |
| 27 | Function | Lookup closes (× / Cancel) | closed | × closes | ✅ |
| 28 | Function | Report action → report criteria | yes | `/report`, Report highlighted | ✅ |
| 29 | Function | Return To / Close → main menu | page changed to main menu | both → `/test` | ✅ |
| 30 | Console | Errors | — | none | ✅ |
| 31 | Data | Records | none visible in the video (lookup showed No matches) | `GET /api/dictionaries/referral-source/entries` returns 0 items — the dictionary is empty in the seed, so the lookup can never list anything | ✅ (consistent with video; note for seeding) |
| 32 | Data | Run report (OK) | not observed | not exercised (write) | ⏭️ |

## Top mismatches
1. Lookup opens over the title bar and shows an extra OK button — `frontend/components/common/LookupModal`.
2. Report list box lacks its scrollbar; selected "Yes" radio not highlighted green — report criteria in `frontend/components/Dictionary/`.
3. "No matches found" sits closer to the Search field than in the video — `LookupModal` empty-state spacing.
4. Referral Source dictionary has no seeded entries (0 rows); consider seeding a few so the lookup is not permanently empty — backend seed for dictionary `referral-source`.

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- Running the report (write).
