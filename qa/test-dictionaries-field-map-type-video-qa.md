# Video QA: Field Map Type Dictionary (`/test/dictionaries/field-map-type`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/field-map-type (1 screenshot, 0 states); lookup compared with pages/mis-field-map-type-lookup (00:20:33 3-column variant)
- Clone: http://localhost:3000/test/dictionaries/field-map-type · 2026-12-06 · Viewport 1920×990 (same-origin iframe; window not resized)
- Result: ✅ 24 Match · ❌ 0 Mismatch · ⚠️ 1 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Field Map Type Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM" | bold name + SEFHIM | same, 700 segments | ✅ |
| 2 | UI | Empty green title band | empty | empty | ✅ |
| 3 | UI | Field Map Type selector in a light box, centred (x≈605–1180) | green bar with arrow | label + field, x≈617 start, lookup button | ✅ |
| 4 | UI | Mnemonic / Active / Name grid, blue labels, value cells to x≈1200 | present | present, labels 89 px, x 617 | ✅ |
| 5 | UI | Source / Allow Multiple Maps per Dictionary block, narrower (≈287 px) | present | 285 px | ✅ |
| 6 | UI | Right panel View (light row) / Report / Initialize | present | present; Initialize disabled-dim | ✅ |
| 7 | UI | Footer with faint History (centre) / Cancel (right) | faint buttons | disabled History; no Cancel in empty state | ✅ |
| 8 | UI | Selector bar green when empty | bright green | focused input on load (green) | ✅ |
| 9 | UI | Lookup modal: title "MIS Field Map Type Lookup" + red close, Search, Name/Active/Mnemonic table with 9 types (first green), Identifier/Mnemonic/Name + Active/Inactive/Both column (Name, Active selected), Prior/Next dim | present | identical rows/highlights | ✅ |
| 10 | UI | Lookup footer | Cancel only (single-select) | Cancel + OK | ➕ |
| 11 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 12 | Typography | Title 17 px / 22 lh | 17 | 17/22 | ✅ |
| 13 | Typography | Labels 16 px | ≈16–17 | 16/20 #1f2a38, blue labels #1d3157 | ✅ |
| 14 | Typography | Sidebar 16 px | ≈15–16 | 16/20 | ✅ |
| 15 | Typography | Modal title bold 17 px | bold | 17/700 | ✅ |
| 16 | Responsive | 1440 | — | no h-scroll | ✅ |
| 17 | Responsive | 1280 | — | no h-scroll | ✅ |
| 18 | Responsive | 1024 | — | no h-scroll | ✅ |
| 19 | Responsive | 768 | — | no h-scroll, panel → menu | ✅ |
| 20 | Responsive | 390 | — | no h-scroll, menu | ✅ |
| 21 | Function | Arrow → MIS Field Map Type Lookup | opened | opens, focus in Search | ✅ |
| 22 | Function | Pick "Authorization" → record shown | record "Authorization" (dropped frame 00:20:36) | navigates to `/field-map-type/Authorization`: Mnemonic Authorization, Active Yes, Source Standard, Allow Multiple Yes | ✅ |
| 23 | Text | Spec strings | — | all present | ✅ |
| 24 | A11y | Lookup button "Look up Field Map Type"; dialog role | — | correct | ✅ |
| 25 | A11y | Return To / User names | — | "EReturn To" / "HBUser" | ⚠️ |
| 26 | Function | Report / Initialize | none observed | not exercised | ⏭️ |
| 27 | Console | errors | — | not reliably captured (iframe) | ⏭️ |

## Top mismatches
1. Lookup shows an "OK" button; the recording's single-select lookup has only Cancel: `frontend/components/common/LookupModal` (shared with every lookup).
2. Accessible names "EReturn To" / "HBUser" include decorative text: `frontend/components/TitleBar`.

## Not verified
- Report / Initialize, console errors.
- Window not resized; widths measured in a same-origin iframe.
