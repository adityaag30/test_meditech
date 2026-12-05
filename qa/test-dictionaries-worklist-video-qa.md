# Video QA: ABS Worklist Dictionary (`/test/dictionaries/worklist`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-worklist-dictionary (1 screenshot, 1 state)
- Clone: http://localhost:3000/test/dictionaries/worklist (record `/.HCPCS%20DISCR`) · 2026-12-06 · Viewport 1920×990 (same-origin iframe, scaled into the 1512 px Chrome window)
- Result: ✅ 26 Match · ❌ 0 Mismatch · ⚠️ 7 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

Video px → CSS px: s2 framing, CSS = (video x − 45) × 1.052 (BUILD_PLAN §1a).

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "ABS Worklist Dictionary (EF2 TEST - TEST)" + tiles; empty green band | yes | yes | ✅ |
| 2 | UI | Tabs Main / Criteria / Group Fields centred, Main selected | all three same colour | Criteria / Group Fields disabled (greyed) | ⚠️ |
| 3 | UI | Worklist box with green dropdown | ≈465→932 | 453→919 | ✅ |
| 4 | UI | Grid Mnemonic/Active/Name, gap, Source…Suppress Viewed/Worked | 464→1360, label to 829 | 453→1347, label to 817 | ⚠️ (≈11 px left) |
| 5 | UI | "Use for Desktop" sub-grid (Coder, Sub File), left-aligned under the label column | 464→829 | 453→816 | ✅ |
| 6 | UI | Action rail View (highlighted) / Report | Report dimmed | Report full colour | ⚠️ |
| 7 | UI | Footer: disabled History centre + faint button right | yes | History dimmed; no right button until a record loads | ✅ |
| 8 | UI | ABS Worklist Lookup: Mnemonic / Active / Name / Source, 20 rows .ACCT CHCKS → DIVEST.IN, first green, Standard ×16 / User-Defined ×4 | yes | yes, identical | ✅ |
| 9 | UI | Lookup rails Identifier / Mnemonic / Name and Active / Inactive / Both, highlights on Mnemonic and Active | yes | yes | ✅ |
| 10 | UI | Lookup footer Next | enabled-looking | disabled | ⚠️ |
| 11 | UI | Lookup footer buttons | Next + Cancel | Prior / Next + Cancel + OK | ➕ |
| 12 | Typography | Verdana, loaded | Verdana | Verdana | ✅ |
| 13 | Typography | Title 17/700 "ABS Worklist Dictionary" | ≈223 px | 228 px (+2.2%) | ✅ |
| 14 | Typography | "Generate File Number" | ≈172 px | 176 px (+2.6%) | ✅ |
| 15 | Typography | "Suppress Viewed/Worked" | ≈198 px | 205 px (+3.5%) | ⚠️ |
| 16 | Typography | "Use for Desktop" header | ≈124 px | 129 px (+4%) | ⚠️ |
| 17 | Typography | "Worklist" label 16/400 | ≈18 px video | 16 px | ✅ |
| 18 | Typography | Tabs 16 px | 15–16 px | 16 px | ✅ |
| 19 | Responsive | 1920 | no h-scroll | 1920 | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll | ✅ |
| 21 | Responsive | 1280 | — | no h-scroll | ✅ |
| 22 | Responsive | 1024 | — | no h-scroll | ✅ |
| 23 | Responsive | 768 | panel → ☰ | panel hidden, modes menu | ✅ |
| 24 | Responsive | 390 | one column | no h-scroll | ✅ |
| 25 | Function | Worklist field opens ABS Worklist Lookup | 00:09:11 | opens | ✅ |
| 26 | Function | Pick .HCPCS DISCR → record `hcpcs-discr-hcpcs-discrepancy` | 00:09:27 | double-click opens `/worklist/.HCPCS%20DISCR` (Yes, HCPCS Discrepancy, Standard, None, Yes; Coder Yes, Sub File No) | ✅ |
| 27 | Function | Cancel / Esc closes lookup | closed by 00:09:25 | yes (shared LookupModal) | ✅ |
| 28 | A11y | Named lookup button, `role=tab` tabs | — | yes | ✅ |
| 29 | A11y | Lookup Mnemonic column (shared LookupModal truncation seen on APC / Program) | — | values here fit ("IGNORED/LATE EDITS" fits) | ✅ |
| 30 | Console | Errors | — | none | ✅ |
| 31 | Data | Record Last Edit for .HCPCS DISCR | not in this page's frames | 04/29/26 01:41 IST | ✅ (no reference) |
| 32 | UI | Empty-state green band | empty | empty | ✅ |
| 33 | UI | Label colour / value cells light grey | yes | yes | ✅ |
| 34 | A11y | Focus returns to Worklist field after lookup closes | — | not checked here (APC: focus lost on Esc) | ⚠️ |
| 35 | Function | Criteria / Group Fields tabs | not clicked | disabled | ⏭️ |
| 36 | Data | Writes | none | n/a | ⏭️ |

## Top mismatches
1. Extra OK button and disabled Next in the ABS Worklist Lookup footer — `frontend/components/common/LookupModal/LookupModal.tsx`.
2. Criteria / Group Fields tabs greyed although the recording draws them like Main — `frontend/components/Dictionary/TabForm.tsx` (disabled styling).
3. "Report" not dimmed in the empty state — `DictionaryChrome.tsx` / `ActionPanel`.
4. Form block ≈11 px left of the recording; two labels 3.5–4% wide.

## Not verified
- 1920 measured in a scaled same-origin iframe; responsive widths the same way.
- Whether the lookup has a second page (which would make the disabled Next a real mismatch) was not confirmed.
