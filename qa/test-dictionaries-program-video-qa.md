# Video QA: Program Dictionary (`/test/dictionaries/program`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/program-dictionary (6 screenshots, 3 states)
- Clone: http://localhost:3000/test/dictionaries/program/CLAIM%20CODE · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 30 Match · ❌ 2 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

Video px → CSS px: this s2 frame is shifted (app starts at video x≈55), CSS ≈ (video x − 55) × 1.053.

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Program Dictionary (EF2 TEST - TEST)" (no HIM Dept) + tiles | yes | yes | ✅ |
| 2 | UI | Green band "CLAIM CODE - Claim Code Information", Last Edit right | yes | yes | ✅ |
| 3 | UI | Tabs Main / States & Checks / Fields, centred; latter two dim | yes | yes (disabled) | ✅ |
| 4 | UI | Program box | ≈312→1153 | 308→1138 | ✅ |
| 5 | UI | Group 1 grid (Mnemonic…Program Type), label col to ≈769, right ≈1390 | yes | 308→765, right 1385 | ✅ |
| 6 | UI | Group 2 (View Only, Button Text) | yes | yes | ✅ |
| 7 | UI | "Program Source Information" header + 8 rows, wider block (≈305→1476) | yes | 308→1473 | ✅ |
| 8 | UI | Group 4 (Primary Field Map Type … Do Not Capitalize Field Values, continues below the fold) | yes | yes, same order | ✅ |
| 9 | UI | Form scrolls inside the canvas | own scrollbar | `main` overflow auto (871 > 844) | ✅ |
| 10 | UI | Action column View / Report; footer History centre, Cancel right | yes | yes | ✅ |
| 11 | UI | Program Lookup: Mnemonic / Active / Name, 20 rows 3M → OTHER DATA1, first green; Identifier / Mnemonic / Name and Active / Inactive / Both rails | yes | yes, rows identical | ✅ |
| 12 | UI | Lookup Mnemonic column shows full values ("APC GROUP", "CLAIM CODE", "HCPCS/CPT") | full | truncated ("APC GRO…", "CLAIM C…", "HCPCS/C…") | ❌ |
| 13 | UI | Lookup footer | Prior (dim) / Next + Cancel | + OK | ➕ |
| 14 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 15 | Typography | Title 17/700 "Program Dictionary" | ≈181 px | 186 px (+2.8%) | ✅ |
| 16 | Typography | Labels "Field Map Exception Code Member" | ≈270 px | 276 px (+2.2%) | ✅ |
| 17 | Typography | "Allow Rcr Accts with Posted Bills" | ≈253 px | 259 px (+2.4%) | ✅ |
| 18 | Typography | Value "BarAcct.Desktop.AbstractingEditReg.E" | ≈287 px | 306 px (+6.6%) | ⚠️ (camera skew likely) |
| 19 | Typography | Section header 16/400 navy | regular | 16/400 | ✅ |
| 20 | Typography | Tabs / buttons 16 px | 16 | 16 | ✅ |
| 21 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 22 | Responsive | 1440 | — | no h-scroll | ✅ |
| 23 | Responsive | 1280 | — | no h-scroll | ✅ |
| 24 | Responsive | 1024 | — | no h-scroll | ✅ |
| 25 | Responsive | 768 | panel → ☰ | panel hidden, modes menu | ✅ |
| 26 | Responsive | 390 | one column | no h-scroll | ✅ |
| 27 | Data | CLAIM CODE values (Yes, Claim Code Information, Standard, Claim Code, No, Claim Code, 4 BarAcct sources) | as listed | identical | ✅ |
| 28 | Data | Last Edit | 11/20/25 10:09 (EST) | 11/20/25 19:39 Asia/Calcutta = 09:09 EST | ❌ (1 h early) |
| 29 | Function | Program lookup opens from the Program field | 00:04:13 | opens | ✅ |
| 30 | Function | Pick CLAIM CODE (click + Enter) loads the record | 00:04:05 | `/program/CLAIM%20CODE` | ✅ |
| 31 | Function | Empty state: Program field green, footer buttons faint | yes | yes (History dimmed) | ✅ |
| 32 | A11y | Lookup button named "Look up Program"; tabs role=tab | — | yes | ✅ |
| 33 | A11y | Esc closes lookup (spec: closed by 00:04:16) | yes | yes (shared LookupModal, verified on APC) | ✅ |
| 34 | Console | Errors | — | none | ✅ |
| 35 | UI | Record band text "CLAIM CODE - Claim Code Information" size | ≈27 px video (≈20 CSS) | 16 px bold | ⚠️ |
| 36 | Function | ALL CODE record (`all-code-diagnosis-procedure-hcpcs-and-status`) | page change | not exercised (separate page id) | ⏭️ |
| 37 | Function | Return To / Close → main menu | trigger unconfirmed | not exercised | ⏭️ |
| 38 | Data | Writes | none | n/a | ⏭️ |

## Top mismatches
1. Lookup Mnemonic column truncates values — `frontend/components/common/LookupModal/LookupModal.tsx` (column sizing).
2. Last Edit 1 h early (seed timestamps use −4 h in winter) — dictionary seed.
3. Extra OK in the lookup footer — `LookupModal.tsx`.
4. Record band text smaller than the recording (16 px vs ≈20 px) — shared `ContextStrip` (applies to every dictionary; BUILD_PLAN fixes the strip at 16 px, so confirm before changing).

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
