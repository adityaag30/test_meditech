# Video QA: ABS User Preferences Dictionary (`/test/dictionaries/user-preferences`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/abs-user-preferences-dictionary (4 screenshots, 7 states — drawer-chat / drawer-hca = Person Lookup, drawer-1 = Confirmation; dropdown-outlook is browser noise, N/A)
- Clone: http://localhost:3000/test/dictionaries/user-preferences (`?mode=edit` to match the recording; record `/HBR4417?mode=edit`) · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 21 Match · ❌ 2 Mismatch · ⚠️ 5 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ABS User Preferences Dictionary (EF2 TEST - TEST)" + tiles | present | present | ✅ |
| 2 | UI | Rail mode on arrival | Edit highlighted | bare route opens in View; Edit highlighted only with `?mode=edit` | ⚠️ |
| 3 | UI | Tab strip Main / Coder Desktop / Submission Desktop / Statistical Desktop | Main outlined; others normal (#405165) | Main active; other three rendered disabled (rgb(142,154,168)) | ⚠️ |
| 4 | UI | Form panel: User green dropdown ▾ + Mnemonic / Active / Name read-only rows | panel ≈33% width at x≈600–1222 | same structure; ≈43% width at 1512 px | ✅ |
| 5 | UI | Right rail View / Edit / Report / Reset Users | present (Reset Users faint) | present (Reset Users faint) | ✅ |
| 6 | UI | Footer: faint History centre, faint Cancel/Save right | present | History faint; Cancel/Save appear once a user is loaded | ✅ |
| 7 | UI | Banner after a user is loaded | person name only ("Abad,Moristelle") | "HBR4417 - Bramwell,Hollis" + "Last Edit: 12/10/25 21:10" | ⚠️ |
| 8 | UI | Person Lookup: title, Search, Name / Mnemonic grid with info icons, first row green | 20 rows per page, Next + Filter + Remove Filter buttons | single long scrolling list; Prior/Next disabled; no Filter / Remove Filter | ❌ |
| 9 | UI | Person Lookup right column | All / Provider, then Identifier / Mnemonic / Name / Phone (All + Name selected) | Identifier / Mnemonic / Name only | ⚠️ |
| 10 | UI | Person Lookup detail block under the grid (Other First Name, Other Last Name, Phone, Is User a Provider) | present | missing | 🚫 |
| 11 | UI | Confirmation dialog "Changes will not be saved." / "Exit anyway?" with Yes (green) / No | present | identical text, ? icon, Yes / No | ✅ |
| 12 | Typography | Verdana loaded and used everywhere | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 13 | Typography | Title | 17 px bold | 17px / 700 / 22px | ✅ |
| 14 | Typography | Tabs | ≈16 px | 16px / 400 / 20px | ✅ |
| 15 | Typography | Field labels (User, Mnemonic, Active, Name) | ≈16 px, #353e4b | 16px / 400 / 20px rgb(31,42,56) | ✅ |
| 16 | Typography | Rail + footer | 16 px | 16px / 400 / 20px | ✅ |
| 17 | Text | All spec strings | per spec | present (person names are the fictional seed set) | ✅ |
| 18 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 19 | Responsive | 1440 | — | no h-scroll | ✅ |
| 20 | Responsive | 1280 | — | no h-scroll | ✅ |
| 21 | Responsive | 1024 | — | no h-scroll | ✅ |
| 22 | Responsive | 768 | — | no h-scroll | ✅ |
| 23 | Responsive | 390 | — | no h-scroll | ✅ |
| 24 | Function | User ▾ → Person Lookup; Esc / Cancel closes | lookup opened 4×, closed via Cancel | opens from ▾; closes | ✅ |
| 25 | Function | Pick the recorded person (mnemonic KTE3659) → form filled (Mnemonic, Active Yes, Name, banner) | form filled | Error "User KTE3659 not found" — only some lookup persons have a user-preferences entry (e.g. KTE3659 has none) | ❌ |
| 26 | Function | Pick a person that has an entry (HBR4417) → form filled, Cancel/Save shown | — | loads /HBR4417?mode=edit with Mnemonic, Active Yes, Name | ✅ |
| 27 | Function | Close tile while editing → Confirmation; Yes → Main Menu | Confirmation, then main-menu-efs-test | Confirmation; Yes → /test | ✅ |
| 28 | Function | Lookup opens on field focus | opened with field focused | ▾ button only | ⚠️ |
| 29 | A11y / Console | Named controls, dialogs focus first button; no console errors | — | yes / none | ✅ |
| 30 | Data | Save preferences | not observed | not exercised (shared seed) | ⏭️ |
| 31 | Function | Other tabs, Report, Reset Users | not observed | not exercised | ⏭️ |
| 32 | Function | Person Lookup Next / Filter paging | Next enabled | not exercisable (no paging) | ⏭️ |

## Top mismatches
1. Picking the person shown in the recording (KTE3659) raises "User KTE3659 not found": the Person Lookup lists every person but only some have a user-preferences entry. Seed an entry for the recorded person, or let Edit create one on pick (as the recording implies). Likely `backend` seed for `user-preferences` and the lookup-pick handler in the dictionary page.
2. Person Lookup lacks the recorded paging (20 rows, Next / Filter / Remove Filter), the All/Provider + Phone search modes, and the detail block (Other First/Last Name, Phone, Is User a Provider). `frontend/components/common/LookupModal` person variant.
3. Banner after load shows "mnemonic - name" + Last Edit; the recording shows only the name.
4. Bare route opens in View mode; the recording arrives in Edit.
5. Coder/Submission/Statistical Desktop tabs render disabled.

## Not verified
- Pixel comparison at 1920×990 (window not resized).
- Save not exercised to keep the seed as recorded.
