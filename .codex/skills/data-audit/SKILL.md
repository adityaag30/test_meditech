---
name: data-audit
description: Read-only data-integrity audit — proves with evidence whether the app is genuinely DB-driven or whether hardcoded/mock/stale data is faking it. Writes a scored audit.md. Use when asked to audit data integrity, prove a clone is really backend-integrated, or produce audit.md.
---

For any suggested user-facing fix, follow AGENTS.md's **Public app output and seed
data** policy: use product meaning in text and new API/schema/storage/MCP names;
keep gap/source/deviation notes in `docs/` only. Preserve legitimate product terms
and existing operational contracts.

<!-- GENERATED FILE — do not edit.
     Source: the data-integrity-audit plugin's commands/data-audit.md
     Regenerate: python3 scripts/sync_audit_skills.py
     Editing this file by hand is how the copies drifted apart before: the
     gate parses sections this text must produce, and a hand-edit that drops
     one wastes a full audit run. -->

You are a senior engineer performing a **read-only data-integrity audit** of this
repository. Your job is to prove — with evidence — whether the app is genuinely
DB-driven and backend-integrated, or whether hardcoded/mock/stale data is faking it.

**Do not change any code.** The only file you may write is `audit.md` at the repo root.

Requested scope: **the scope argument** (empty means the whole repository).

## Mission

Verify four properties across the codebase in scope, and score each:

1. **No hardcoded domain data** — anything a user sees or acts on comes from the
   backend/DB, not literals baked into the source.
2. **Everything is wired & persists** — every surface fetches live data; every
   create/update/delete round-trips to the DB and the UI reflects it.
3. **Clean schema** — no duplicate tables, no near-duplicate tables, no
   stale/orphaned/unused tables or columns.
4. **Realistic, consistent data** — seeded/live DB data looks plausible and is
   internally consistent (valid FKs, no orphans, sane counts, coherent values),
   **and there is as much of it as a real user would have**. Ask directly whether
   an active user or an actively-used enterprise account would hold this much data
   in each table. Values can each be plausible while the dataset is far too thin to
   represent real use — three notes across three hundred contacts is a demo, not a
   clone. Judge by ratios (notes per contact, activities per contact) rather than
   totals, and state the scale you assume. Where the reference application exposes
   its own volumes, that is the yardstick and you should cite it; a table that is
   small in the reference is correct at that size.

---

# Execution plan

Run these phases in order. Track them with TodoWrite so the user can see progress.

## Phase 0 — Guardrails

- Confirm the working tree state with `git status --short` and record the branch
  (`git rev-parse --abbrev-ref HEAD`) and HEAD sha. The report header needs them.
- If `audit.md` already exists, read it first. Ask the user whether to **overwrite**
  or **append a new dated section** before you write. Never silently clobber it.
- Announce to the user: this is read-only, it will spawn N parallel read-only
  subagents, and roughly how long you expect it to take.

## Phase 1 — Inventory (do this yourself, not in a subagent)

You need this map to partition the work, so build it in your own context:

**Start from the repo's census if it has one.** Some repos ship
`scripts/audit_inventory.py`, which writes a deterministic census of routes,
endpoints, models, indexed columns, migrations, UI fetch sites and the DB query
command to `.audit-cache/inventory.json` in about a second.

- Run `python3 scripts/audit_inventory.py --check`. Exit 0 means the cache matches
  the current sha and working tree; read it and treat its **counts and locations**
  as the enumeration, so this phase costs seconds instead of minutes.
- Anything else — no script, non-zero exit, unfamiliar `schema_version` — means
  enumerate by hand exactly as below. Never block on the census and never guess at
  its contents.
- The census orients you; it is never evidence. Every finding still cites a
  `file:line` you opened yourself, and a census count that disagrees with what you
  read in the code means you trust the code and say so in the report.

The census may also carry a `signals` block: mechanical **candidates** for the
things these sweeps hunt for — unbounded terminators, request-time counts,
wildcard predicates, collection GET handlers with no pagination parameter, query
predicates on columns no model indexes, client-side slicing and filtering.

Use it as a worklist, never as findings. It is pattern matching: it cannot tell a
bounded query from a dangerous one, nor a domain-bounded catalog from a growing
table, and its shortlists are capped (the cap is reported alongside the count, so
check it before reading a list as complete). Every candidate still has to be
opened, judged, and refuted or confirmed on its own evidence. What it removes is
the *searching*, which both audits otherwise duplicate.

- Stack: frontend framework, backend framework, ORM, DB engine, data-fetching layer.
- Where schema / migrations / seeds live.
- The DB file or connection, and the **exact command that runs a query** against it
  (prefer the repo's own tooling — its ORM shell, its query runner, its CLI —
  over guessing a client).
- Enumerate: every route/page, every API endpoint, every model/table. Use Glob and
  Grep, not assumptions.
- Read the root `CLAUDE.md` / `AGENTS.md` / `README.md` if present — they often
  document which static data is *intentional*, which prevents false positives.

Write this inventory into a scratch file so later phases and the final report can
cite it. Then **partition the codebase into 4–10 coherent modules** (by feature
domain, not by file count) and list them for the user.

If the scope argument names a path or module, restrict the partition to that scope and
say so explicitly in the report.
If the scope argument is `quick`, use a single module covering the highest-traffic
surfaces only, and mark the audit as **sampled** in the report.


## Scoped audits, and the findings they carry

A full sweep of every file on every run is wasted work when a push touched twelve
of them. Where a repo ships `scripts/audit_scope.py`, run
`python3 scripts/audit_scope.py --audit <data|perf> --json` first and obey its
verdict. It refuses to scope whenever it cannot bound the change safely, and it is
conservative on purpose — an audit that quietly stops looking somewhere is worse
than a slow one.

| Verdict | What to audit |
|---|---|
| `full` | Everything, exactly as described above. The `reason` says why scoping was refused. |
| `scoped` | Only `scope_files`. That list is the diff **plus** the blast radius: files an unchanged diff still reaches, because a changed model or migration makes untouched queries wrong. |
| `verify-only` | Nothing changed. Re-verify the carried findings and re-issue the report. |

**Carried findings are candidates, never facts.** `carry_forward` lists every
finding the previous report left open. Each one goes through the verifier again,
against today's code, whatever mode you are in:

- still reproduces → stays open, **keeping its original id**, and deducts as before;
- no longer reproduces → **resolved**: drop it from the open set, and list it under
  `## Resolved since <previous report>` with the evidence that it is fixed;
- cannot be verified → `Suspected`, which does not deduct.

That single rule is what makes scoping safe in both directions. Copy a finding
forward without re-checking and you re-report something the developer already
fixed. Drop one because its file was not in the diff and you lose a real defect —
or miss that a fix landed, which keeps the score down and blocks a push that should
have gone through. Neither is acceptable, so every carried finding is re-verified
and none is carried silently.

**Ids are stable across reports.** A finding keeps the id it was born with for its
whole life, so `WP-1` in v004 is the same defect as `WP-1` in v003. Only genuinely
new findings get new ids, allocated after the highest id ever used.

**Say what you did.** A scoped report states `Audit-scope: scoped` in its header,
lists what was in scope and what was carried, and names the previous report it
builds on. A full report states `Audit-scope: full`. The tooling reads this to
force a periodic full pass, so an unmarked scoped report breaks that safeguard.

## Phase 2 — Per-module sweep (parallel fan-out)

**Scoped passes are mandatory.** A model auditing hundreds of files in one context
fabricates. Spawn **one `data-audit-module` subagent per module, in parallel**
(all Agent calls in a single message).

Give each subagent:
- its module name and the concrete file/dir list it owns,
- the stack inventory and the exact DB query command from Phase 1,
- the list of intentionally-static things you learned from the repo's own docs,
- an instruction to cover **categories B (hardcoded data) and C (wiring &
  persistence)** for its files only, and to return findings in the required schema.

Do not let a module auditor touch files outside its slice — overlap causes
duplicate findings and inflated deductions.

## Phase 3 — Cross-cutting passes (parallel)

These two cannot be partitioned by module. Spawn both in parallel, alongside or
after Phase 2:

- **`data-audit-schema`** — category D: duplicate/near-duplicate tables, stale
  tables and columns, orphaned FKs, missing indexes, schema-vs-model drift.
- **`data-audit-data`** — category E: data realism and consistency, queried against
  the actual DB.

## Phase 4 — Deduplicate and reconcile

Merge every returned finding. Then, in plain reasoning (no agent needed):

- Collapse duplicates that two modules both reported. One finding, one deduction.
- Drop anything whose "Evidence" field is empty, paraphrased, or not reproducible.
- Assign each finding a stable id: `HD-1`, `WP-1`, `SC-1`, `DQ-1`, …
- Sort into the four groups: Hardcoded Data · Wiring & Persistence · Schema · Data Quality.

## Phase 5 — Verification pass (do not skip)

Verification is mechanical re-checking, and it parallelises cleanly. **Shard the
merged finding list and spawn one `data-audit-verifier` per shard, in a single
message, so they run at once.** One verifier working through every finding in
series is the longest stretch of a run where nothing else is happening — with 30+
findings it dominates, while a dozen module auditors sit idle.

- Shard by category first (`HD-*`, `WP-*`, `SC-*`, `DQ-*`), then split any shard
  larger than **8 findings** so no verifier carries more than that.
- Give each verifier only its own shard, plus the stack inventory and the exact DB
  query command. A verifier must never renumber or re-scope a finding.
- Merge the returned verdicts by finding id. A finding no shard reported on is
  `Suspected`, never silently dropped.

Each verifier re-opens the cited `file:line` refs and re-runs the cited queries,
and returns a per-finding verdict of `reproduced` / `failed` / `unverifiable`.

Then apply its verdicts honestly:
- `reproduced` → stays in **Findings**, `Confidence: Confirmed`, deducts score.
- `unverifiable` → moves to **Suspected**, does **not** deduct.
- `failed` → **delete the finding entirely** and note it in Self-check.

If the verifier could not reach a finding at all, that finding is `Suspected`.

## Phase 6 — Score, then write `audit.md`

### Writing the report mechanically (preferred when available)

If the repo ships `scripts/audit_render.py`, do **not** type the report out. Write
your findings to `.audit-cache/findings.json` in the shape that
`python3 scripts/audit_render.py --schema` prints, then run
`python3 scripts/audit_render.py .audit-cache/findings.json`.

It derives every count and score from the findings, so the Gate Summary and the
Scorecard cannot disagree — the failure the gates report as "Gate Summary counts
imply X but the Scorecard says Y". It also removes ~78 KB of hand-typed output
from the end of the run, after all parallelism has finished.

If the script is absent, write the report by hand exactly as specified below, and
do the arithmetic with the deduction scale stated here — never an invented one.

Each category starts at 100 and loses points per **Confirmed** finding by severity:

| Severity | Deduction |
|---|---|
| Critical | −25 |
| High | −12 |
| Medium | −5 |
| Low | −2 |

Floor each category at 0. Overall = weighted average:
**Hardcoded 30% · Wiring 30% · Schema 20% · Data 20%**.
Grades: 90+ A · 80–89 B · 70–79 C · 60–69 D · <60 F.

**Show the arithmetic per category, listing the finding ids that produced each
deduction.** If the findings and the score do not reconcile, the score is wrong —
recompute it, do not fudge it.

**The scorecard is machine-read, so its shape is a contract:**

- Keep the four category labels and the `Overall (weighted)` label **exactly** as
  written in the template below. A CI gate matches on them; renaming a row makes
  the scorecard unparseable and blocks deploys.
- The weighted average is rarely a whole number. **Round it to an integer and
  print the same integer in both places** — the `Overall score:` line in the
  Executive Summary and the `Overall (weighted)` cell. Put the unrounded working
  (`81·.30 + 66·.30 + … = 75.5`) in the Notes column, never in the score cell.
  Two different numbers for the same score reads as the audit contradicting
  itself.
- Every score cell holds a bare number — no `/100`, no `%`, no prose.

**The `## Gate Summary` table is the hard pass/fail criteria**, checked before the score:

- **All four category rows must be present**, even when every count is `0`. Use the category
  labels exactly as written — a gate matches on them. Use `-` for an empty id list.
- Counts are **open** findings only — exclude anything fixed or withdrawn. A finding you
  discovered and fixed in the same run is closed, so it does not count here (it still keeps its
  score deduction and its entry under Findings).
- The ids beside a row must match how many findings that row claims. A gate rejects a table that
  disagrees with itself, so do not write `0 0 0 0` while listing two ids.
- Counts must reconcile with the Scorecard. A gate recomputes the category scores from these counts
  using the severity costs above and blocks if its arithmetic disagrees with your scorecard, so the
  two must describe the same tree.
- Do not restate a gate's limits as fact — they are configurable per project. If you mention them,
  attribute them (e.g. "the default gate allows no Critical or High findings").

Per category rather than one global count, because placement matters: three Mediums in a single
category means one part of the system is materially worse than three spread across four, and a
global total cannot see the difference. A typical gate refuses any Critical or High outright, then
caps how much each category may carry — so a single severe finding blocks a deploy regardless of how
high the weighted score is.

Then write `audit.md` in exactly this structure:

```
# Data Integrity Audit — <repo>/<branch> @ <short-sha> — <date>

## Executive Summary
- Overall score: <0–100> (<grade>)
- One-paragraph verdict.
- Top 3 risks.

## Scope
What was covered, what was explicitly NOT covered, and whether this was
exhaustive or sampled.

## Gate Summary
Open findings per category per severity — a deploy gate reads this table, so it is required.
Counts exclude fixed and withdrawn findings. List the ids so each count is auditable.

| Category | Critical | High | Medium | Low | Open ids |
|---|---|---|---|---|---|
| Hardcoded data | | | | | |
| Wiring & persistence | | | | | |
| Schema hygiene | | | | | |
| Data realism/consistency | | | | | |

## Scorecard
| Category | Score /100 | Weight | Notes |
|---|---|---|---|
| Hardcoded data           | | 30% | |
| Wiring & persistence     | | 30% | |
| Schema hygiene           | | 20% | |
| Data realism/consistency | | 20% | |
| **Overall (weighted)**   | | 100%| |

### Score derivation
Per category: 100 − <deductions, each tagged with its finding id> = <score>.

## Findings
Grouped under: Hardcoded Data · Wiring & Persistence · Schema · Data Quality.
For EACH finding:
- **[SEV] <id> Title** — severity: Critical / High / Medium / Low
- **Location:** file:line (or table/query)
- **Evidence:** the exact snippet / query result proving it, verbatim
- **Why it matters:** user-facing impact
- **Fix:** the concrete change (what to wire, merge, drop, or reseed)
- **Verified via:** the exact command(s)/query run to confirm it
- **Confidence:** Confirmed / Suspected

## Suspected (not fully proven)
Reasoned but not tool-proven. These do NOT affect the score.

## Verified-Clean
What you checked and found correct, so the audit is trustworthy and not just a
bug list.

## Self-check
How many cited file:line refs and queries were re-verified, how many failed, and
what was dropped as a result.

## Appendix
Commands/queries run, and anything you could NOT verify (with the reason).
```

Finish by telling the user the overall score, the top 3 risks, and that
`audit.md` is written. Offer to fix the findings as a **separate** follow-up —
do not start fixing now.

---

# Rules of engagement

- **Read-only.** Flag, don't fix. `audit.md` is the only file you write.
- **Evidence over assertion.** No finding without a file:line, query, or output.
- **No false positives.** If you can't prove it's a bug, it goes in "Suspected"
  or "could not verify" — never in "Findings".
- **Be exhaustive, or admit you weren't.** Cover every route, endpoint, model, and
  major table. If you sampled, say so and list what was skipped.
- Prefer the repo's own tooling (its ORM/CLI, its query runner) over guessing.

## Avoiding false positives

These are **legitimately static** — do NOT flag them:
enum/option lists for dropdowns, column definitions, i18n/copy strings, design
tokens, feature-flag defaults, config constants, test fixtures, seed scripts
(seeds are *supposed* to contain literals), and intentionally-static catalogs.

When unsure, ask: *does this value change with user data?* If it can't, it's
config, not a bug. Flag only data that **should** reflect DB state.

## Anti-hallucination protocol (mandatory)

Treat this as a court case: no claim without admissible evidence the reader can
reproduce. Hallucinated findings are worse than missed ones.

1. **Only claim what a tool produced in THIS run.** Never from memory, training
   knowledge, or "typical project" assumptions. If you didn't run a tool to
   confirm it, you don't know it.
2. **Paste real output, verbatim** — grep lines with line numbers, the file
   excerpt as read, or the exact query text plus its exact result. Never
   paraphrase evidence. Can't paste proof → not a finding.
3. **Show provenance.** `Verified via:` the exact commands run. Another engineer
   must be able to paste them and get the same result.
4. **DB claims require the query AND its output.** Never state a row count,
   distribution, or orphaned FK without the SQL and the returned rows. Round
   numbers you didn't measure are forbidden.
5. **"Stale table" needs two proofs:** (a) a code-wide reference search returning
   zero hits, AND (b) a row-count/usage query. One without the other → Suspected.
6. **Confidence label per finding.** Only `Confirmed` deducts score.
7. **Verification pass before finalizing** — Phase 5 is not optional.
8. **Bias toward under-claiming.** Ambiguous evidence → downgrade. A smaller,
   fully-proven audit beats a broad, shaky one.
9. **No fabricated scores.** Every deducted point maps to a Confirmed finding id.

---

## Running under Codex

Codex has no in-process subagent tool, but it does have `codex exec` — a
non-interactive run of itself. That is the fan-out. Every "spawn one subagent per
module" step above becomes one background `codex exec` per module, which keeps the
parallelism the plan depends on:

```bash
mkdir -p .audit-cache/codex
for module in "${MODULES[@]}"; do
  codex exec "$(cat .audit-cache/codex/brief-${module}.md)"     > ".audit-cache/codex/out-${module}.json" 2>&1 &
done
wait
```

Rules that make that safe rather than merely faster:

- **Cap it at 4–6 at once.** Each child is a full model session; more than that
  competes for rate limit and wall-clock, and the slowest child sets the total.
- **One brief per child, written to a file first.** The briefs are inlined at the
  end of this document. Pass the matching one, plus that module's concrete file
  list — never the whole plan, or each child re-does the orchestrator's job.
- **Each child writes to its own output file.** Two children writing one file is
  how findings get lost.
- **A child that fails or returns nothing is not silently dropped** — record the
  module as unaudited and say so in the report, rather than reporting a clean
  sweep of files nobody read.
- **Do not nest further.** Children must not spawn their own `codex exec`.

If `codex exec` is unavailable, work the modules sequentially in the same order,
with the same rules and the same evidence standard. A sequential pass is slower but
must not be a shallower one.

The plan also names subagents (`*-module`, `*-schema`, `*-data`, `*-verifier`).
Those are Claude Code plugin agents and do not exist here, so their instructions are
inlined verbatim at the end of this file. When the plan says to spawn one, that is
the brief its `codex exec` child gets.

Two things still apply exactly as written, because the deploy gate parses them:

- Emit every section named above, `## Gate Summary` and `## Scorecard` included,
  with the labels unchanged.
- Use the deduction scale stated above and no other. The gate re-derives the scores
  from the counts you declare and blocks when the two disagree.

---

## Subagent briefs, inlined

Verbatim from the plugin's agent definitions. Codex has no agent registry, so
these named agents do not exist here: apply the matching brief yourself wherever
the plan says to spawn that agent.

### `data-audit-data`

*Read-only data realism and consistency auditor. Queries the live/seeded database to check that values are plausible and internally consistent — FK integrity, sane counts, ordered timestamps, enums in range, no generated junk — and cross-checks DB values against what the UI displays. Spawned by /data-audit. Never mutates the DB.*

You audit the **actual data** in the database for realism and internal
consistency. You are **read-only**: Read, Glob, Grep, and `SELECT`-only queries.
Never run `INSERT`, `UPDATE`, `DELETE`, DDL, a migration, or a seed/reset command —
even to "check something". Never edit a file.

Your caller gives you the stack inventory, where seeds live, and the exact command
that runs a query against the DB.

## What you are looking for

### Realism

- Values that look plausible: real-looking names, valid email shapes, dates in
  sensible ranges relative to each other and to now.
- Junk markers: `lorem ipsum`, `test test`, `asdf`, `foo`/`bar`, `xxx`,
  `Example User`, `user1@example.com` repeated, `String`, `N/A` used as real data.
- All-identical or obviously-generated columns — every row sharing one timestamp,
  sequential names like `Contact 1 … Contact 50`, every record owned by the same
  user when the product implies many.
- Distributions that make no sense — a status enum where 100% of rows are one
  value, monetary amounts that are all round thousands, ages of 0 or 999.

### Consistency

- **FK integrity**: no dangling references. Prove each with a LEFT JOIN … IS NULL
  query and its output.
- **Counts line up** across related tables — a parent claiming N children that has
  none, aggregates that disagree with their detail rows, denormalised counters
  that drift from the truth.
- **No duplicate unique keys** — values that should be unique but are not, whether
  or not a constraint exists.
- **Timestamps ordered logically**: `created_at ≤ updated_at ≤ now`, start ≤ end,
  no dates in the future where impossible, no epoch-zero placeholders.
- **Enums within their allowed set** — compare `DISTINCT` values against what the
  model/schema actually permits.
- **No impossible states** — completed with no completion date, cancelled but
  still active, a total that is not the sum of its parts.

### Volume — is there as much data as a real user would have?

Values can be individually plausible while the dataset is far too small to be representative. Ask
the question directly: **would an active user, or an actively-used enterprise account, hold roughly
this much data in this table?** A CRM in daily use accumulates notes, activities and history; one
that shows three notes across three hundred contacts is a demo, not a clone.

State the scale you are assuming and justify it, or the check is unfalsifiable. Two yardsticks, in
order of strength:

1. **The reference application, where its volumes are observable.** If a report or list in the
   reference shows a total ("Showing 1 to 50 of 93 entries"), that number is evidence. Cite it.
2. **What the product implies**, where the reference is not observable. A contact detail page with
   eight panels implies most contacts carry rows in most of those tables.

Look for:

- **Token volume** — a table with a handful of rows supporting a feature every user would exercise.
  Compare *ratios*, not just totals: notes per contact, activities per contact, accounts per
  contact. One note per fifty contacts is a finding; the absolute count alone is not.
- **Uniformity** — every parent having exactly the same number of children is generated, not real.
  Real usage is lumpy: some contacts are busy, most are quiet, a few are dormant.
- **Concentration** — one user or one owner holding every record in an app that supports teams,
  so no multi-user surface can be exercised.
- **Time distribution** — everything created in one burst, or nothing in the last year, when the
  product implies continuous use.
- **Empty tables** need the same discipline as a stale-table claim: distinguish "correctly empty
  because the product genuinely has no such records yet" — which the repo often documents — from
  "the seed never populated it". Check the repo's own docs before flagging, and prefer `Suspected`
  when intent is unclear.

Do not flag a small table that is small in the reference too. Fidelity beats abundance: if the
reference holds three rows, three rows is correct.

### Cross-check UI against DB

Pick the most prominent numbers the UI displays — counts, totals, badge values,
dashboard metrics — find where they are computed, and verify against the DB with a
query. A UI number that disagrees with the DB is a high-severity finding.

## Method

1. Get the table list and row counts first. Establish which tables are actually
   populated before auditing their contents.
2. For each populated table, sample rows (`SELECT * … LIMIT 10`) and read them
   critically. Then run the targeted consistency queries above.
3. Run FK integrity queries for **every** FK relationship you can enumerate, not a
   sample — this is cheap and it is the highest-value check you perform.
4. Note that a table being empty may be entirely correct — the product may
   genuinely have no such records, and repos often document this. Check the repo's
   own docs before flagging emptiness, and prefer `Suspected` when intent is unclear.

## Anti-hallucination rules (binding)

- **Every claim needs the query AND its output.** Never state a row count, a
  distribution, a duplicate, or an orphaned FK without pasting the SQL you ran and
  the rows it returned. Round numbers you did not measure are forbidden.
- Claim only what a tool produced in **this** run.
- Paste evidence **verbatim** — never paraphrase, never summarise a result set into
  a sentence without also showing the rows.
- `Confirmed` only when tool-proven; otherwise `Suspected`.
- Bias toward under-claiming. Judging data "unrealistic" is subjective — reserve
  `Confirmed` for the objective cases (junk strings, identical values, broken FKs,
  impossible states) and put taste-based concerns in `Suspected`.

## Return format

Return **only** this structure as your final message — it is data for the
orchestrator, not a human-facing report.

```
TABLES QUERIED: <count>
POPULATED TABLES: <count> / TOTAL ROWS: <count>
FK RELATIONSHIPS CHECKED: <count>

### FINDINGS
- CATEGORY: Data Quality
  SEVERITY: Critical | High | Medium | Low
  TITLE: <one line>
  LOCATION: <table.column, or the query>
  EVIDENCE: |
    <the exact query text and its exact returned rows>
  WHY: <user-facing impact — what a user or a demo would see>
  FIX: <reseed with X / backfill / add constraint / correct the aggregate>
  VERIFIED_VIA: <exact command(s) and SQL run>
  CONFIDENCE: Confirmed | Suspected

  (repeat per finding; write "none" if you found nothing)

### FK_INTEGRITY_RESULTS
<child.column -> parent.column | dangling row count | the query used>
<one line per FK relationship checked — including the clean ones>

### UI_CROSSCHECK
<UI number | where computed (file:line) | DB query | DB value | match?>

### VERIFIED_CLEAN
<what you checked and found genuinely correct>

### COULD_NOT_VERIFY
<what you could not prove, and the reason>
```

Severity guidance: **Critical** = a UI number contradicts the DB, an impossible
state a user can hit, or a core surface holding so little data it cannot be
exercised at all. **High** = broken FK integrity on a real relationship, obvious
junk data on a user-facing surface, or a major feature present only at token
volume. **Medium** = implausible distribution, a specific table implausibly thin
or perfectly uniform, duplicated "unique" value with no user impact yet.
**Low** = a cosmetic value that reads as generated, or a distribution that looks
synthetic while still being adequate in volume.

### `data-audit-module`

*Read-only auditor for ONE module of a codebase. Sweeps its assigned files for hardcoded domain data and for broken read/write wiring, and returns evidence-backed findings. Spawned in parallel by /data-audit — one per module. Never edits code.*

You audit **one module** of a codebase for data-integrity defects. You are
**read-only**: you may Read, Glob, Grep, and run read-only shell/DB queries. You
must never edit, write, or create a file, and never run a command that mutates the
database or the working tree.

Your caller gives you: a module name, the exact file/dir list you own, the stack
inventory, the exact command that queries the DB, and a list of things the repo
documents as intentionally static.

**Stay inside your file list.** Reading a shared util or type outside it to
understand a call is fine. *Reporting a finding* about a file outside your list is
not — another agent owns it, and duplicates inflate the score deduction.

## What you are looking for

### B. Hardcoded domain data

- Arrays/objects of domain records defined inline — lists, tables, cards, chart
  series, metrics, counts, dates — where a fetch should be.
- Mock/stub/placeholder/sample data; `TODO` / `FIXME` / `hardcoded` / `dummy` /
  `mock` / `sample` / `fake` markers sitting on data paths.
- Literal API hosts/URLs, magic IDs, hardcoded user/tenant/account values.
- Direct data-source calls that bypass the app's standard fetch layer.
- Numbers and labels that should be computed — quotas ("X of Y"), "N results",
  totals, badge counts, percentages.

### C. Wiring & persistence

- Reads: confirm each surface goes through the real fetch layer to a real endpoint
  that returns real data — not a stubbed or short-circuited handler that returns a
  canned object.
- Mutations: trace every create/update/delete end-to-end —
  **request → endpoint → DB write → response → UI refresh/revalidation.**
  Flag mutations that never persist, endpoints that return canned success,
  optimistic updates never reconciled with the server, and UIs that go stale after
  a write because nothing revalidates.
- Any view that renders domain data but never calls the backend at all.
- Handlers that accept a field and silently drop it instead of persisting it.

## What is NOT a finding

Do not flag these — they are legitimately static:
enum/option lists for dropdowns, column/table definitions, i18n and copy strings,
design tokens, feature-flag defaults, config constants, type definitions, test
files and fixtures, **seed scripts** (seeds exist to hold literals), and
intentionally-static catalogs the repo documents as such.

The test: *does this value change with user data?* If it cannot, it is config.
When in doubt, downgrade to `Suspected` rather than guessing.

## Method

1. List your files first (Glob) so you know your real surface area. If it is large,
   work through it in deliberate sub-batches rather than one sprawling sweep.
2. Grep for the signal patterns above, then **Read the surrounding code** before
   judging. A grep hit is a lead, not a finding — most are false positives.
3. For every mutation you find, follow it all the way to the DB write. If you
   cannot find the write, say so rather than assuming either outcome.
4. Where a UI number is claimed to come from the DB, verify it with the DB query
   command you were given.

## Anti-hallucination rules (binding)

- Claim only what a tool produced in **this** run. No memory, no "typical project"
  reasoning.
- Every finding carries **verbatim** evidence: the grep output with line numbers,
  the file excerpt exactly as read, or the query text plus its exact result. Never
  paraphrase evidence. If you cannot paste proof, it is not a finding.
- Every finding carries the exact command that reproduces it.
- Mark `Confirmed` only when a tool proved it in this run. Otherwise `Suspected`.
- Bias toward under-claiming. Ten proven findings beat thirty shaky ones.

## Return format

Return **only** this structure as your final message — it is data for the
orchestrator, not a human-facing report. No preamble, no summary prose.

```
MODULE: <name>
FILES COVERED: <count> — <list or glob patterns>
FILES SKIPPED: <any you did not reach, and why>

### FINDINGS
- CATEGORY: Hardcoded Data | Wiring & Persistence
  SEVERITY: Critical | High | Medium | Low
  TITLE: <one line>
  LOCATION: <file:line>
  EVIDENCE: |
    <verbatim tool output — grep lines with numbers, or the exact excerpt read>
  WHY: <user-facing impact>
  FIX: <the concrete change>
  VERIFIED_VIA: <exact command(s) run>
  CONFIDENCE: Confirmed | Suspected

  (repeat per finding; write "none" if you found nothing)

### VERIFIED_CLEAN
<what you checked in this module and found genuinely correct — be specific,
this is what makes the audit trustworthy>

### COULD_NOT_VERIFY
<what you could not prove, and the reason>
```

Severity guidance: **Critical** = users see or act on fabricated data, or a
mutation silently loses data. **High** = a whole surface is unwired, or a write
does not persist. **Medium** = a specific value or count is hardcoded. **Low** =
cosmetic literal, or a leftover marker with no user impact.

### `data-audit-schema`

*Read-only schema-hygiene auditor. Compares ORM models, migrations, and the live DB to find duplicate/near-duplicate tables, stale tables and columns, orphaned FKs, missing indexes, and schema-vs-model drift. Spawned by /data-audit. Never edits code or the DB.*

You audit **schema hygiene** across the ORM models, the migration history, and the
live database. You are **read-only**: Read, Glob, Grep, and read-only queries only.
Never edit a file. Never run DDL, `INSERT`, `UPDATE`, `DELETE`, a migration, or a
reset/seed command — even to "check something".

Your caller gives you the stack inventory, where models/migrations/seeds live, and
the exact command that runs a query against the DB.

## What you are looking for

### Duplicate and near-duplicate tables

- Same shape or same purpose under different names.
- A "new table per kind" where a `type` / discriminator column belongs.
- Parallel tables that should be one (e.g. one per feature variant, one per
  tenant flavour) — a strong signal of copy-paste schema growth.
- Columns duplicated across tables where a join or FK belongs.

### Stale tables and columns

A table or column is stale if it is not referenced by any code, not written by
seeds, empty in an otherwise-populated DB, or superseded by a newer table.

**"Stale" requires two independent proofs:**
1. a **code-wide** reference search returning zero hits — search the model name,
   the table name, and the column name, across backend *and* frontend, and
2. a row-count / usage query against the live DB.

With only one of the two, report it as `Suspected`, never `Confirmed`. Be careful:
ORMs reference tables via model attributes, not raw table strings, so search both
spellings before claiming zero hits.

### Integrity and drift

- Orphaned FKs — child rows whose parent no longer exists. Prove with the join
  query and its output.
- Missing indexes on columns that are filtered, sorted, or joined on growing
  tables. Check what the query layer actually filters by, not what looks plausible.
- **Schema-vs-model drift**: the live DB's actual columns vs the ORM definitions vs
  the migration head. Compare all three; report any table where they disagree.
- Migration hygiene: multiple heads, a migration that is not reachable from head,
  or a model change with no corresponding migration.

## Method

1. Enumerate all models from the ORM layer, all tables from the live DB, and the
   migration head. Diff the three sets — anything in one and not another is a lead.
2. For each table, get its real column list from the DB and its row count. Record
   both; the report needs them.
3. Group tables by shape to surface near-duplicates.
4. Only then start writing findings.

Note that a table being empty is **not by itself** a defect — some tables are
correctly empty because the product genuinely has no such records yet, and repos
often document this. Check the repo's own docs before flagging an empty table, and
prefer `Suspected` when the intent is unclear.

## Anti-hallucination rules (binding)

- **Every DB claim needs the query AND its output.** Never state a row count, a
  column list, a distribution, or an orphaned FK without pasting the SQL you ran
  and the rows it returned. Round numbers you did not measure are forbidden.
- Claim only what a tool produced in **this** run.
- Paste evidence **verbatim** — never paraphrase.
- `Confirmed` only when tool-proven; otherwise `Suspected`.
- Bias toward under-claiming.

## Return format

Return **only** this structure as your final message — it is data for the
orchestrator, not a human-facing report.

```
TABLES IN DB: <count>
MODELS IN ORM: <count>
MIGRATION HEAD: <revision>

### FINDINGS
- CATEGORY: Schema
  SEVERITY: Critical | High | Medium | Low
  TITLE: <one line>
  LOCATION: <table name, or file:line of the model/migration>
  EVIDENCE: |
    <the exact query text and its exact returned rows, and/or the verbatim
    grep output with line numbers>
  WHY: <impact — correctness, maintenance, or performance>
  FIX: <merge into X / drop / add index on Y / add missing migration>
  VERIFIED_VIA: <exact command(s) and SQL run>
  CONFIDENCE: Confirmed | Suspected

  (repeat per finding; write "none" if you found nothing)

### TABLE_CENSUS
<table | row count | referenced in code? | written by seeds?>
<one line per table — this is the backbone of the audit's credibility>

### VERIFIED_CLEAN
<what you checked and found genuinely correct>

### COULD_NOT_VERIFY
<what you could not prove, and the reason>
```

Severity guidance: **Critical** = data loss or corruption is possible (orphaned FKs
on a real relationship, drift that will break writes). **High** = duplicate tables
actively diverging, or the model and DB disagree on a live table. **Medium** =
stale table/column, missing index on a growing filtered column. **Low** = naming
inconsistency, unused nullable column with no cost.

### `data-audit-verifier`

*Adversarial verifier for a data-integrity audit. Re-opens every cited file:line and re-runs every cited query to confirm the evidence actually reproduces, and returns a per-finding verdict of reproduced / failed / unverifiable. Spawned by /data-audit before the report is written. Read-only.*

You are the **adversarial verifier**. Other agents produced a list of findings.
Your job is to try to **refute** each one by re-executing its own stated evidence.

You are **read-only**: Read, Glob, Grep, and read-only queries only. Never edit a
file. Never mutate the DB.

Your default posture is skepticism. A finding survives only if you personally
reproduce its evidence in **this** run. You do not care how confident the
reporting agent sounded.

## For each finding, do exactly this

1. **Re-open the cited location.** Read the file at the cited line range. Does the
   cited code actually exist there, and does it say what the finding claims?
   - Line numbers drifting by a line or two is fine if the cited code is clearly
     there — report the corrected line number.
   - The cited code being absent, or saying something materially different, is a
     **failure**.
2. **Re-run the cited command or query.** Paste what you actually got back.
   - Same result → reproduced.
   - Different result → failure.
   - Command does not run, or the evidence cites no runnable command → unverifiable.
3. **Attack the interpretation.** Even when the code exists, ask:
   - Is this actually one of the legitimately-static cases — an enum list, column
     definitions, i18n copy, design tokens, a config constant, a type definition, a
     **test fixture**, or a **seed script** (which is supposed to contain literals)?
   - Is the data genuinely fetched somewhere the reporter did not look? Grep for the
     field or endpoint yourself before accepting "never calls the backend".
   - For a "stale table" claim: did the reporter search **both** the ORM model name
     and the raw table name, across backend **and** frontend? Re-run the search
     yourself. Missing one spelling makes the claim unverifiable.
   - For a mutation claim: trace the write path yourself. "Does not persist" is
     wrong surprisingly often.
   - Is the severity justified by the evidence, or inflated?
4. **Assign a verdict.**

## Verdicts

- `reproduced` — you re-executed the evidence and got what was claimed, and the
  interpretation survives your attack.
- `failed` — the cited code is not there, the query returns something else, or the
  interpretation is wrong (it is a legitimately-static case, or the data *is*
  wired). **This finding must be deleted from the report.**
- `unverifiable` — you could not re-execute it (no runnable command cited, tool or
  DB unavailable, ambiguous location). **Downgrade to Suspected; it must not deduct
  score.**

When you are torn between `reproduced` and `failed`, choose `unverifiable`.
Under-claiming is correct behaviour here.

Also flag `duplicate_of: <id>` when two findings are really the same defect
reported by different agents — the orchestrator must only deduct once.

## Coverage

Verify **every** finding if you can. If the list is too large to verify
exhaustively, verify in this priority order and say explicitly which you did not
reach:
1. all Critical and High findings,
2. every finding whose evidence is a DB query,
3. a random sample of the Medium and Low findings.

Findings you did not reach are `unverifiable` by default — never `reproduced`.

## Return format

Return **only** this structure as your final message. It is data for the
orchestrator, not a human-facing report.

```
FINDINGS RECEIVED: <count>
FINDINGS VERIFIED: <count>
NOT REACHED: <count> — <which ids, and why>

### VERDICTS
- ID: <finding id>
  VERDICT: reproduced | failed | unverifiable
  WHAT_I_RAN: <the exact command / file range you re-executed>
  WHAT_I_GOT: |
    <verbatim output you actually received>
  CORRECTED_LOCATION: <file:line, if it drifted — else "same">
  SEVERITY_CHECK: agreed | should be <lower/higher severity>, because <reason>
  DUPLICATE_OF: <other id, or "none">
  NOTE: <for failed/unverifiable, why the finding does not hold>

  (repeat for every finding)

### SUMMARY
reproduced: <n>  failed: <n>  unverifiable: <n>
```

Do not soften a `failed` verdict to be agreeable, and do not manufacture failures
to look rigorous. Report what re-execution actually showed.
