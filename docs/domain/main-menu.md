# Main Menu — domain facts

- **Keywords:** `Main Menu`, `/test`, `MainMenuScreen`, `CascadeMenu layout="columns"`, `MenuColumns`,
  `menu_launches`, `Recent`, `Frequent`, `Back`, `Home`, `Subdivisions`, `session_contexts`,
  `him_departments`, `MIS Facility Lookup`, `HIM Department Lookup`, `/api/menu/launches`,
  `/api/session-context`, `/api/him-departments`, `MEDITECH Health Care Information System`
- **Last verified:** 2026-12-06
- **Reference app version verified against:** recordings s1–s9 (08/01/26)
- **Covers:** `/test` (page ids `main-menu-efs-test`, `jod-para-it3m`, `meditech-health-care-information-system`)

## Screen

- Title "Main Menu: EFS TEST (EF2 TEST - TEST) Job: PARA.IT3M"; context strip "Facility: <mnemonic>"
  (only once a facility is chosen), "HIM Dept: <mnemonic>", "Job: PARA.IT3M", session clock.
  Right rail Back / Home / Recent / Frequent; bottom bar "Subdivisions".
- Files: route `frontend/app/test/page.tsx` (server: resolves the tree), screen
  `frontend/components/MainMenu/`, tree + API keys/types `frontend/lib/mainMenu.ts`.

## Menu tree

- The tree is static product navigation config in `frontend/lib/mainMenu.ts` (`MAIN_MENU`). Each
  node `id` is its stable **item key** (launch log, Recent / Frequent, last-used highlight).
- Targets: `route` (app route) or `dictionary` (slug → `/test/dictionaries/<slug>`, only when
  `getDefinition(slug)` knows the screen; otherwise the row is shown aria-disabled — e.g. APG Version,
  DRG/CMG; `dictionaryMode: "edit"` appends `?mode=edit` — User Preferences opens in Edit, as
  recorded). Rows with no known target stay visible and aria-disabled; `submenu: true` rows draw the
  ▸ arrow without contents (Clinical, Ancillary, Info Systems, Registration,
  HIM Reports / System Management / Dictionaries, View Background Jobs).
- Observed lists: Abstracting/Case Mix (8; its System Management (3): System Status →
  `/test/abstracting-system-status`, Purge Submission Status (no screen), Dictionary Mass Edit →
  `/test/abs-dictionary-mass-edit-routine`; s4 16:47 / 19:08), Grouper Version Update (11, rule after Test Case Grouper),
  Other Vendor Encoder (1), Dictionaries (28, rule after Toolbox Parameters), Coding (24), Risk
  Adjustment Models (4), Health Information Management (10, rule before Reports), Medical Records
  Management → System Management (8) → Audit Trails and Reports (6).

## Layout and behaviour

- Rendered by the shared `CascadeMenu` with `layout="columns"` (`frontend/components/common/Menu/MenuColumns.tsx`):
  one column per open level, side by side, each **vertically centred on the canvas** (as recorded);
  when the cascade is wider than the canvas it scrolls horizontally to keep the newest column in
  view (s2 sixth column). Below 768 px the columns stack.
- Rows open their submenu on hover (s7) and on click; open path bold on green, hovered row bright
  green, the **last-used item** (newest launch) drawn bright green with its ancestors open on entry.
- Launching a row: POST the launch, the screen below the title bar dims with the row still
  highlighted (~350 ms), then the bare shell "MEDITECH Health Care Information System" over an
  empty #37455f workspace shows until the routine renders (`LaunchTransition.tsx`).
- Recent / Frequent replace the cascade with one column of launched items (top 10); Back returns
  to the cascade (or closes the last column); Home closes every column.

## Session prompt (s9)

- Shown in the workspace when `GET /api/session-context` says `configured: false` (first entry),
  when a routine is launched before the prompt was answered (the routine opens after OK), and from
  **Subdivisions**. Fields: * Facility (MIS Facility Lookup opens by itself), HIM Department (HIM
  Department Lookup; defaults to the chosen facility's HIM dept), Time Zone. Bottom bar: Restore
  Defaults (centre), Cancel / OK (right). OK → `PUT /api/session-context`.

## Data

- `menu_launches` (**growing**): user, item_key, launched_at; indexes (user_id, launched_at, id) and
  (user_id, item_key, launched_at). Recent / Frequent aggregate only the newest 500 launches
  (`USAGE_WINDOW` in `backend/app/services/main_menu_service.py`), limit ≤ 50.
- `him_departments` (bounded): SEFHIM "South East FL Acute HIM Dept", ZSEFHIM (inactive).
- `session_contexts` (bounded, one per user): facility, HIM department, time zone.
- Seed `backend/scripts/seeds/seed_main_menu.py`: departments + 261 launches over ~4 months
  (weekday working hours), newest = Hold Reason (the menu opens on Dictionaries, as `jod-para-it3m`).
  No session context is seeded, so the first visit shows the prompt.
