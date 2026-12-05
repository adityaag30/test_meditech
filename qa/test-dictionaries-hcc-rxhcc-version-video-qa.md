# Video QA: HCC/RxHCC Version Dictionary (`/test/dictionaries/hcc-rxhcc-version`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hcc-rxhcc-version-dictionary (2 screenshots, 2 states — both the same version lookup)
- Clone: http://localhost:3000/test/dictionaries/hcc-rxhcc-version and `/report` · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "HCC/RxHCC Version Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Empty green band | empty | empty | ✅ |
| 3 | UI | Version lookup field (framed label box + green focused input with ▾) | present | present | ✅ |
| 4 | UI | Blue-label grid Mnemonic / Active / Name | present | present | ✅ |
| 5 | UI | Effective Date / HCC Model Category Version pair | present | present | ✅ |
| 6 | UI | HCC Hierarchy panel with 3 stepped, indented lists (HCC Category / Parent Code / Child Code) | 3 stepped lists, each with ▲▼ scroll control at right | 3 stepped lists; no scroll controls | ⚠️ |
| 7 | UI | Right panel View / Report, current mode highlighted | View highlighted / Report highlighted | same | ✅ |
| 8 | UI | Bottom bar faint History (view) / OK (report) | present | present | ✅ |
| 9 | UI | Report form: Include (All/Selected/Range), Active (Yes/No/All), HCC/RxHCC Version list, From/Thru Mnemonic, Format Summary/Detail | column at ≈40–64% of app width; list with 5 row lines + ▲▼ | same controls & defaults (All / Yes / Summary); column at ≈31–62%; list plain grey box without row lines / arrows | ⚠️ |
| 10 | UI | HCC/RxHCC Version Lookup layout (Search, grid, Identifier/Mnemonic/Name + Active/Inactive/Both, Prior/Next/Cancel) | present, Mnemonic + Active selected | present, Mnemonic + Active selected (plus OK) | ✅ |
| 11 | Text | Lookup content with empty search | "No matches found" (dictionary empty in the recording) | lists 3 seeded versions (2024–2026 CMS-HCC V28 / RxHCC V08) | ⚠️ |
| 12 | Typography | Verdana loaded and used everywhere | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 13 | Typography | Title | 17 px bold | 17px / 700 / 22px | ✅ |
| 14 | Typography | Field label "HCC/RxHCC Version" | ≈16 px | 16px / 400 / 20px rgb(31,42,56) | ✅ |
| 15 | Typography | Blue labels (Mnemonic, Effective Date, HCC Model Category Version) | #273f65 on blue | rgb(29,49,87) on rgb(112,150,200), 16px | ✅ |
| 16 | Typography | Hierarchy list headers | ≈16 px regular | 16px / 400 / 19px | ✅ |
| 17 | Typography | Panel links / footer | 16 px | 16px / 400 / 20px | ✅ |
| 18 | Text | All spec strings | per spec | present | ✅ |
| 19 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 20 | Responsive | 1440 | — | no h-scroll | ✅ |
| 21 | Responsive | 1280 | — | no h-scroll | ✅ |
| 22 | Responsive | 1024 | — | no h-scroll | ✅ |
| 23 | Responsive | 768 | — | no h-scroll | ✅ |
| 24 | Responsive | 390 | — | no h-scroll | ✅ |
| 25 | Function | Version field → HCC/RxHCC Version Lookup; Esc / Cancel closes | lookup opened, closed by 00:31:13 | opens from ▾ button; Esc closes | ✅ |
| 26 | Function | Version field click alone opens lookup | lookup opened with field focused | field click only focuses; ▾ opens | ⚠️ |
| 27 | Function | Report → report form | shown at 00:31:15 | /report form | ✅ |
| 28 | Function | Close tile → main menu | → main-menu-efs-test | Close link href /test | ✅ |
| 29 | A11y / Console | Named controls, dialog focus; no console errors | — | yes / none | ✅ |
| 30 | Data | Report OK run | not observed | not exercised | ⏭️ |
| 31 | Function | More / Help / User / Return To | none observed | not clicked | ⏭️ |

## Top mismatches
1. Version lookup lists 3 seeded versions; the recording showed an empty dictionary ("No matches found"). Seed choice vs. recording — decide whether to keep (record in `docs/domain/KNOWN_GAPS.md` or the dictionaries domain file).
2. HCC Hierarchy lists and the report-form Version list lack the recorded ▲▼ scroll controls / row lines (shared dictionary list component).
3. Report criteria column sits further left than recorded (≈31% vs ≈40% start).
4. Lookup opens only from the ▾ button, not when the field is focused/clicked.

## Not verified
- Pixel comparison at 1920×990 (window not resized).
- Report run not exercised.
