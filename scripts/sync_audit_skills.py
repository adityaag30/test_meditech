#!/usr/bin/env python3
"""Regenerate the in-repo audit skills from the installed plugin commands.

There are three ways to start an audit and they had drifted into three different
sets of instructions:

    ./scripts/push_to_ecr.sh   -> plugin command  (the real one)
    /data-audit                -> .claude/skills/data-audit/SKILL.md
    codex                      -> .codex/skills/data-audit/SKILL.md

The cost of that drift is not theoretical. The in-repo data skill never told the
model to emit `## Gate Summary`, so a manual `/data-audit` produced a report the
gate rejects outright — a wasted multi-minute run. The in-repo perf skill never
stated a deduction scale, so the model invented one, and the resulting
perf-audit.md contradicts the gate on all three classes.

So the plugin command is the single source of truth and the two skill copies are
generated from it. `--check` fails when they have drifted, which is what makes the
rule enforceable rather than aspirational.

Usage:
    python3 scripts/sync_audit_skills.py            # regenerate both copies
    python3 scripts/sync_audit_skills.py --check    # exit 1 if they have drifted
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
PLUGIN_CACHE = Path.home() / ".claude" / "plugins" / "cache" / "scalerailabs"

# plugin directory -> (command file stem, skill directory name)
SOURCES = (
    ("data-integrity-audit", "data-audit", "data-audit"),
    ("performance-audit", "perf-audit", "perf-audit"),
)

OUTPUT_POLICY = """For any suggested user-facing fix, follow AGENTS.md's **Public app output and seed
data** policy: use product meaning in text and new API/schema/storage/MCP names;
keep gap/source/deviation notes in `docs/` only. Preserve legitimate product terms
and existing operational contracts."""

GENERATED_BANNER = (
    "<!-- GENERATED FILE — do not edit.\n"
    "     Source: the {plugin} plugin's commands/{stem}.md\n"
    "     Regenerate: python3 scripts/sync_audit_skills.py\n"
    "     Editing this file by hand is how the copies drifted apart before: the\n"
    "     gate parses sections this text must produce, and a hand-edit that drops\n"
    "     one wastes a full audit run. -->"
)

# Codex has no Task/Agent subagents, so the parallel-fan-out instructions cannot
# be followed there. Say what to do instead rather than leaving it ambiguous.
CODEX_NOTE = """
---

## Running under Codex

Codex has no in-process subagent tool, but it does have `codex exec` — a
non-interactive run of itself. That is the fan-out. Every "spawn one subagent per
module" step above becomes one background `codex exec` per module, which keeps the
parallelism the plan depends on:

```bash
mkdir -p .audit-cache/codex
for module in "${MODULES[@]}"; do
  codex exec "$(cat .audit-cache/codex/brief-${module}.md)" \
    > ".audit-cache/codex/out-${module}.json" 2>&1 &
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
"""


def latest_version_dir(plugin: str) -> Path | None:
    root = PLUGIN_CACHE / plugin
    if not root.is_dir():
        return None
    versions = sorted(
        (d for d in root.iterdir() if d.is_dir()),
        key=lambda d: [int(p) if p.isdigit() else 0 for p in d.name.split(".")],
    )
    return versions[-1] if versions else None


def split_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---"):
        return {}, text
    end = text.find("\n---", 3)
    if end == -1:
        return {}, text
    raw, body = text[3:end], text[end + 4:]
    meta = {}
    for line in raw.splitlines():
        if ":" in line:
            key, _, value = line.partition(":")
            meta[key.strip()] = value.strip().strip('"')
    return meta, body.lstrip("\n")


CLAUDE_BRIEF_PREAMBLE = (
    "Verbatim from the plugin's agent definitions, so this file stands on its own.\n"
    "When the plugin is installed these agents exist and the plan above spawns them\n"
    "by name — that is the fast path and it stays preferred. When it is not (a fresh\n"
    "clone, an unreachable marketplace), spawn plain subagents and give each one the\n"
    "matching brief below. A missing marketplace must not mean a missing audit."
)

CODEX_BRIEF_PREAMBLE = (
    "Verbatim from the plugin's agent definitions. Codex has no agent registry, so\n"
    "these named agents do not exist here: apply the matching brief yourself wherever\n"
    "the plan says to spawn that agent."
)


def agent_briefs(version_dir: Path, codex: bool) -> str:
    """The plugin's agent definitions, inlined so a skill copy stands alone.

    Without them a copy that merely names `data-audit-module` and friends drops
    ~3,600 words of instruction — the actual checklists — and runs a much shallower
    audit while still looking complete. That is silent, which is what makes it worth
    carrying the duplication.
    """
    agents_dir = version_dir / "agents"
    if not agents_dir.is_dir():
        return ""
    sections = []
    for agent in sorted(agents_dir.glob("*.md")):
        meta, body = split_frontmatter(agent.read_text())
        name = meta.get("name", agent.stem)
        sections.append(
            f"### `{name}`\n\n"
            f"*{meta.get('description', '').strip()}*\n\n"
            f"{body.strip()}\n"
        )
    if not sections:
        return ""
    preamble = CODEX_BRIEF_PREAMBLE if codex else CLAUDE_BRIEF_PREAMBLE
    return (
        "---\n\n## Subagent briefs, inlined\n\n"
        f"{preamble}\n\n" + "\n".join(sections)
    )


def build(
    plugin: str,
    stem: str,
    body: str,
    description: str,
    codex: bool,
    version_dir: Path | None = None,
) -> str:
    # A skill has no $ARGUMENTS placeholder — it is invoked conversationally.
    body = body.replace("`$ARGUMENTS`", "the scope argument")
    body = body.replace("$ARGUMENTS", "the scope argument")
    trigger = (
        "Use when asked to audit data integrity, prove a clone is really "
        "backend-integrated, or produce audit.md."
        if stem == "data-audit"
        else "Use when asked to audit performance or scalability, or to produce "
        "perf-audit.md."
    )
    parts = [
        "---",
        f"name: {stem}",
        f"description: {description} {trigger}",
        "---",
        "",
        OUTPUT_POLICY,
        "",
        GENERATED_BANNER.format(plugin=plugin, stem=stem),
        "",
        body.rstrip(),
        "",
    ]
    if codex:
        parts.append(CODEX_NOTE.strip() + "\n")
    if version_dir is not None:
        briefs = agent_briefs(version_dir, codex)
        if briefs:
            parts.append(briefs)
    return "\n".join(parts)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="exit 1 if copies drifted")
    args = parser.parse_args()

    missing_plugins, drifted, written = [], [], []
    for plugin, stem, skill_dir in SOURCES:
        version_dir = latest_version_dir(plugin)
        source = version_dir / "commands" / f"{stem}.md" if version_dir else None
        if source is None or not source.is_file():
            missing_plugins.append(plugin)
            continue

        meta, body = split_frontmatter(source.read_text())
        description = meta.get("description", f"{stem} audit.")
        for target_root, codex in (
            (REPO_ROOT / ".claude" / "skills", False),
            (REPO_ROOT / ".codex" / "skills", True),
        ):
            target = target_root / skill_dir / "SKILL.md"
            content = build(plugin, stem, body, description, codex, version_dir)
            current = target.read_text() if target.is_file() else ""
            if current == content:
                continue
            rel = target.relative_to(REPO_ROOT)
            if args.check:
                drifted.append(str(rel))
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content)
                written.append(f"{rel}  ({len(content.splitlines())} lines)")

    if missing_plugins:
        print(
            "sync_audit_skills: these plugins are not installed, so their skills "
            f"cannot be regenerated: {', '.join(missing_plugins)}\n"
            "  claude plugin marketplace update scalerailabs\n"
            "  " + "\n  ".join(
                f"claude plugin install {p}@scalerailabs" for p in missing_plugins
            ),
            file=sys.stderr,
        )
        return 2

    if args.check:
        if drifted:
            print(
                "sync_audit_skills: these copies have drifted from the plugin "
                "commands:\n  " + "\n  ".join(drifted)
                + "\n  Regenerate: python3 scripts/sync_audit_skills.py",
                file=sys.stderr,
            )
            return 1
        print("sync_audit_skills: in-repo skills match the installed plugin commands")
        return 0

    if written:
        print("regenerated from the installed plugin commands:")
        for line in written:
            print(f"  {line}")
    else:
        print("already in sync — nothing to regenerate")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
