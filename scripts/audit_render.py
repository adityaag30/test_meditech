#!/usr/bin/env python3
"""Render an audit report from a findings JSON, doing the scoring in code.

Two problems this solves.

**Speed.** The reports are ~78 KB each and are typed out by the orchestrator token
by token, after every parallel phase has finished — the longest stretch of a run
where nothing else is happening. Emitting a findings list and rendering the prose
mechanically removes that tail.

**Correctness, which matters more.** The gates enforce one deduction scale
(Critical 25 · High 12 · Medium 5 · Low 2) and then cross-check the Scorecard
against the counts the report itself declares. When an audit does that arithmetic
by hand it can disagree with itself, and the gate blocks with
"Gate Summary counts imply 0 but Scorecard says 26" — which is what the current
perf-audit.md does on all three classes, because the in-repo skill never stated a
scale and the model invented one (-20/-6/-1.5/-0.5). Scores computed here are
derived from the findings by construction, so that class of failure cannot occur.

Usage:
    python3 scripts/audit_render.py findings.json              # writes the report
    python3 scripts/audit_render.py findings.json --stdout     # prints instead
    python3 scripts/audit_render.py --schema                   # show input shape
"""

from __future__ import annotations

import argparse
import datetime
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent

# The gates' scale. Do not "improve" these without changing COST in
# scripts/audit_report.py, which re-derives it when reading — they must agree.
COST = {"critical": 25, "high": 12, "medium": 5, "low": 2}
SEVERITY_ORDER = ("critical", "high", "medium", "low")

# audit_type -> (title, output file, {category key: (gate label, weight)})
SPECS: dict[str, dict[str, Any]] = {
    "data": {
        "title": "Data Integrity Audit",
        "out": "audit.md",
        "summary_header": "Category",
        "categories": {
            "hardcoded": ("Hardcoded data", 0.30),
            "wiring": ("Wiring & persistence", 0.30),
            "schema": ("Schema hygiene", 0.20),
            "data": ("Data realism/consistency", 0.20),
        },
        "groups": {
            "hardcoded": "Hardcoded Data",
            "wiring": "Wiring & Persistence",
            "schema": "Schema",
            "data": "Data Quality",
        },
    },
    "perf": {
        "title": "Performance Audit",
        "out": "perf-audit.md",
        "summary_header": "Class",
        "categories": {
            "c1": ("C1 UI full dataset loads", 0.30),
            "c2": ("C2 missing pagination", 0.30),
            "c3": ("C3 full scans/unbounded queries", 0.40),
        },
        "groups": {
            "c1": "C1 UI full dataset loads",
            "c2": "C2 missing pagination",
            "c3": "C3 full scans/unbounded queries",
        },
    },
}

SCHEMA_EXAMPLE = {
    "audit_type": "data",
    "repo": "<repo name>",
    "branch": "main",
    "sha": "9c39803",
    "date": "2026-08-14 (optional, defaults to today)",
    "verdict": "One paragraph of prose for the Executive Summary.",
    "top_risks": ["First risk.", "Second risk.", "Third risk."],
    "scope": {"covered": "...", "not_covered": "...", "exhaustive": True},
    "findings": [
        {
            "id": "WP-1",
            "category": "wiring  (data: hardcoded|wiring|schema|data · perf: c1|c2|c3)",
            "severity": "critical|high|medium|low",
            "title": "Add-shipment form discards Origin and Destination",
            "location": "frontend/components/.../AddShipment.tsx:214",
            "evidence": "verbatim snippet or query output",
            "impact": "what a user meets",
            "fix": "the concrete change",
            "verified_via": "the command or query run",
            "confidence": "Confirmed|Suspected",
        }
    ],
    "verified_clean": ["What was checked and found correct."],
    "rejected": [{"title": "...", "reason": "why it was dropped"}],
    "exclusions": ["Operational/debug surfaces left out of scope."],
    "self_check": "How many refs were re-verified and what was dropped.",
    "appendix": ["Commands and queries run."],
    "notes": {"wiring": "optional short note for the Scorecard row"},
}


def die(message: str) -> None:
    print(f"audit_render: {message}", file=sys.stderr)
    raise SystemExit(2)


def grade(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"


def git(*args: str) -> str:
    try:
        return subprocess.run(
            ("git", *args), cwd=REPO_ROOT, capture_output=True, text=True, check=False
        ).stdout.strip()
    except OSError:
        return ""


def normalise(data: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any]]:
    audit_type = str(data.get("audit_type", "")).lower()
    if audit_type not in SPECS:
        die(f"audit_type must be one of {sorted(SPECS)}, got {audit_type!r}")
    spec = SPECS[audit_type]

    categories = spec["categories"]
    for finding in data.get("findings", []):
        cat = str(finding.get("category", "")).lower()
        sev = str(finding.get("severity", "")).lower()
        if cat not in categories:
            die(
                f"finding {finding.get('id', '?')} has category {cat!r}; "
                f"expected one of {sorted(categories)}"
            )
        if sev not in COST:
            die(
                f"finding {finding.get('id', '?')} has severity {sev!r}; "
                f"expected one of {sorted(COST)}"
            )
        finding["category"] = cat
        finding["severity"] = sev
    return data, spec


def score(data: dict[str, Any], spec: dict[str, Any]) -> dict[str, Any]:
    """Counts, points and scores derived from the findings. No hand arithmetic."""
    categories: dict[str, tuple[str, float]] = spec["categories"]
    counts = {c: dict.fromkeys(SEVERITY_ORDER, 0) for c in categories}
    ids: dict[str, list[str]] = {c: [] for c in categories}

    for finding in data.get("findings", []):
        # Only Confirmed findings deduct; Suspected are reported but not scored.
        if str(finding.get("confidence", "Confirmed")).lower() != "confirmed":
            continue
        counts[finding["category"]][finding["severity"]] += 1
        ids[finding["category"]].append(str(finding.get("id", "?")))

    points = {
        c: sum(COST[s] * n for s, n in counts[c].items()) for c in categories
    }
    derived = {c: max(0, 100 - points[c]) for c in categories}
    raw_overall = sum(derived[c] * categories[c][1] for c in categories)
    # Half-up, and printed identically in both places the gate reads it.
    overall = int(raw_overall + 0.5)
    return {
        "counts": counts,
        "ids": ids,
        "points": points,
        "derived": derived,
        "overall": overall,
        "raw_overall": raw_overall,
    }


def table(rows: list[list[str]], header: list[str]) -> list[str]:
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    out += ["| " + " | ".join(r) + " |" for r in rows]
    return out


def render(data: dict[str, Any], spec: dict[str, Any], s: dict[str, Any]) -> str:
    categories: dict[str, tuple[str, float]] = spec["categories"]
    date = str(data.get("date") or datetime.date.today().isoformat())[:10]
    repo = data.get("repo") or Path(REPO_ROOT).name
    branch = data.get("branch") or git("rev-parse", "--abbrev-ref", "HEAD") or "unknown"
    sha = data.get("sha") or git("rev-parse", "--short", "HEAD") or "unknown"
    overall = s["overall"]

    # Stamp what the report actually measured. The date alone cannot tell a gate
    # whether a report still describes the tree being shipped — fix its findings and
    # the score is wrong within the hour, while the freshness window keeps blocking
    # on it for days. The gates read this line and offer a re-measure instead.
    stamp = data.get("code_fingerprint")
    if not stamp:
        inventory = REPO_ROOT / "scripts" / "audit_inventory.py"
        if inventory.is_file():
            try:
                stamp = subprocess.run(
                    ("python3", str(inventory), "--code-fingerprint"),
                    cwd=REPO_ROOT, capture_output=True, text=True, check=False,
                ).stdout.strip()
            except OSError:
                stamp = ""

    lines: list[str] = [
        f"# {spec['title']} — {repo}/{branch} @ {sha} — {date}",
        "",
    ]
    if stamp:
        lines += [f"Audited-code: `{stamp}`", ""]
    lines += [
        "## Executive Summary",
        "",
        f"- **Overall score: {overall} ({grade(overall)})**",
        "",
    ]
    if data.get("verdict"):
        lines += [str(data["verdict"]).strip(), ""]
    risks = data.get("top_risks") or []
    if risks:
        lines.append("**Top 3 risks**")
        lines.append("")
        lines += [f"{i}. {r}" for i, r in enumerate(risks[:3], start=1)]
        lines.append("")

    scope = data.get("scope") or {}
    lines += ["## Scope", ""]
    if scope.get("covered"):
        lines += [f"**Covered.** {scope['covered']}", ""]
    if scope.get("not_covered"):
        lines += [f"**Not covered.** {scope['not_covered']}", ""]
    lines += [
        "This audit was "
        + ("exhaustive over the stated scope." if scope.get("exhaustive", True)
           else "**sampled**, not exhaustive."),
        "",
    ]

    lines += [
        "## Gate Summary",
        "",
        "Open findings per "
        + ("category" if spec["summary_header"] == "Category" else "class")
        + " per severity. A deploy gate reads this table; the numbers are derived"
        " from the findings below, not written by hand.",
        "",
    ]
    rows = []
    for key, (label, _weight) in categories.items():
        counts = s["counts"][key]
        listed = ", ".join(s["ids"][key]) if s["ids"][key] else "-"
        rows.append(
            [label] + [str(counts[sev]) for sev in SEVERITY_ORDER] + [listed]
        )
    lines += table(
        rows, [spec["summary_header"], "Critical", "High", "Medium", "Low", "Open ids"]
    )
    lines.append("")

    notes = data.get("notes") or {}
    lines += ["## Scorecard", ""]
    rows = []
    for key, (label, weight) in categories.items():
        detail = ", ".join(
            f"{n} {sev}" for sev in SEVERITY_ORDER if (n := s["counts"][key][sev])
        )
        note = str(notes.get(key) or (detail if detail else "clean"))
        rows.append([label, str(s["derived"][key]), f"{int(weight * 100)}%", note])
    working = " + ".join(
        f"{s['derived'][c]}·{categories[c][1]:.2f}" for c in categories
    )
    rows.append([
        "**Overall (weighted)**", str(overall), "100%",
        f"{working} = {s['raw_overall']:.2f}",
    ])
    lines += table(rows, [spec["summary_header"], "Score /100", "Weight", "Notes"])
    lines.append("")

    lines += ["### Score derivation", ""]
    for key, (label, _weight) in categories.items():
        deductions = [
            f"{COST[f['severity']]} ({f['severity']} {f.get('id', '?')})"
            for f in data.get("findings", [])
            if f["category"] == key
            and str(f.get("confidence", "Confirmed")).lower() == "confirmed"
        ]
        detail = " − ".join(deductions) if deductions else "no deductions"
        lines.append(f"- **{label}**: 100 − {detail} = {s['derived'][key]}")
    lines.append("")

    lines += ["## Findings", ""]
    confirmed = [
        f for f in data.get("findings", [])
        if str(f.get("confidence", "Confirmed")).lower() == "confirmed"
    ]
    if not confirmed:
        lines += ["None open.", ""]
    for key, group in spec["groups"].items():
        in_group = [f for f in confirmed if f["category"] == key]
        if not in_group:
            continue
        lines += [f"### {group}", ""]
        in_group.sort(key=lambda f: SEVERITY_ORDER.index(f["severity"]))
        for f in in_group:
            lines += [
                f"- **[{f['severity'].upper()}] {f.get('id', '?')} "
                f"{f.get('title', 'untitled')}**",
                f"  - **Location:** {f.get('location', 'n/a')}",
                f"  - **Evidence:** {f.get('evidence', 'n/a')}",
                f"  - **Why it matters:** {f.get('impact', 'n/a')}",
                f"  - **Fix:** {f.get('fix', 'n/a')}",
                f"  - **Verified via:** {f.get('verified_via', 'n/a')}",
                "  - **Confidence:** Confirmed",
                "",
            ]

    suspected = [
        f for f in data.get("findings", [])
        if str(f.get("confidence", "Confirmed")).lower() != "confirmed"
    ]
    lines += ["## Suspected (not fully proven)", ""]
    if suspected:
        lines.append("Reasoned but not tool-proven. These do NOT affect the score.")
        lines.append("")
        for f in suspected:
            lines.append(
                f"- **{f.get('id', '?')} {f.get('title', 'untitled')}** — "
                f"{f.get('location', 'n/a')} — {f.get('evidence', 'n/a')}"
            )
        lines.append("")
    else:
        lines += ["None.", ""]

    for heading, key, empty in (
        ("## Verified-Clean", "verified_clean", "Nothing recorded."),
        ("## Excluded from scope", "exclusions", "Nothing excluded."),
        ("## Appendix", "appendix", "Nothing recorded."),
    ):
        lines += [heading, ""]
        items = data.get(key) or []
        lines += ([f"- {item}" for item in items] if items else [empty])
        lines.append("")

    rejected = data.get("rejected") or []
    lines += ["## Rejected during review", ""]
    lines += (
        [f"- **{r.get('title', '?')}** — {r.get('reason', 'n/a')}" for r in rejected]
        if rejected else ["Nothing rejected."]
    )
    lines.append("")

    lines += ["## Self-check", "", str(data.get("self_check") or "Not recorded."), ""]
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("findings", nargs="?", help="path to the findings JSON, or - for stdin")
    parser.add_argument("--stdout", action="store_true", help="print instead of writing")
    parser.add_argument("--schema", action="store_true", help="print the input shape")
    args = parser.parse_args()

    if args.schema:
        json.dump(SCHEMA_EXAMPLE, sys.stdout, indent=2)
        print()
        return 0

    if not args.findings:
        die("give a findings JSON path (or - for stdin); --schema shows the shape")

    raw = sys.stdin.read() if args.findings == "-" else Path(args.findings).read_text()
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        die(f"findings JSON is not valid: {exc}")

    data, spec = normalise(data)
    scores = score(data, spec)
    report = render(data, spec, scores)

    if args.stdout:
        sys.stdout.write(report)
    else:
        target = REPO_ROOT / spec["out"]
        target.write_text(report)
        print(
            f"wrote {target.relative_to(REPO_ROOT)} — overall "
            f"{scores['overall']} ({grade(scores['overall'])}), "
            + " · ".join(
                f"{spec['categories'][c][0]} {scores['derived'][c]}"
                for c in spec["categories"]
            )
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
