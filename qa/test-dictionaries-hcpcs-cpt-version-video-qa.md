# Video QA: HCPCS/CPT Version Dictionary (`/test/dictionaries/[dictionary]` → `hcpcs-cpt-version`, record `20240101`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hcpcs-cpt-version-dictionary (7 screenshots, 1 state)
- Clone: http://localhost:3000/test/dictionaries/hcpcs-cpt-version → /20240101 → /20240101/history · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 25 Match · ❌ 1 Mismatch · ⚠️ 3 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header: Return To, "HCPCS/CPT Version Dictionary (EF2 TEST - TEST) HIM Dept: SEFHIM", More/Help/User/Close | present | present, same bold segments | ✅ |
| 2 | UI | Empty form: "HCPCS/CPT Version" field focused green with ▼; Mnemonic/Active/Name grid; Effective Date row | present (00:23:57) | present | ✅ |
| 3 | UI | Lookup modal position: opens below the version field (field still visible above the title bar) | top ≈ y 290 video (below field) | dialog top ≈ y 135 CSS, covers the version field | ⚠️ |
| 4 | UI | Lookup Search field | grey, unfocused | green, focused | ⚠️ |
| 5 | UI | Lookup grid: Mnemonic / Active / Name, 6 rows 20260101…20210101, first row green | full mnemonics "20260101" | rows correct, but Mnemonic column truncated to "202601…" and an empty grey column at right | ❌ |
| 6 | UI | Lookup right panel Identifier / Mnemonic (sel) / Name, Active (sel) / Inactive / Both; footer Cancel | present | present; footer also has Prior/Next and OK | ➕ OK button |
| 7 | UI | Record loaded: band "20240101 - January 1, 2024 Version" left, "Last Edit: 12/10/25 12:54" right | present (00:24:01) | present; time shown in local timezone (22:24 here) | ✅ |
| 8 | UI | Loaded form: version field grey with "20240101"; Mnemonic 20240101, Active Yes, Name January 1, 2024 Version; Effective Date 01/01/24 | present | identical values and layout | ✅ |
| 9 | UI | Bottom bar: History centre, Cancel right | present | present | ✅ |
| 10 | UI | History view: Activity / CMS System Status tabs, Dictionary History, Transaction/Current, Record list Main (green) / Identifiers, History grid row "12/10/25 … new Mt,Meditech …" | present (00:24:03) | present; Client shown as "MCWQBGC01EFL2" vs "E4GPWQBGC01EFL2" | ✅ |
| 11 | UI | CMS System Status view: queue grid Main/Mass/Prio/Retr, "Pending Transactions", "No Pending Transactions For This Dictionary Entry.", "No Custom Flags Exist", "Edit Controls Using Default Definition" | present (00:24:07) | present | ✅ |
| 12 | UI | CMS grid values | Prio pending "2", Retr "1" | Prio row "0 2 …", Retr "0 1" (values in Last Processed Sequence column) | ⚠️ column placement ambiguous in OCR |
| 13 | UI | Right column View highlighted / Report | present | present | ✅ |
| 14 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 15 | Typography | Title 17 px bold/regular segments | §1a | 17 px 700/400 | ✅ |
| 16 | Typography | Field label "HCPCS/CPT Version" | 16 px regular | 16 px 400 #1f2a38 | ✅ |
| 17 | Typography | Grid labels | 16 px blue | 16 px 400 #1d3157 on #7096c8 | ✅ |
| 18 | Typography | Record band text | 16 px bold dark green | bold, dark green | ✅ |
| 19 | Typography | Sidebar / bottom buttons 16 px | 16 px | 16 px | ✅ |
| 20 | Text | All quoted strings ("HCPCS/CPT Version Lookup", "January 1, 2026 Version" … "January 1, 2021 Version", "History" (OCR "Hishmry"), "Cancel", "Activity", "CMS System Status", "Identifiers") | as spec | present | ✅ |
| 21 | Responsive | 1440 (record page) | — | no h-scroll, nothing clipped | ✅ |
| 22 | Responsive | 1280 | — | ok | ✅ |
| 23 | Responsive | 1024 | — | ok | ✅ |
| 24 | Responsive | 768 | — | ok, modes menu | ✅ |
| 25 | Responsive | 390 | — | ok | ✅ |
| 26 | Function | Version ▼ opens lookup | opens | opens | ✅ |
| 27 | Function | Selecting 20240101 + OK loads the record | loads | loads (/hcpcs-cpt-version/20240101) | ✅ |
| 28 | Function | History button → Dictionary History (Activity tab) | shown | /20240101/history, Activity selected | ✅ |
| 29 | Function | CMS System Status tab | shown | switches | ✅ |
| 30 | Function | Close → main menu | navigates | not exercised (shared chrome) | ⏭️ |
| 31 | Console | no errors | — | none | ✅ |
| 32 | Data | writes | none observed | — | ⏭️ read-only |

## Top mismatches
1. Lookup grid truncates the Mnemonic column ("202601…") and leaves an empty grey column on the right; video shows full "20260101" — `frontend/components/common/LookupModal` column widths.
2. Lookup dialog is positioned higher and covers the version field; Search is focused green instead of grey — LookupModal placement/initial focus.
3. Lookup footer has an extra OK button — LookupModal.
4. Client id in history row seeded as "MCWQBGC01EFL2" vs "E4GPWQBGC01EFL2" — seed (likely deliberate de-identification).

## Not verified
- Close navigation; pixel-exact geometry (camera footage); `resize_window` not used (shared window, iframe used).
