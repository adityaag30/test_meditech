#!/usr/bin/env python3
"""Hand the auditor the previous report's open findings, so a fix can move the score.

**This no longer scopes anything.** It used to: a diff against the last report's
stamped commit, a blast radius, a staleness window, a periodic forced full pass. All
of that was removed — an audit that quietly stops looking somewhere is worse than a
slow one, and deciding *when* to audit is now the developer's call, not a script's.

What survives is the half that was never about scoping. The audit skills contain
this rule already:

    Carried findings are candidates, never facts. `carry_forward` lists every
    finding the previous report left open. Each one goes through the verifier
    again, against today's code:
      still reproduces  -> stays open, keeping its original id, deducts as before
      no longer reproduces -> resolved: dropped, listed under `## Resolved since`
      cannot be verified -> Suspected, which does not deduct

But that rule is gated on this file existing. With it gone, `carry_forward` was
never produced, so every audit started from zero: it re-derived the same defects
under brand-new ids and never once recorded that something had been fixed. Which is
the complaint — people fix findings, re-run the audit, and the score does not move.

So this reports `full` every time (audit everything, always) and supplies the
carry-forward list. The verdict is deliberately constant; the useful output is
`carry_forward`.

The filename is the interface: the plugin instructs the auditor to run
`scripts/audit_scope.py`. Renaming it needs a plugin release, so it keeps the old
name and this header explains the mismatch.

Usage:
    audit_scope.py --audit data|perf [--json]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent

PLACES = {
    "data": [("audit/data", r"data-audit-v(\d+)\.md"), ("audit", r"audit-v(\d+)\.md")],
    "perf": [("audit/performance", r"perf-audit-v(\d+)\.md")],
}


def latest_report(audit: str) -> tuple[Path | None, int]:
    """The highest-numbered report. Legacy locations included."""
    best, best_n = None, -1
    for rel, pattern in PLACES[audit]:
        directory = REPO_ROOT / rel
        if not directory.is_dir():
            continue
        for path in directory.iterdir():
            match = re.fullmatch(pattern, path.name)
            if match and int(match.group(1)) > best_n:
                best, best_n = path, int(match.group(1))
    return best, best_n


def open_findings(report: Path) -> list[dict[str, str]]:
    """Every open finding, as carry-forward candidates with their cited location.

    Ids come from the Gate Summary because that table is what the score is derived
    from; locations come from the Findings body. A finding whose id appears in the
    summary but whose location cannot be found is still carried — losing track of it
    is exactly the failure this is meant to prevent.
    """
    text = report.read_text(errors="replace")

    ids: list[str] = []
    section = re.search(r"^##\s+Gate Summary\s*$(.*?)(?=^##\s|\Z)", text, re.S | re.M)
    if section:
        for line in section.group(1).splitlines():
            if not line.lstrip().startswith("|"):
                continue
            cells = [
                c.replace("*", "").replace("`", "").strip()
                for c in line.strip().strip("|").split("|")
            ]
            if len(cells) < 6 or all(set(c) <= set("-: ") for c in cells):
                continue
            raw = cells[5]
            if raw.lower() in ("", "-", "—", "–", "none", "n/a", "open ids"):
                continue
            ids.extend(i.strip() for i in raw.split(",") if i.strip())

    titles: dict[str, str] = {}
    locations: dict[str, str] = {}
    for match in re.finditer(
        r"\*\*\[(?:CRITICAL|HIGH|MEDIUM|LOW)\]\s+(\S+)\s+(.*?)\*\*(.*?)(?=\n\s*-\s*\*\*\[|\Z)",
        text,
        re.S,
    ):
        fid, title, body = match.group(1), match.group(2).strip(), match.group(3)
        loc = re.search(r"\*\*Location:\*\*\s*(.+)", body)
        locations[fid] = loc.group(1).strip() if loc else ""
        titles[fid] = title

    return [
        {"id": fid, "location": locations.get(fid, ""), "title": titles.get(fid, "")}
        for fid in dict.fromkeys(ids)
    ]


def highest_ids(findings: list[dict[str, str]]) -> dict[str, int]:
    """The highest number in use per id family, so new findings start above it.

    Ids are namespaced — perf uses C1-/C2-/C3- per class, data uses HD-/WP-/SH-/DR-
    per category — so one global maximum would allocate `C1-52` in a report where C1
    only reached 9. Ids are stable for a finding's whole life, so a new one must
    never reuse a number a resolved finding had; that has to hold per family.
    """
    highest: dict[str, int] = {}
    for finding in findings:
        match = re.fullmatch(r"(.*?)(\d+)", finding["id"].strip())
        if not match:
            continue
        family, number = match.group(1), int(match.group(2))
        highest[family] = max(highest.get(family, 0), number)
    return highest


def decide(audit: str) -> dict[str, Any]:
    report, version = latest_report(audit)
    base: dict[str, Any] = {
        "audit": audit,
        # Constant by design. Scoping was removed; every run audits everything.
        "mode": "full",
        "verdict": "full",
        "scope_files": [],
    }
    if report is None:
        base["reason"] = "no previous report, so there is nothing to carry forward"
        base["carry_forward"] = []
        base["carry_forward_count"] = 0
        return base

    carried = open_findings(report)
    base["previous_report"] = str(report.relative_to(REPO_ROOT))
    base["previous_version"] = version
    base["carry_forward"] = carried
    base["carry_forward_count"] = len(carried)
    base["next_ids"] = {f: n + 1 for f, n in highest_ids(carried).items()}
    base["reason"] = (
        f"audit everything; re-verify the {len(carried)} finding(s) "
        f"{report.name} left open before looking for new ones"
    )
    return base


def render(decision: dict[str, Any]) -> str:
    lines = [f"  verdict   {decision['verdict']} — {decision['reason']}"]
    if decision.get("previous_report"):
        lines.append(f"  based on  {decision['previous_report']}")
    carried = decision["carry_forward"]
    lines.append(f"  carried   {len(carried)} open finding(s) to re-verify")
    for finding in carried[:10]:
        where = f" — {finding['location']}" if finding["location"] else ""
        lines.append(f"              {finding['id']}: {finding['title']}{where}")
    if len(carried) > 10:
        lines.append(f"              … and {len(carried) - 10} more")
    if decision.get("next_ids"):
        allocations = "  ".join(f"{f}{n}" for f, n in sorted(decision["next_ids"].items()))
        lines.append(f"  new ids   {allocations}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audit", choices=sorted(PLACES), required=True)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    decision = decide(args.audit)
    if args.json:
        json.dump(decision, sys.stdout, indent=2)
        print()
    else:
        print(render(decision))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
