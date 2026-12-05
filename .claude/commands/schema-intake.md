---
description: Populate docs/MCP_SCHEMA_REFERENCE.md — the single source of truth for this app's eventual MCP/API schema contract. Identifies the app, captures a provided golden schema OR hunts official MCP/API docs on the internet, drafts the reference doc, and gates on your review before marking it authoritative. Safe to re-run; degrades gracefully to "proceed as today" when nothing credible is found.
---

Follow AGENTS.md's **Public app output and seed data** policy for UI/API output and
new API/schema/storage/MCP names. Use product meaning, preserve legitimate product
terms and existing contracts, and keep gap/source/deviation notes in `docs/` only.


You are running **/schema-intake**. Goal: fill in `docs/MCP_SCHEMA_REFERENCE.md`
so the app's backend schema and the eventual MCP tool contract are aligned from
the start — instead of discovering the mismatch during MCP development and
patching it with brittle adapters.

**Precedence you must respect throughout: FIDELITY-FIRST.** The web API keeps
mirroring the reference app's network traffic 1:1 (that's what makes the clone
faithful). The golden MCP contract aligns on top. Where they genuinely differ,
you record the delta in the doc's *Conflicts* table as ONE documented adapter —
you never silently change the web API to match golden.

`$ARGUMENTS` may contain the exact app name and/or a vendor URL. Use it if present.

---

## Step 0 — Read current state

Read `docs/MCP_SCHEMA_REFERENCE.md` and note its **Status**:
- `golden` or `draft-reviewed` → a contract already exists. Ask the user whether
  they want to **refresh** it (re-hunt / re-import) or **stop**. Do not silently
  overwrite reviewed content.
- `pending-intake` or `none` → proceed.

Also check `mcp/golden/` — if it already contains files, treat this as the
golden path (Step 2) regardless of what the user pasted.

## Step 1 — Identify the app precisely

The project slug (`rl_...`) is not the real app name. Establish the exact
product and vendor:
1. If `$ARGUMENTS` names the app, confirm it. Otherwise ask: *"What is the exact
   app we're cloning, and its vendor URL if you have it?"*
2. Many products share names. Run a quick `WebSearch` and, if there's any
   ambiguity, present 2–3 candidates with their official URLs and ask the user
   to pick. Do NOT guess.
3. Record the confirmed name + vendor URL. If the user is unsure, mark it
   `unconfirmed` in the doc and continue — but require review before finalizing.

## Step 2 — Golden schema present? (ask first, always)

Ask: *"Do you have a golden schema for this app's MCP from the frontier lab?
Paste it, give me a path, or say no."*

- **Provided (paste or path or already in `mcp/golden/`):**
  1. Save the raw content verbatim into `mcp/golden/` (never edit it).
  2. Validate it parses (JSON / JSON-Schema / OpenAPI / tool list). If it does
     not parse, keep the raw file, note "needs-cleanup" in *Open questions*, and
     tell the user — do not block.
  3. Render `docs/MCP_SCHEMA_REFERENCE.md` from it. Set **Status: golden**.
  4. Skip the internet hunt entirely. Go to Step 4 (review).

- **Not provided:** go to Step 3.

## Step 3 — Hunt the internet (only when no golden schema)

**This step is MANDATORY — you must actually run the searches; never skip
straight to Step 5 without having fetched anything.** Start from the vendor /
docs URL recorded in `docs/MCP_SCHEMA_REFERENCE.md` (plus any URL in `$ARGUMENTS`
or the *Reference app* block at the top of the `docs/DOMAIN_NOTES.md` index):
**`WebFetch` that URL first**, follow its API /
reference links (e.g. an OpenAPI/Swagger spec, a "reference" section), then
`WebSearch` for anything it doesn't cover. If a provided docs URL exists, fetching
it is not optional.

Search, in this priority order, and stop escalating once you have an
authoritative answer:
1. Official **MCP server** for the app (vendor docs, or an official
   `modelcontextprotocol`/vendor GitHub repo).
2. The app's public **API / OpenAPI / Swagger** spec.
3. Official **SDK** reference.

Rules:
- Rank sources by authority: official vendor domain > official vendor GitHub org
  > reputable third-party SDK > blog/forum. Prefer higher authority.
- Use `WebSearch` to find candidates, `WebFetch` to read them.
- **Log every source** you actually used to `mcp/SOURCES.md` with URL, type,
  authority, retrieval date (ask the user or use today's date), and a confidence
  label. Never delete rows.
- **Never fabricate.** If you can't verify a field/tool from a real source, mark
  it as an open question — do not invent a plausible-looking schema.
- If sources conflict, record ALL of them and flag the conflict; do not silently
  pick a winner.
- If a doc is behind auth, note it and ask the user to paste the relevant part.

Then draft `docs/MCP_SCHEMA_REFERENCE.md`:
- Fill Auth model, Entities, MCP Tools, Field notes from the sources.
- Populate the **Conflicts vs. reference network format** table by comparing the
  drafted contract against the app's *current* backend models
  (`backend/app/models/`, `backend/app/schemas/`) and the reference network
  shapes you know. This table is the whole point — be thorough here.
- Write machine-readable extractions to `mcp/schema/` (e.g. `tools.json`,
  `entities.json`) so the later MCP build consumes structure, not just prose.
- Set **Status: draft-unreviewed**.

## Step 4 — Review gate (mandatory before "authoritative")

Present to the user, concisely:
- The identified app + vendor URL.
- The sources used (or "golden schema provided by lab").
- A summary of tools/entities and, most importantly, the **Conflicts table**.
- The diff vs. any previous version of the doc.

Ask for explicit approval. Then:
- **Approved** → set **Status: draft-reviewed** (or keep `golden` if it came from
  a golden schema). Update *Last updated* / *Updated by*.
- **Edits requested** → apply them, re-present.
- **Rejected / nothing credible found** → go to Step 5.

## Step 5 — Nothing credible (or user rejects everything)

Do **not** block or invent anything. Set **Status: none** and write in the doc:
"No authoritative MCP/API schema was found. Proceed by reverse-engineering the
reference network traffic as-is (default behavior). Re-run `/schema-intake`
before building the MCP layer." This is a valid, expected outcome for apps with
no public docs and no golden schema — the project continues exactly as it does
today.

## Step 6 — Confirm wiring

The *Schema Source of Truth* rule ships as a static section in `AGENTS.md`
(`CLAUDE.md` imports `AGENTS.md`), and is re-injected each prompt by `.claude/hooks/inject_schema_ref.sh`
(which stays silent until Status is `golden`/`draft-reviewed`). You don't need to
touch either — just confirm the doc's Status line is correct, since that's what
drives them.

## Exception handling — always

- Network down / rate-limited → retry a couple times, then fall back to Step 5
  and tell the user to re-run later. Never crash.
- Web tools unavailable (`WebFetch`/`WebSearch` not usable in this session) →
  **STOP and say so loudly.** Tell the user the hunt cannot run here and list the
  exact URLs you would have fetched, and leave **Status: pending-intake** so it is
  clearly not done. Do NOT silently write a skeleton and move to the next step as
  if complete — a silent skip is the failure this command exists to prevent.
- Never write secrets/tokens into any file.
- Every write is additive/idempotent — re-running refines, never destroys
  reviewed content without asking.
