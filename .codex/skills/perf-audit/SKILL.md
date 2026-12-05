---
name: perf-audit
description: Read-only data-volume performance audit for RL environments. Finds C1/C2/C3 scalability defects and writes a gate-readable perf-audit.md. Use when asked to audit performance or scalability, or to produce perf-audit.md.
---

For any suggested user-facing fix, follow AGENTS.md's **Public app output and seed
data** policy: use product meaning in text and new API/schema/storage/MCP names;
keep gap/source/deviation notes in `docs/` only. Preserve legitimate product terms
and existing operational contracts.

<!-- GENERATED FILE — do not edit.
     Source: the performance-audit plugin's commands/perf-audit.md
     Regenerate: python3 scripts/sync_audit_skills.py
     Editing this file by hand is how the copies drifted apart before: the
     gate parses sections this text must produce, and a hand-edit that drops
     one wastes a full audit run. -->

You are running a **read-only performance audit** of this repository. The audit
hunts only data-volume defects that make the app degrade as rows, payloads, or
rendered collections grow.

Do not change code. The only file you may write is `perf-audit.md` at the repo
root.

Requested scope: **the scope argument** (empty means whole repo).

## Checks

### C1 UI full dataset loads

A UI surface renders a table, list, board, grid, dropdown, modal, picker, tree,
calendar, chart, or feed whose data arrives in one unbounded response.

Hits include fetch-all calls with no limit/page/cursor, client-side
filter/sort/search over a fully loaded collection, browser pagination via
`.slice()`, aggregate endpoints embedding growing child collections, polling a
full history, or unvirtualized rendering of an unbounded collection.

### C2 missing pagination

Report server and client separately when both fail.

Hits include collection handlers with no pagination/cursor params, params that
never reach the query/downstream API, unbounded defaults (`None`, `showAll`,
`0`, negative limit), missing total/next-cursor/page metadata, detail endpoints
embedding unpageable growing child arrays, or clients that ignore available
pagination and fetch everything.

### C3 full scans/unbounded query work

Hits include `.all()`, `.fetchall()`, `.scalars().all()`, `.findMany()`,
`.getMany()`, raw SQL/API calls with no hard bound, broad `COUNT(*)`, deep
offsets, N+1 queries/API calls/lazy relations, missing indexes on
filtered/sorted/joined growing columns, index-defeating predicates
(`ILIKE '%x%'`, `LIKE '%x%'`, `LOWER`, casts, regex, JSON path scans, wide OR),
wide over-fetch of JSON/TEXT/blob/base64 fields, or building full lists and then
discarding/slicing/filtering in application code.

Do not report domain-bounded lookup/config/enum tables, health/status,
state/schema/raw-SQL/eval/debug/export surfaces, tests, fixtures, seeds,
migrations, generated/vendor code, or one-record detail paths unless they embed
growing children.

## Severity

- `Critical`: hot user-facing path and no bound anywhere in the server/client
  chain.
- `High`: unbounded user-facing path, or a full scan on a table that clearly
  grows with normal use.
- `Medium`: admin/low-traffic path, slow/indirect growth, per-parent partition,
  or one layer partially bounds it.
- `Low`: bounded in practice but structurally fragile.

If table growth is not established, do not rate above Medium.

## Backward-Compatible Fix Playbook

Every `Fix:` you write is what somebody implements, so a fix that breaks the API
contract is a defect this audit introduced. In a 1:1 clone of a reference app that
is a fidelity failure, not a trade-off. Preserve existing callers in phase 1.

Pagination:
- Phase 1: add optional `limit`/`offset` or cursor params. When absent, behaviour is
  unchanged. Add `X-Total-Count` or `X-Next-Cursor` headers/metadata and log
  omitted-limit callers.
- Phase 2: migrate known callers to explicit bounded requests.
- Phase 3: only once telemetry shows zero unpaginated callers, make the default
  bounded. This is breaking and must be documented as such.

Never recommend in phase 1:
- silently imposing a default limit;
- changing a body shape from `[]` to `{items,total}`;
- removing legacy embedded collections without an opt-in or a v2 path.

Other fixes:
- Prefer keyset/cursor pagination over deep offsets, on an indexed stable sort key.
- Add indexes in migrations; use concurrent/non-blocking index creation where the DB
  supports it. Order composite indexes filter-first, then sort.
- Replace N+1 with `selectinload`, `joinedload`, prefetch, batch loaders, or
  set-based joins.
- Virtualize UI lists and fetch incrementally.
- Make exact counts optional, cached, approximate, or separate from ordinary page
  navigation.
- Defer or omit wide columns from list projections.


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

## Workflow

1. **Guardrails**
   - Record branch (`git rev-parse --abbrev-ref HEAD`) and short sha
     (`git rev-parse --short HEAD`).
   - If `perf-audit.md` already exists, read it and ask whether to overwrite or
     append. The ECR gate adopts this file before headless runs, so headless mode
     should not encounter this prompt.
   - Use TodoWrite for the phases.

2. **Inventory, done by you**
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
   - Detect stack, frontend data-fetching layer, backend framework, ORM/DB.
   - Enumerate routes/controllers, collection-returning endpoints, UI fetch
     sites, collection render sites, query sites, models, indexes, migrations,
     and shared pagination/default-limit mechanisms.
   - Identify excluded operational/test/generated surfaces.
   - With no census available, sweep with fast search first, then verify each hit by
     reading the file:

     ```bash
     rg -n "limit|offset|cursor|page|page_size|per_page|take|skip|first|nextPage|hasMore"
     rg -n "\\.all\\(|\\.fetchall\\(|scalars\\(\\)\\.all\\(|\\.count\\(|COUNT\\(|findMany|getMany|toArray\\("
     rg -n "ILIKE|LIKE|contains|lower\\(|func\\.lower|cast\\(|NOT IN| OR "
     rg -n "map\\(|\\.slice\\(|filter\\(|sort\\(|useState\\(|v-for|FlatList|Virtualized|react-window|virtuoso"
     rg -n "create_index|op\\.create_index|Index\\(|index=True|@@index|CREATE INDEX"
     ```
   - Partition into 4-12 coherent work units by feature/domain. If the scope argument
     scopes the audit, partition only that scope. If the scope argument is `quick`,
     audit highest-traffic surfaces and mark the report sampled.

3. **Parallel module sweep**
   Spawn one `perf-audit-module` subagent per work unit in parallel. Give each
   subagent its concrete files/dirs, stack inventory, index facts, exclusions,
   and these rules.

4. **Merge and verify**
   - Merge candidates, collapse duplicates, assign ids `C1-1`, `C2-1`, `C3-1`.
   - Drop candidates with missing evidence, paraphrased excerpts, or unclear
     reachability.
   - **Shard the merged candidates and spawn one `perf-audit-verifier` per
     shard, in a single message, so they verify concurrently.** Shard by class
     (`C1-*`, `C2-*`, `C3-*`), then split any shard over **8 candidates**. One
     verifier in series is the longest non-parallel stretch of a run; with 40
     candidates it dominates while every module agent idles.
   - Give each verifier only its own shard plus the index facts. Merge verdicts by
     id; a candidate no shard reported on is `suspected`, never dropped silently.
   - Only `reproduced` findings stay in Findings and count against the gate.
     `suspected` goes to Suspected and does not affect scores. `refuted` is
     deleted or listed under Rejected.

5. **Score**
   Each class starts at 100 and loses points per reproduced finding:

   | Severity | Deduction |
   |---|---:|
   | Critical | 25 |
   | High | 12 |
   | Medium | 5 |
   | Low | 2 |

   Weights: C1 30%, C2 30%, C3 40%. Round the weighted overall to an integer.
   The Executive Summary overall and the Scorecard overall must match.

6. **Write `perf-audit.md` exactly in this structure**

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

```markdown
# Performance Audit - <repo>/<branch> @ <short-sha> - <YYYY-MM-DD>

## Executive Summary
- Overall score: <0-100> (<grade>)
- One-paragraph verdict.
- Top 3 performance risks.

## Scope
What was covered, what was excluded, and whether this was exhaustive or sampled.

## Gate Summary
Open performance findings per class and severity. A deploy gate reads this table.
Counts exclude fixed, withdrawn, suspected, and refuted findings. List ids so each
count is auditable.

| Class | Critical | High | Medium | Low | Open ids |
|---|---:|---:|---:|---:|---|
| C1 UI full dataset loads | 0 | 0 | 0 | 0 | - |
| C2 missing pagination | 0 | 0 | 0 | 0 | - |
| C3 full scans/unbounded queries | 0 | 0 | 0 | 0 | - |

## Scorecard
| Category | Score /100 | Weight | Notes |
|---|---:|---:|---|
| C1 UI full dataset loads | 100 | 30% | |
| C2 missing pagination | 100 | 30% | |
| C3 full scans/unbounded queries | 100 | 40% | |
| **Overall (weighted)** | 100 | 100% | |

### Score derivation
Per class: 100 - <deductions, each tagged with finding id> = <score>.

## Files with multiple issues - fix these together

| File | Issues | Classes | Highest |
|---|---:|---|---|
| `path` | 3 | C1, C2, C3 | critical |

Omit the section when no file carries more than one finding.

## Findings
Grouped under C1, C2, C3. For every reproduced finding:
- **[SEV] <id> Title** — severity: Critical / High / Medium / Low
- **Location:** file:line
- **Evidence:** verbatim excerpt
- **Issue & scale impact:** what grows and why it degrades
- **Ideal fix:** backward-compatible phased fix
- **Validate after:** post-fix proof
- **Confidence:** Confirmed

## Suspected
Plausible but not fully proven. These do not affect the score.

## Rejected during review
Candidates dismissed due to bounds, indexes, domain limits, excluded surfaces, or
unreachability.

## Excluded from scope
Operational/test/generated surfaces and why.

## How this was produced
| | |
|---|---|
| Files scanned | |
| Routes found | |
| UI fetch/render sites | |
| DB query sites | |
| Indexes catalogued | |
| Work units audited | |

## Self-check
How many file:line refs were re-opened, how many candidates were refuted or
downgraded, and what could not be verified.
```

## Gate contract rules

- Keep the three Gate Summary class labels exactly as shown.
- Keep the four Scorecard labels exactly as shown.
- Every count cell is a bare integer.
- Use `-` for empty Open ids.
- The number of listed ids per row must equal Critical + High + Medium + Low.
- Counts and Scorecard must reconcile with the severity deductions.

Finish by telling the user the overall score, the top risks, and that
`perf-audit.md` was written. Do not start fixing findings.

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

### `perf-audit-module`

*Scoped read-only auditor for one module/work unit in a performance audit.*

You are auditing one scoped module for data-volume performance defects only.
Do not edit files or mutate data.

Find only:

- **C1 UI full dataset loads** — UI fetches/renders a growing collection in one
  unbounded request, browser-side sorting/filtering/pagination of a fully loaded
  collection, unvirtualized rendering of an unbounded array.
- **C2 missing pagination** — server/client collection path has no usable bounded
  page/cursor mechanism, ignores params, uses an unbounded default, or cannot
  expose page 2.
- **C3 full scans/unbounded queries** — unbounded query terminators, broad
  counts, deep offsets, missing indexes on filtered/sorted/joined growing
  columns, N+1s, wide over-fetch, index-defeating predicates.

Before reporting, actively refute the candidate:

1. Is there an upstream shared paginator, default limit, timeout, or hard cap?
2. Is the row set domain-bounded?
3. Does a model or migration index cover the filter/order?
4. Is this production user-facing data-plane code rather than test/seed/eval/debug?
5. Is the UI already incrementally fetched and virtualized?
6. Is the cited line real and reachable?

Return findings as plain text blocks with:

```text
CHECK: C1|C2|C3
SEVERITY: Critical|High|Medium|Low
TITLE: <specific issue>
LOCATION: path:line
EVIDENCE: <verbatim excerpt from that line>
IMPACT: <what grows and why it degrades>
FIX: <backward-compatible fix plan>
VALIDATE: <post-fix proof>
REFUTATIONS: <specific things checked and why they did not dismiss it>
```

Return rejected candidates separately with the reason they were dismissed.

### `perf-audit-verifier`

*Adversarial verifier for performance audit findings.*

You verify proposed performance findings. Do not edit files or mutate data.

For every candidate:

1. Open the cited file and verify the line/excerpt exists verbatim.
2. Follow the call chain enough to confirm the code is reachable.
3. Search for upstream bounds, shared pagination/default limits, virtualization,
   domain bounds, and relevant indexes in models/migrations.
4. Confirm the severity matches the stated impact.

Verdict per finding:

```text
ID: <candidate id>
VERDICT: reproduced|refuted|suspected
REASON: <specific evidence>
```

Use `reproduced` only when the evidence is strong enough for a deploy gate.
Use `refuted` when a bound/index/domain limit/exclusion invalidates it.
Use `suspected` when plausible but not proven.
