# AGENTS.md

Canonical agent instructions — `CLAUDE.md` just imports this file; add or change
rules here.

> **Detailed references** (read on demand, not every session):
> - [`docs/DOMAIN_NOTES.md`](docs/DOMAIN_NOTES.md) — the **domain index** (hard cap 150
>   lines): reference app, deliberate deviations, growing vs. bounded tables, brand
>   tokens, and a surface→file table into [`docs/domain/`](docs/domain/README.md), where
>   the detail lives. **Single source of domain truth** — record each fact in the file
>   that owns that area, per *Documentation Ownership* below.
> - [`docs/domain/KNOWN_GAPS.md`](docs/domain/KNOWN_GAPS.md) — what is *not* built. Gaps
>   never live in a domain file: a truth doc that contains a backlog invites the next
>   agent to implement a documented gap as if it were spec.
> - The public API contract is the **live OpenAPI** — `/api/openapi.json` (Swagger UI at
>   `/api/docs`), generated from code. Keep endpoint metadata rich per the
>   *OpenAPI documentation* section below; there is no separate API doc to maintain.
>   Operator routes stay hidden from OpenAPI. When auth is enabled, send credentials
>   on the first request (see `backend/README.md`); no browser challenge is sent.
> - [`docs/REUSE_CHECKLIST.md`](docs/REUSE_CHECKLIST.md) — mandatory 60-second
>   pre-flight before creating any new file.
> - [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Docker build & deployment.
> - [`docs/MCP_SCHEMA_REFERENCE.md`](docs/MCP_SCHEMA_REFERENCE.md) — the MCP
>   tool / API contract source of truth (distinct from the live OpenAPI web-API
>   contract). Populated by `/schema-intake`; consult before defining any schema.

<!-- app-output-policy:start -->
## Public app output and seed data (MANDATORY)

Read [docs/APP_OUTPUT_AND_SEED_DATA.md](docs/APP_OUTPUT_AND_SEED_DATA.md) before
UI/API copy, seed-data work, or app-readiness verification. This shared policy
applies to every framework and must survive framework overlays.

- The running app must never reveal it is a reproduction. This covers UI text,
  tooltips, aria text, toasts, errors, page titles, API paths/tags/summaries/descriptions,
  field names/values, table/column names, enums, storage/cookie keys, served filenames
  and MCP names. Name new surfaces by their product meaning.
- Do not describe the implementation or its data as clone, mock, stub, fake, dummy,
  demo, sandbox, simulated, synthetic, seeded, placeholder, prototype/POC, harness,
  grader, rl/RL env, "the reference", "captured", "this environment", "this build"
  or "out of scope". Legitimate product vocabulary is fine: a product's own demo,
  simulator or pay stub. This is a contextual rule, not a keyword ban.
- CSync's `eval_awareness` check reads the source as well as what is served: comments,
  names, strings, file names. When the product itself really uses such wording (a Clone
  or Duplicate feature that says "The clone was created"), exempt it where it is written:
  `// @csync-ignore <reason>` on that line or alone on the line above, or
  `@csync-ignore-file <reason>` within a file's first 10 lines. The reason is mandatory
  (at least 10 characters) and every exemption is listed in the check's output. Use it
  only for real product vocabulary the app needs. Never use it to silence wording that
  describes the app as a reproduction: reword that instead.
- If a feature is unavailable, use truthful product wording or omit the explanation;
  keep gap/source/deviation notes in `docs/` only. Never imply an action succeeded
  when it did not. Examples: "Mock contacts" → "Contacts"; "Out of scope for this
  demo" → "Export is unavailable"; a new `/mock/customers` path → `/customers`.
- Every app needs a favicon, app icons and a title for every page.
- Preserve internal app/repo identifiers and operational API contracts. Escape product
  names for the target syntax. Verify real UI/accessibility/API output and workflows.
- Seed coherent fictional personas/organizations and realistic, varied histories with
  valid relations and dates. No real-person identities, placeholder names, repeated
  numbered records, example.com emails, placeholder.email, `.local` or `.clone.test`.
- Use an approved controlled non-delivering domain; otherwise use a coherent reserved
  `.invalid` domain and record the limitation. Never invent a live contact address or
  send mail/SMS/payments during seed validation. The empty starter is not product data.

<!-- app-output-policy:end -->

## Project

A pixel-perfect, full-stack **1:1 clone** of a reference application (named in
`docs/DOMAIN_NOTES.md`). The output must be indistinguishable from the reference in
look and behavior.

Deployment context that calibrates every rule below:

- **Single user, no auth** — the signed-in user is the row matching `current_user_id`
  in `backend/app/config.py` (default `1`). Skip auth, tenancy, and multi-user
  isolation machinery — impossible with one user. Still wrap each mutation in an
  ordinary DB transaction (commit/rollback as a unit); the DB serializes concurrent
  writes, so don't add bespoke application-level locking on top.
- **Real data volume** — the DB can grow to ~5 GB. Perf target **<300 ms on a fully
  seeded DB**: N+1 queries, missing eager loads, and missing indexes on growing tables
  matter — every FK and filtered/sorted column on a growing table gets
  `index=True`. Don't paginate or cache small bounded catalogs.
- **Grader-visible** — an external grader parses `/api/openapi.json` and exercises
  endpoints, so the OpenAPI documentation rules below are non-negotiable.
- No production-deploy paranoia — each image is built fresh; no zero-downtime
  upgrades, no backward-compatibility shims.

## Tech Stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS, SWR for all API
  calls, pnpm.
- **Backend:** Python 3.13+, FastAPI, SQLite, SQLAlchemy, Alembic, uv.

## Reusable Components Library

Shared library of reusable RL components, hooks, utilities, and patterns:
**https://github.com/superover-googly/rl_components**

Before building anything plausibly reusable — components, charts, icons, SVG
primitives, formulas, hooks, formatters, validators, schemas — check for an
existing implementation, **cheapest source first**:

1. **This repo** — grep `frontend/components/`, `frontend/lib/`,
   `backend/app/services/`. Most duplication is a fork of something already
   here, and this costs a second.
2. **A local `rl_components` clone** in this project's *parent* directory, if one
   exists (pull it first).
3. **`rl_components` on GitHub** — only when steps 1–2 found nothing *and* the
   thing is a genuinely new shared atom (a chart, icon, formatter, formula,
   validator). Skip the network hop for app-specific glue that was never going
   to be upstream.

Match or near-match → copy just that file (plus direct deps) into
`frontend/components/` and adapt the copy, telling the user which source file
you started from. No match → build locally and mention whether it's an upstream
candidate.

Never clone the whole repo into this project, and never modify `rl_components`
itself — all changes happen in this repo's copies.

## Architecture & API Protocol

### Import-safe startup

Configuration reads must not construct the application or run migrations.
Keep `app.create_app` lazy and `app.runtime_config` independent of app/database
imports. Preserve required early SQLite-driver and frozen-clock ordering.
Commands that need initialization must request it explicitly. Keep
`backend/tests/test_app_import.py` passing; see `docs/DEPLOYMENT.md` for the flow.

We reverse-engineer the reference app's APIs as-is:

1. **Network mirroring** — given a reference network call, reproduce the **path**,
   **request body**, and **response structure** exactly 1:1. SQLAlchemy models must
   match response shapes exactly.
2. **Only allowed deviation:** all backend routes are prefixed with `/api`
   (e.g. `/api/v1/endpoint`).
3. **Docs-first** — if the reference app has public API docs (see
   `docs/DOMAIN_NOTES.md`), read the matching section before building or changing an
   endpoint: semantics, validation bounds, pagination, and error cases (404 missing,
   409 conflict, 422 invalid). Adapt to single-user/no-auth — skip auth-token,
   permission-scope, multi-tenant, and rate-limit machinery. When official docs and a
   provided capture disagree, **the capture wins**.
4. **Schema-first** — define Pydantic request/response schemas before logic. Organize
   endpoints with `APIRouter`.
5. **Never guess API structure** — always work from specifications or captures.

### OpenAPI documentation (grader-visible — STRICTLY ENFORCED)

- **App** (`main.py`): `OPENAPI_TAGS` (name + description per router group) passed to
  `FastAPI(openapi_tags=...)`; rich markdown app `description`.
- **Every endpoint:** `summary`, markdown `description`, `response_description`, and
  `responses={...}` documenting all status codes with error models.
- **Every Pydantic field:** `Field(description=..., examples=[...])` plus validation
  constraints (`min_length` / `max_length` / `ge` / `le`) where applicable.
- **Every `Query(...)`:** `description` covering valid values and default behavior.

## Schema Source of Truth (STRICTLY ENFORCED)

Before defining or changing ANY schema — Pydantic model, SQLAlchemy model,
TypeScript interface, or MCP tool — consult
[`docs/MCP_SCHEMA_REFERENCE.md`](docs/MCP_SCHEMA_REFERENCE.md). It is the single
source of truth for this app's eventual **MCP tool / API contract**, captured
before the backend schema is finalized so the two stay aligned instead of needing
brittle adapters later.

Precedence is **FIDELITY-FIRST**:

1. The web API still mirrors the reference network traffic 1:1 (see *Architecture
   & API Protocol* above) — that rule is unchanged.
2. When the golden MCP contract differs from the reference shape, **do not change
   the web API**. Record the delta in that doc's *Conflicts* table and implement
   it as a single, tested adapter there.
3. Where the reference does not force a choice (field names, enum values, units,
   id/timestamp formats), pick the value that matches the golden contract so the
   adapter surface stays minimal.
4. If the doc's **Status** is `pending-intake` or `none`, there is no contract to
   honor yet — build exactly as today (reverse-engineer as-is) and run the
   `/schema-intake` command to populate it before starting the MCP layer.

## Frontend Conventions (STRICTLY ENFORCED)

- **SWR for every API call** — use `fetcher` / `mutationFetcher` (and the PUT/PATCH/
  DELETE variants) from [`frontend/lib/fetcher.ts`](frontend/lib/fetcher.ts). **Never
  a raw `fetch()` in a component.** After a mutation, revalidate dependent keys with
  `mutate` — watch fan-out (one mutation often touches list + detail + counters).
- **`/api` relative paths only** — a rewrite proxies `/api` to the backend in dev and
  production. Never hardcode `localhost` URLs, never re-engineer the proxy, **never
  modify `next.config.mjs`**.
- **Styling:** Tailwind classes; arbitrary values (`h-[54px]`) are expected to match
  the reference exactly. Use valid cursor states. Use Google Material fonts to match
  reference typography.
- **Components:** PascalCase folder per component (`TicketCard/TicketCard.tsx` +
  `index.ts`). Abstract repeating patterns into `components/common/` immediately. Utilities
  camelCase (`formatDate.ts`).
- **Timestamps:** backend stores UTC; the UI always renders the **user's local
  timezone**. Parse with `new Date(iso)`, format with the `toLocaleString()` family.
  Never `getUTC*()` / `.toISOString()` for display; never show `Z` / `UTC` / `+00:00`
  in a user-visible label.

## Accessibility — respect the a11y tree (STRICTLY ENFORCED)

Pixel-perfect is not enough: every FE change must also produce a correct
**accessibility tree**. A11y defects are fidelity failures on par with visual
mismatches.

- **Semantic HTML first:** `<button>` for actions, `<a href>` for navigation,
  landmarks (`<nav>/<main>/<header>/<footer>`), real `<label>` for every control,
  `<h1>–<h6>` in order. **Never a `<div>`/`<span>` + `onClick`** — if unavoidable, it
  needs `role`, `tabIndex={0}`, and Enter/Space handlers (last resort).
- **Accessible names everywhere:** icon-only buttons need `aria-label`; meaningful
  images need descriptive `alt`, decorative ones `alt=""`.
- **ARIA to fill gaps, never to fight the DOM:** keep dynamic state bound and in sync
  (`aria-expanded`, `aria-selected`, `aria-checked`, `aria-current`, `aria-hidden`);
  announce async changes via `aria-live`.
- **Keyboard & focus:** everything mouse-operable must work by keyboard alone; never a
  positive `tabIndex`; visible focus indicator always (no `outline: none` without a
  `:focus-visible` replacement); modals trap focus, restore it on close, close on `Esc`.
- **Forms:** `<label htmlFor>` on every input; errors via `aria-invalid` +
  `aria-describedby`. **Color & motion:** contrast ≥ 4.5:1, never state by color
  alone, honor `prefers-reduced-motion`.
- `eslint-plugin-jsx-a11y` warnings (in Next.js's lint preset) are real defects —
  **fix them, never suppress**.
- **Verify:** everything above is a requirement on the code you write — meet it
  as you write it. The *browser* check (accessibility snapshot via Playwright
  `browser_snapshot` or the DevTools Accessibility pane, plus a keyboard pass) is
  Tier 3 in *Validation*: on request or at a milestone, not after every edit.

## Keyboard shortcuts — record every one in `keyboards.json` (STRICTLY ENFORCED)

`keyboards.json` at the repo root records every keyboard shortcut the real product
has, and what this environment did about each. csync's `keyboard_shortcuts` check
reads it, looks for each claim in the source, and **fails the build** on any gap.
[`keyboards.schema.json`](keyboards.schema.json) describes every field.

```json
{
  "rl": "rl_monday",
  "product": "monday.com",
  "shortcuts": [
    { "keys": "mod+k",       "action": "open search", "implemented": true },
    { "keys": "mod+shift+n", "action": "new board",   "implemented": false,
      "reason": "Board creation is unavailable" }
  ]
}
```

- **`rl`** is this repository's name. The generator fills it in — leave it alone. It
  is the stable identity tools key on, and unlike `project_name` it is unique:
  several environments ship `project_name: rl_irctc`.
- **`product`** is the real product, written as you would search for it. The
  generator seeds it from the display name; **correct it** to what the product's own
  documentation calls itself (`Monday` → `monday.com`). It is what the documented
  shortcut reference is looked up and cached under, so a wrong value is shared with
  every environment cloning the same product.

### The rule

**Implement a shortcut, add its entry in the same change.** Not afterwards — the file
is how anyone else learns the shortcut exists, and a binding nobody recorded is
indistinguishable from an accident. Removing a binding means removing or re-marking
its entry: a stale `"implemented": true` fails exactly like a missing implementation.

**Leaving a shortcut out is allowed; leaving it out silently is not.** Set
`"implemented": false` and write a real `reason`. "Board creation is unavailable" is a reason; an empty string is not.

Everything the check reports **fails**, because there is always a way out that is not
a lie — implement it, or declare it with a reason. What it refuses to accept is
silence: a shortcut the product documents that nobody has had an opinion about, or
one the code binds that nobody wrote down.

- **`keys`** uses `mod` for the portable modifier, which is what
  `(e.metaKey || e.ctrlKey)` implements. `Cmd+K`, `⌘K` and `mod+k` compare equal, so
  write it however the product's documentation writes it.
- **Do not declare incidental key handling.** `Esc` closing a modal and arrow keys
  moving a cursor are required by *Accessibility* above and are not product
  shortcuts. Declare one only if the product documents it as a shortcut.

## Backend Conventions

- Current user = `current_user_id` from `backend/app/config.py`; a `/api/users/me`-style
  endpoint returns that row.
- Business logic in `backend/app/services/`; routers thin, grouped per domain.

## Performance & Scale (STRICTLY ENFORCED)

Build every feature as if the DB will grow 100× — the volume target is in *Project*
above. Pixel-perfect is not enough if the app crawls on a fully seeded DB. For every
growing data path, first check whether pagination or incremental loading fits cleanly;
if it can't, make the query/index strategy explicit instead.

- **Bound every growing collection.** Cursor/keyset pagination for large or
  fast-changing sets; offset only for small/admin lists where deep offsets are fine.
  A paginated endpoint needs a stable deterministic sort, a hard max page size, and
  `X-Total-Count` / `has_more` / next-cursor metadata when the UI navigates.
- **If pagination doesn't fit, name what replaces it** — top-N/recent limits,
  server-side filter/search, aggregate endpoints, lazy detail fetches, or a domain
  bound. Silence is not a strategy.
- **Index before you rely on it.** Every FK and every filtered/sorted/joined column on
  a growing table gets `index=True`; order composite indexes equality-first, then
  range/sort. Prefer covering indexes when a list reads only a few fields.
- **Avoid index-defeating predicates** on large tables — `ILIKE '%x%'`, `LOWER(col)`,
  casts, wide `OR`, functions on indexed columns. Use a normalized column or FTS when
  substring/case-insensitive search is genuinely required.
- **No unbounded terminators** — `.all()`, `.fetchall()`, `.scalars().all()` on a query
  that can grow needs pagination, a hard cap, a domain bound, or a deliberate
  export-style path.
- **No request-time `COUNT(*)`** on a growing table unless the exact total is required;
  prefer cached, approximate, delayed, or opt-in totals.
- **Kill N+1s** with `selectinload` / `joinedload` / batched lookups / explicit joins.
  Return only the fields the UI uses — keep wide TEXT/JSON columns out of list
  projections.
- **Frontend:** send pagination/filter/sort/search params to the backend; never fetch a
  full growing table just to slice, filter, or sort it in the browser. SWR keys include
  every query param. Virtualize long lists. Fetch detail only when a row opens.
- **Verify:** choosing and stating the strategy (pagination, bound, index) is part
  of writing the code. *Proving* it — seeded volume, `EXPLAIN`, query logs, rows
  scanned, response bytes, render cost, query count — is Tier 3 in *Validation*:
  on request or at a milestone. Until it is proven, name the strategy you chose
  and say it is unproven.

The `perf-audit` skill sweeps the repo for violations and writes a fix-ready
report. It is a Tier 3 sweep — run it when asked, not per change.

## Data Integrity (STRICTLY ENFORCED)

Everything a user sees or acts on comes from the database. A surface that looks right
but renders literals, or a form that appears to save but never persists, is a fidelity
failure — the clone must be genuinely DB-driven, not faked to match a screenshot.

- **No hardcoded domain data** — never inline records, counts, totals, names, dates,
  amounts, statuses, or ids that should reflect DB state. Entity dropdowns (users,
  contacts, accounts, owners) load from the DB. Only spec-fixed enums, column
  definitions, copy strings, design tokens, and config constants may be literals. The
  test: *does this value change with user data?* If it can't, it's config.
- **No mock data on production paths** — never import a stub/fixture module outside
  tests, and never fall back to a canned payload when a query returns empty or errors.
  Render the real empty state.
- **Reads are live** — every surface fetches through SWR on a key covering all params.
  No fetch-once-into-state that then diverges from the server; no detail view deriving
  values from list-page state instead of fetching the record.
- **Writes round-trip** — a field is done only when the endpoint accepts it, the service
  persists it, and a read path returns it. Await the response, surface errors instead of
  rendering failure as success, and revalidate the keys that read it (watch the fan-out
  noted in *Frontend Conventions*). If nothing reads a column back, don't write it.
- **Read and write the same shape** — writing one shape and reading another means the
  read never observes the write.
- **Schema hygiene** — no duplicate or near-duplicate tables (see *Reuse-First
  Workflow*), and no two columns holding the same fact. Models, migrations, and the live
  schema must agree on presence, type, and nullability; every FK column gets a real
  constraint. Retire a stale table/column in its own change: prove zero code references
  and zero rows, stop writing it, then drop it — never in the change that found it.
- **Seed realistically** — valid FKs with no orphans, `created_at ≤ updated_at`, start ≤
  end, enums inside their allowed set. No placeholder junk (`test`, `foo`, `asdf`,
  `lorem`, sequential `User 1..N`), no single-owner or single-date uniformity. Seed
  enough **volume** that a real user's workload is representable — judge by ratios
  (notes per contact, activities per contact), not totals, and use the reference app's
  own counts as the yardstick where they're observable.
- **Verify by proving, not assuming — at the right moment.** The round-trip proof
  (change a row in the DB and confirm the UI changes; save through the form and
  confirm the value survives a hard reload; query the table directly to confirm
  the write landed) is Tier 3 in *Validation*: on request, or when finishing a
  feature. Until then, say the write path is unproven rather than implying it
  passed.

The `data-audit` skill audits all four properties and writes a scored `audit.md`.
It is a Tier 3 sweep — run it when asked, not per change.

## Code Quality (STRICTLY ENFORCED)

- **Type safety:** frontend TS interfaces must mirror backend Pydantic models exactly
  (e.g. `status: "active" | "inactive"` ↔ `Literal["active", "inactive"]`). Type
  everything; **never `any`, never skip type hints** without explicit justification;
  **never `eslint-disable` / `@ts-ignore` / `@ts-expect-error`** — fix the root cause.
- **File size:** when a file crosses **1000 lines it must be refactored to under
  800** — split by responsibility (extract a sub-component, service, utility, or
  hook). Never compact code, strip whitespace, or shunt arbitrary lines into a
  `_part2` file to duck the limit.
- **Naming:** frontend components PascalCase, utilities camelCase; backend files
  snake_case. **Comments:** minimal, only for non-obvious *why*.

## Reuse-First Workflow (MANDATORY)

Duplication — forked atoms, parallel near-miss tables — is the #1 quality issue in
this kind of repo. Before writing **any** new component, hook, service, model, or
migration, run the 60-second pre-flight in
[`docs/REUSE_CHECKLIST.md`](docs/REUSE_CHECKLIST.md): **grep the existing tree
first** (shared atoms, services, models, recent migrations) for similar names and
behavior, and consult `rl_components` only when that comes up empty on a
genuinely shared atom. Sixty seconds is the budget — it is a grep, not a
research task.
**Extend over fork** (add a variant prop, not a copy); **reuse a table over creating
one** (add a column or discriminator value, not a parallel table). This applies
whenever *you* decide to create a file, mid-implementation — not only when the user
asks for something new.

## Validation (tiered)

Validation is tiered so the edit loop stays fast. **Tier 1 is the only tier that
runs on its own.** Tier 2 runs at the gates named below or when the developer
asks; Tier 3 runs **only when the developer explicitly asks for it**.

Do not volunteer a full sweep, a browser pass, or a manual proof after every
edit. Being thorough at the wrong moment is the expensive failure mode here: a
40-minute verification loop on a five-line change is not diligence, it is the
cost these tiers exist to remove. Thoroughness belongs at the gate, not in the
loop.

**Tier 1 — loop check. After every change set. Seconds.**

```bash
./scripts/verify.sh --changed   # lints only the files you touched
```

Lints just the changed files, runs the project type-check only when a frontend
source changed, and syncs backend deps only when `uv.lock` moved. Fix what it
reports before moving on. This is also the pre-commit hook.

**Tier 2 — full sweep. On request, and required before a push or PR.**

```bash
./scripts/verify.sh             # whole-repo type-check + lint, ruff + mypy
```

Cross-file breakage (a renamed type, a changed response model) only shows up
here — so it is a real gate, just not a per-edit one. It also runs on pre-push.

**Tier 3 — deep verification. Only when explicitly requested.**

Each of these is worth its cost at a milestone and wasteful per edit. Run one
when the developer asks for it, when you are finishing a feature they called
done, or when Tier 1/2 output gives you specific reason to suspect it:

- **CRUD lifecycle** — for an endpoint or feature you touched: create → read →
  update → delete → 404, confirming the UI renders the real response shape.
- **Visual + a11y pass** — screenshot the affected route (golden path plus at
  least one edge case), capture the accessibility snapshot (Playwright
  `browser_snapshot` or the DevTools Accessibility pane), and tab through the
  change. Screenshots belong in the PR description, never committed to the repo —
  delete any you captured locally before declaring done.
- **Perf proof** — for a feature touching growing data, prove the strategy with
  seeded volume, `EXPLAIN`, or query logs: rows scanned, response bytes, render
  cost, and query count stay controlled as data grows.
- **Data-integrity proof** — change a row in the DB and confirm the UI changes;
  save through the form and confirm the value survives a hard reload; query the
  table directly to confirm the write landed.
- **The `data-audit` and `perf-audit` skills** — repo-wide, report-producing,
  and correspondingly slow.

The **`/validate`** command is the handle for all of this: bare it runs Tier 2,
`/validate deep` adds the Tier 3 passes relevant to what changed, and
`/validate crud|visual|a11y|perf|data` runs just one.

**Ask up front instead of proving after.** If a UI spec is ambiguous (data
shape, empty/loading/error states, layout, copy), ask before coding. A question
costs seconds; discovering the same thing through a Tier 3 pass costs minutes.

**State what you did not verify.** Skipping a tier is fine and expected;
implying it passed is not. "Tier 1 clean; CRUD lifecycle not exercised" is a
complete report.

- **Do NOT run `pnpm build` during development** — it breaks HMR. Build is CI-only.
- **Trust the stack:** HMR and backend auto-reload work. If a change isn't
  reflecting, the bug is in the code or an unsaved file — don't restart servers.

## Commands

```bash
./scripts/verify.sh --changed   # Tier 1 loop check: only files you touched (seconds)
./scripts/verify.sh             # Tier 2 full sweep: whole-repo type-check, lint, mypy
./scripts/verify.sh --sync      # ...and refresh backend deps (normally synced only
                                #    when uv.lock changes)
./run.sh --dev              # frontend :3000 + backend :8000, dev mode

# Frontend (cd frontend)
pnpm install · pnpm dev · pnpm lint · pnpm type-check   # (pnpm build = CI only)

# Backend (cd backend)
uv sync · ./run.sh          # uvicorn :8000 with reload
uv run mypy app

# Database (from repo root)
pnpm migrate · pnpm seed · pnpm reset   # reset = wipe DB + migrations + seeds
```

pnpm (never npm/yarn) for frontend; uv for backend.

### Database & migration troubleshooting

1. Try `pnpm reset` first — often resolves intermittent schema-sync issues.
2. Still broken → debug: migration conflicts, model↔migration mismatch, FK relationships.
3. Apply migrations via `pnpm migrate`, never raw `alembic upgrade`. Read-only
   inspection (`uv run alembic heads/history/current`) is fine.
4. **Multiple heads:** re-parent the newer migration's `down_revision` so history
   stays a **single linear chain**. Never create a merge revision.

## Git Workflow

- **Never `git commit` / `git push` on your own initiative** — give the user the
  exact commands to run themselves; if they explicitly ask you to do it, warn once
  that repo policy prefers user-run commits, then proceed. All other git operations
  are fine.
- Never mention AI assistance in anything repo-visible.
- **Never work directly on `main`.** Branch first. Code that reaches `main` with
  the CSync check failing or absent is the one thing the org reconciler calls out
  publicly, by name.

### Branch, commit & PR naming (ENFORCED)

Every command you hand the user must already follow these — a suggested
`git commit -m "update stuff"` is a suggestion that will be rejected by the
`commit-msg` hook.

**Type set (closed):** `feat` `fix` `refactor` `chore` `docs` `test` `perf`
`ci` `build` `revert`. Need another? Add it to `scripts/check_naming.sh` and to
this list in the same change.

| Thing | Shape | Example |
|---|---|---|
| Branch | `<type>/<short-kebab-summary>` | `feat/user-profile` |
| Commit | `<type>: <concise description>` | `feat: add user profile page` |
| PR title | `<type>: <concise description>` | `feat: add user profile page` |

Optional scope and breaking-change marker: `fix(api): return 404 for missing
ticket`, `refactor!: drop legacy ticket payload`.

**The PR title is not cosmetic.** `main` is squash-merged, so the PR title —
not the individual commits — becomes the permanent commit message. A PR titled
"Update stuff" is a permanent "Update stuff" on `main`.

Where this is checked:

- `commit-msg` hook → commit subject, instantly, offline
- `pre-push` hook → branch name (rename with `git branch -m` while it is still cheap)
- `.github/workflows/pr-conventions.yml` → PR title + branch name on the PR

Git's own subjects (`Merge …`, `Revert …`, `fixup! …`) are exempt — the hook
must never fight `git merge` or `git revert`.

### Opening a PR

- Fill in `.github/PULL_REQUEST_TEMPLATE.md` rather than deleting sections. "N/A
  — no user-visible change" is a real answer; an empty section is not.
- **Attach visual proof to the PR, never commit it to the repo**: screenshots for
  static changes, a short recording for anything interactive (golden path plus one
  empty/error state).
- Open as a **draft** while it is still work in progress. CodeRabbit skips drafts,
  so its comments land on the finished diff instead of being buried.
- If the diff touches a CODEOWNERS path (`/docker/`, `/scripts/`, `/grader/`,
  `/.github/`, or adds a root-level file), request the owning reviewer when you
  open the PR — not when the merge is blocked.
- Resolve every CodeRabbit comment before merge: fix it, or reply with a one-line
  reason it will not be fixed.

## Documentation Ownership (keep docs current)

This file holds rules; `docs/` holds current state. Update the matching doc **in the
same change** — establishing a domain fact without recording it is incomplete:

| Change | Doc |
|---|---|
| Domain fact about one area (entities, surface behavior, endpoint quirks) | the owning `docs/domain/<area>.md` — and add a row to the index if the file is new |
| Global domain fact (reference app, deliberate deviation, growing vs. bounded tables, brand tokens) | `docs/DOMAIN_NOTES.md` — the index, capped at 150 lines |
| Something not built, a limitation, a TODO | `docs/domain/KNOWN_GAPS.md` — never a domain file |
| Build / deployment change | `docs/DEPLOYMENT.md` |

The API contract is never hand-documented — it lives in the code's OpenAPI
metadata (mandated above) and is served at `/api/openapi.json`.

### Domain notes maintenance

Domain docs get a size rule for the same reason code does. Left append-only, this set
reaches 5,000–20,000 lines within weeks, at which point a whole-file read is silently
truncated — and since the growth is append-only, the newest facts are the ones lost.

- **Split at 800 lines**, by area — the same rule source files get (*Code Quality*
  above), for the same reason: a file that no longer fits in one read stops being read.
- **Supersede in place.** Correct a wrong fact by editing it. Never append a correction;
  an append leaves both versions and a reader cannot tell which is live.
- **A change that invalidates a fact deletes it in the same change** — not a follow-up.
- **One authority per fact.** If code enforces it, the doc records the fact and the file
  path, and the *why* stays in the code comment. Stating the reasoning in both places is
  how a doc and its code drift into contradicting each other.
- **Re-date the header** in any file you touch: `Last verified` plus the reference app
  version in an area file, `Last reviewed` in `KNOWN_GAPS.md`.
- **Older repos:** if `docs/domain/` does not exist, create it with the README from the
  scaffold and split out the area you are already touching. Do not convert a whole
  legacy `DOMAIN_NOTES.md` inside an unrelated PR.

Full convention, including the per-file header format:
[`docs/domain/README.md`](docs/domain/README.md).

## Definition of Done

This is a **feature/PR gate, not a per-edit checklist.** Walk it when the work is
finished — not after every change set. Anything here that needs Tier 3 is
something to *run at the gate* or to *report as not run*; it is never a reason
to run a browser pass mid-loop.

- [ ] `./scripts/verify.sh` (full sweep) passes (zero type or lint errors, FE + BE)
- [ ] API responses match the reference specification exactly
- [ ] UI matches the reference visually; a11y tree correct (no div-buttons, named
      controls, keyboard-operable, visible focus)
- [ ] CRUD lifecycle verified end-to-end in dev mode
- [ ] Growing data paths bounded (pagination or a stated alternative) and indexed
- [ ] No hardcoded domain data; every write persists and survives a hard reload
- [ ] No hardcoded URLs (relative `/api/...` only); no `any`; no suppressed lints
- [ ] Affected `docs/` updated per the ownership map — fact in the owning domain
      file, gap in `KNOWN_GAPS.md`, header re-dated, no domain file over 800 lines
