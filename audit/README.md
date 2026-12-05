# Deploy audits

Two audits describe this repo's health, and both are expected to exist before an
ECR push:

- **Data integrity** — proves the app is genuinely DB-driven, not faking screens
  with hardcoded, mock or stale data.
- **Performance** — proves growing data paths are bounded, indexed, and not
  loading, scanning or rendering full datasets.

They are produced **deliberately**. A push does not generate them, does not judge
whether they are old enough, and is never blocked by them: it prints what exists
and ships the image.

## Files

```
audit/data/data-audit-v001.md          audit/performance/perf-audit-v001.md
audit/data/data-audit-v002.md          audit/performance/perf-audit-v002.md
```

The **highest number is current**. Earlier versions are the trail showing how the
score moved, so don't edit them. Reports are committed; a human reviews first.

An audit writes `audit.md` or `perf-audit.md` at the repo root. That is staging,
not a record — it gets promoted into the versioned copy and removed. Both root
paths are gitignored, so a checkout never recreates one.

## Producing a report

```bash
# during a push — generated first, in parallel, then the image ships
./scripts/push_to_ecr.sh --run-audits
./scripts/push_to_ecr.sh --run-data-audit
./scripts/push_to_ecr.sh --run-perf-audit

# on its own, in the foreground with a live log
bash scripts/audit_background.sh data
bash scripts/audit_background.sh perf
```

Or from a Claude Code session:

```
/data-audit
/perf-audit
```

That is the whole procedure. When the session finishes writing the report, a `Stop`
hook files it as the next version and posts it to the channel — the skills write
`audit.md` / `perf-audit.md` at the repo root and know nothing about this repo's
version scheme, so something has to bridge the two, and a step a human has to
remember is a step that gets skipped. `scripts/audit_publish.sh` still exists and
is safe to run by hand if the hook was disabled.

A full audit takes **30–45 minutes**. Two together take longer each — performance
measured 28 minutes alone and 49 alongside the data audit — because they compete
for the same machine. Running them in parallel still wins on total elapsed.

Keep the laptop lid open. Sleep protection covers idle sleep, not a closed lid.

## Reading a report

```bash
bash scripts/ecr_quality_gate.sh              # both
bash scripts/ecr_quality_gate.sh --audit perf # one
```

The summary prints each report's score, grade, open findings, version and date. It
**re-derives every score from the report's own finding counts**, so a report that
claims 63 when its counts imply 40 says so. That is the only judgement made here;
everything else is display.

Thresholds, for reading a score: overall 90 and every category 85, with deductions
of Critical 25 · High 12 · Medium 5 · Low 2. Nothing enforces them unless you ask.

## Slack

Every push posts a deployment message to `#ai-labs-<env>-rl` carrying the same
summary. When an audit is generated, its report is posted into that thread with the
`.md` attached.

Nothing Slack-related can fail a push. No token, no channel, no network, refused
message: it warns and carries on.

The bot token comes from the `SLACK_ENV_BOT_TOKEN` variable on
`scaler_rl_env_generator`, read with `gh` — so nobody configures credentials. Audits
run as whoever is logged into `claude` on the machine; no API tokens are stored.

## Carrying findings forward

Every run re-checks the previous report before looking for anything new.
`scripts/audit_scope.py --audit <data|perf> --json` hands the auditor the open
findings from the newest versioned report, and the skills re-verify each one against
today's code:

| Outcome | Effect |
|---|---|
| still reproduces | stays open, **keeps its original id**, deducts as before |
| no longer reproduces | **resolved** — dropped, and listed under `## Resolved since <report>` |
| cannot be verified | `Suspected`, which does not deduct |

Ids are stable for a finding's whole life and allocated per family, so `C1-9` in
v002 is the same defect as `C1-9` in v003, and a new C1 finding starts at `C1-10`
rather than reusing a number a resolved finding had.

This is what makes a fix show up. Without it an audit starts from zero, re-derives
the same defects under new ids, and never records that anything was fixed — so the
score does not move no matter how much work went in.

Despite the filename, this script no longer scopes anything: no diff, no blast
radius, no staleness window. Every run audits everything. The name is the interface
the plugin looks for, and renaming it needs a plugin release.

## Why a score can sit still

Each category clamps at 0, so deductions past 100 are invisible. On the current
reports:

| Category | Deductions | Invisible |
|---|---|---|
| C3 full scans (weight 40%) | 271 | 171 points |
| Wiring & persistence (weight 30%) | 163 | 63 points |

So a developer must clear 171 points of C3 — roughly 14 Highs — before that score
moves by one. Fixing ten real defects looks exactly like fixing none.

The scale is not changed to paper over this: it is gate-enforced and baked into both
audit skills, and a score that moves for a different reason each release is worse
than one that saturates. Instead the summary reports the movement the score cannot
show — `since vNNN: X resolved · Y new · Z still open`, plus a line naming how many
points sit below the floor. The number stays comparable across reports; the work
becomes visible anyway.

## Retired

These no longer exist. Passing a retired flag fails with `Unknown option` and
the usage text — a flag that is accepted but does nothing is worse than one that
is gone, because it lets someone believe they changed the run.

| Retired | Why |
|---|---|
| `--skip-data-audit` · `--skip-performance-audit` · `--skip-quality-gates` | Nothing runs by default, so there was nothing to skip. |
| `--serial` | Requested audits always run in parallel. |
| `--block` | A flag can only block whoever types it, and nobody pushing volunteers to be refused. Enforcement belongs where the developer does not control it. |
| `AUDIT_MAX_AGE_DAYS` and the freshness window | A push no longer judges a report's age. |
| Drift detection, diff scoping, blast radius | All existed to decide *when* an audit should run — a question a push no longer asks. |

## What this trades away

Nothing warns you that a report is old, or that it describes code you have since
changed. Reports are exactly as current as the last person who ran one. That is the
cost of the simpler model, and it holds only while the habit of producing reports
before a push holds.

## Files that make it work

| Script | Does |
|---|---|
| `scripts/audit_report.py` | Reads the newest reports, prints the summary, re-derives each score |
| `scripts/ecr_quality_gate.sh` | Calls the above; handles `--audit` |
| `scripts/audit_background.sh` | Generates one audit: scratch → census → run → version → post |
| `scripts/audit_inventory.py` | The census both audits read, built in ~1.6 s |
| `scripts/audit_slack.py` | Deployment message, threaded reports, failure notices |
| `scripts/audit_render.py` | Writes a report from findings JSON, deriving scores in code |
| `scripts/audit_publish.sh` | Files and announces a report; run automatically by the `Stop` hook |
| `scripts/sync_audit_skills.py` | Keeps the in-repo skills matching the plugin |
