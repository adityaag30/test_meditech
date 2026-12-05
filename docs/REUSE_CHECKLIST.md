# Reuse-First Pre-flight Checklist

The mandatory check before writing ANY new file (component, hook,
service, model, migration, utility, endpoint).

**Sixty seconds is the budget.** Cheapest source first: grep this repo, then a
local `rl_components` clone, then GitHub — and only reach the last step for a
genuinely shared atom. This is a grep, not a research task; if it is turning
into one, you have found your answer (nothing similar exists) — build it.

## 1. Frontend atom? (component / hook / formatter)

- [ ] **Grep the tree first** — `frontend/components/common/`, `frontend/components/`,
      `frontend/lib/` for similar names AND similar behavior (a thing can exist
      under a different name). Open the closest atom and read its props before
      concluding "doesn't fit." Most duplication is a fork of something already
      in this repo, and this step costs a second.
- [ ] **Then rl_components** — only if the grep came up empty *and* the thing is a
      genuinely shared atom (chart, icon, SVG primitive, formatter, formula,
      validator). Prefer a clone in this project's *parent* directory; hit
      https://github.com/superover-googly/rl_components only when there is no
      clone. Copy just the needed file(s) in — never clone the repo into the
      project, never re-implement from scratch. App-specific glue that was never
      going upstream skips this step entirely.
- [ ] **Icons** — every SVG lives in `frontend/components/icons/`. A "new icon" is an
      addition there, never an inline `<svg>` in a component.
- [ ] **Almost fits?** → EXTEND with a variant prop (`size`, `variant`, `intent`, slot
      content). Forking a common atom is the #1 duplication source.

## 2. Backend logic? (service / helper / endpoint)

- [ ] **Grep `backend/app/services/`** — does an existing service already cover it?
- [ ] **Router-level helpers** — check `backend/app/api/` shared helpers
      (serialization, dependencies) before writing new ones.
- [ ] **Endpoint may already exist** — grep `backend/app/api/`; with the dev server
      running, `/api/openapi.json` lists public routes; operator routes remain hidden.
      Send credentials preemptively when auth is enabled (see `backend/README.md`).

## 3. Data storage? (model / migration / table / column)

- [ ] **Grep `backend/app/models/`** and check recent migrations
      (`ls backend/alembic/versions/ | tail -10`) — the column may already exist.
- [ ] **Almost every "I need a new table" is actually one of these:**

| Impulse | Correct move |
|---|---|
| "A table to track per-entity mute / hide / favourite / follow for the user" | Column on the matching sparse per-(user, entity) settings table. |
| "A table per kind/variant of an existing entity" | A `type` / `kind` discriminator value on the existing table (an extension table only for genuinely disjoint columns). |
| "A table for whether the user read / saw / dismissed X" | Extend the existing read-state / dismissal pattern — don't parallel it. |
| "A per-workspace on/off switch table" | Boolean column on the workspace/settings entity. |
| "A log of actions" | Row in the audit/log table with a new `action_type`. |
| "Extra info attached to a core record" | The record's existing sub-entity tables (attachments, tags, references) or a column. |
| "Per-user app preference" | Column on the user-settings table (structured JSON TEXT acceptable for grouped prefs). |

- [ ] **Rule of thumb** — rows sharing >80 % of columns = one table with a `type`
      discriminator, never a table per kind.

## 4. Verdict

- **REUSE** — use the existing thing as-is. No new file.
- **EXTEND** — add a prop / column / discriminator value to the existing thing.
- **BUILD NEW** — only with a written justification ("searched X, Y, Z; nothing
  fits because …"). Mention whether it's an rl_components upstream candidate.
- **Any verdict that establishes a domain fact or changes build/deploy** — update the
  owning doc in the **same change**, per `AGENTS.md`: a fact about one area goes in
  `docs/domain/<area>.md`, a global one in the `docs/DOMAIN_NOTES.md` index, a
  build/deploy change in `docs/DEPLOYMENT.md`. An EXTEND that adds a field or changes a
  **persisted/domain schema** — model, table, column, enum — counts. A change to the API
  contract alone does not: that is never hand-documented, it lives in the code's OpenAPI
  metadata. A gap you decided **not** to close goes in `docs/domain/KNOWN_GAPS.md`,
  never in a domain file.
