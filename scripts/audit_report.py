#!/usr/bin/env python3
"""Summarise the audit reports a repo holds. Reads only; decides nothing.

The gates this replaces did a lot more: they judged freshness, compared a code
fingerprint, scoped a diff, launched audits, prompted, and blocked a push. All of
that assumed the gate should decide *when* an audit runs.

The model changed. Reports are now produced deliberately — before a push, or on
demand — so a push has nothing to decide. It shows what the repo holds and ships
the image. A missing report is worth saying loudly; it is not worth stopping for.

What survives from the old gates is the part that was always the valuable bit:
parsing a report's own `## Gate Summary` and `## Scorecard` and doing the
arithmetic here, so a report cannot misreport itself. That check still runs — it
is just reported rather than enforced.

Usage:
    audit_report.py                  # human-readable summary of both
    audit_report.py --json           # machine-readable, for the Slack notifier
    audit_report.py --audit data     # one of them
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent

# The deduction scale every report must use. Kept here so the arithmetic below is
# reproducible, and so a report that invented its own scale is visibly wrong.
COST = {"critical": 25, "high": 12, "medium": 5, "low": 2}

AUDITS: dict[str, dict[str, Any]] = {
    "data": {
        "label": "Data integrity",
        "dir": REPO_ROOT / "audit" / "data",
        "pattern": r"data-audit-v(\d+)\.md",
        "legacy": (REPO_ROOT / "audit", r"audit-v(\d+)\.md"),
        "how": "in Claude Code:  /data-audit\n                        in a terminal:   bash scripts/audit_background.sh data",
        "categories": {
            "hardcoded data": ("Hardcoded data", 0.30),
            "wiring": ("Wiring & persistence", 0.30),
            "schema": ("Schema hygiene", 0.20),
            "data realism": ("Data realism", 0.20),
        },
    },
    "perf": {
        "label": "Performance",
        "dir": REPO_ROOT / "audit" / "performance",
        "pattern": r"perf-audit-v(\d+)\.md",
        "legacy": None,
        "how": "in Claude Code:  /perf-audit\n                        in a terminal:   bash scripts/audit_background.sh perf",
        "categories": {
            "c1": ("C1 UI full dataset loads", 0.30),
            "c2": ("C2 missing pagination", 0.30),
            "c3": ("C3 full scans", 0.40),
        },
    },
}


def running_since(audit: str) -> int | None:
    """Minutes an audit has been running, or None if none is.

    Liveness is the recorded PID, never the marker's age — an audit legitimately
    runs for 40 minutes, so a timeout would call a healthy run dead. Mirrors
    audit_already_running() in lib/audit_common.sh.
    """
    marker = REPO_ROOT / ".audit-cache" / "background" / f"{audit}.running"
    try:
        pid = int(marker.read_text().strip())
    except (OSError, ValueError):
        return None
    try:
        os.kill(pid, 0)
    except OSError:
        return None  # holder is gone; the marker is stale
    try:
        import time
        return int((time.time() - marker.stat().st_mtime) // 60)
    except OSError:
        return 0


def newest(audit: str) -> tuple[Path | None, int]:
    """The highest-numbered report, and its version. Legacy locations included."""
    spec = AUDITS[audit]
    best, best_n = None, -1
    places = [(spec["dir"], spec["pattern"])]
    if spec["legacy"]:
        places.append(spec["legacy"])
    for directory, pattern in places:
        if not directory.is_dir():
            continue
        for path in directory.iterdir():
            match = re.fullmatch(pattern, path.name)
            if match and int(match.group(1)) > best_n:
                best, best_n = path, int(match.group(1))
    return best, best_n


def cell(text: str) -> str:
    return text.replace("*", "").replace("`", "").strip()


def rows_under(text: str, heading: str) -> list[list[str]]:
    section = re.search(rf"^##\s+{heading}\s*$(.*?)(?=^##\s|\Z)", text, re.S | re.M)
    if not section:
        return []
    out = []
    for line in section.group(1).splitlines():
        if line.lstrip().startswith("|"):
            cells = [cell(c) for c in line.strip().strip("|").split("|")]
            if not all(set(c) <= set("-: ") for c in cells):
                out.append(cells)
    return out


def open_ids(text: str) -> list[str]:
    """Ids the Gate Summary leaves open, in the order they appear."""
    found: list[str] = []
    for cells in rows_under(text, "Gate Summary"):
        if len(cells) < 6:
            continue
        raw = cells[5]
        if raw.lower() in ("", "-", "—", "–", "none", "n/a", "open ids"):
            continue
        found.extend(i.strip() for i in raw.split(",") if i.strip())
    return list(dict.fromkeys(found))


def progress(audit: str, text: str, version: int) -> dict[str, Any] | None:
    """What moved since the previous report — only when the two are comparable.

    Reports written before carry-forward existed allocated fresh ids every run, so
    comparing their id sets says every finding was resolved and every finding is new.
    A `## Resolved since` heading is the proof that this report re-verified its
    predecessor instead of starting from zero, so it is what gates the comparison.
    """
    if not re.search(r"^##\s+Resolved since\b", text, re.M):
        return None
    spec = AUDITS[audit]
    previous, prev_version = None, -1
    places = [(spec["dir"], spec["pattern"])]
    if spec["legacy"]:
        places.append(spec["legacy"])
    for directory, pattern in places:
        if not directory.is_dir():
            continue
        for path in directory.iterdir():
            match = re.fullmatch(pattern, path.name)
            if match and prev_version < int(match.group(1)) < version:
                previous, prev_version = path, int(match.group(1))
    if previous is None:
        return None
    before = set(open_ids(previous.read_text(errors="replace")))
    now = set(open_ids(text))
    return {
        "since_version": prev_version,
        "resolved": sorted(before - now),
        "new": sorted(now - before),
        "still_open": sorted(before & now),
    }


def summarise(audit: str, path: Path, version: int) -> dict[str, Any]:
    """Everything worth saying about one report, plus whether it adds up."""
    text = path.read_text(errors="replace")
    spec = AUDITS[audit]
    info: dict[str, Any] = {
        "audit": audit,
        "label": spec["label"],
        "file": str(path.relative_to(REPO_ROOT)),
        "version": version,
        "exists": True,
        "problems": [],
    }

    # Not anchored to end-of-line: a title may carry a suffix after the date, as
    # in "— 2026-08-18 (rev 2)". The em dash is the anchor that keeps this from
    # matching a date elsewhere in the heading.
    date = re.search(r"—\s*(\d{4}-\d{2}-\d{2})", text.splitlines()[0] if text else "")
    info["date"] = date.group(1) if date else None

    stamp = re.search(r"^Audited-code:\s*`([^`]+)`", text, re.M)
    info["stamp"] = stamp.group(1) if stamp else None

    scope = re.search(r"^Audit-scope:\s*(\w+)", text, re.M)
    if scope:
        info["scope"] = scope.group(1)

    declared = re.search(r"Overall score:\s*\**\s*(\d{1,3})", text)
    info["declared_score"] = int(declared.group(1)) if declared else None
    # The grade is derived from whatever score we end up trusting, not copied from
    # the report. Showing a derived 85 next to a claimed "(A)" reads as a typo when
    # it is actually the contradiction the line above is reporting.
    def grade_of(score: int | None) -> str | None:
        if score is None:
            return None
        for floor, letter in ((90, "A"), (80, "B"), (70, "C"), (60, "D")):
            if score >= floor:
                return letter
        return "F"

    # Count open findings, then derive the score ourselves. A report that
    # contradicts its own counts is reporting on a tree it did not measure, or has
    # done the arithmetic wrong — either way the reader should know.
    counts = {k: 0 for k in COST}
    per_category: dict[str, dict[str, int]] = {}
    for cells in rows_under(text, "Gate Summary"):
        if len(cells) < 5 or not all(re.fullmatch(r"\d+", c) for c in cells[1:5]):
            continue
        label = cells[0].lower()
        key = next((k for k in spec["categories"] if k in label), None)
        if key is None:
            continue
        # Indexed rather than zipped: ruff wants an explicit strict= on zip(), and
        # strict= needs 3.10 — these scripts run under whatever bare `python3` is on
        # PATH, which on a stock Mac is 3.9. Columns 1-4 are severity counts in
        # COST order, already validated as four digits by the guard above.
        severities = list(COST)
        got = {severities[i]: int(cells[1 + i]) for i in range(len(severities))}
        per_category[key] = got
        for sev, n in got.items():
            counts[sev] += n

    info["open"] = counts
    info["open_total"] = sum(counts.values())
    info["open_ids"] = open_ids(text)
    if not per_category:
        info["problems"].append("no '## Gate Summary' table, so findings cannot be counted")
    else:
        raw = {k: sum(COST[s] * n for s, n in per_category[k].items()) for k in per_category}
        derived = {k: max(0, 100 - raw[k]) for k in per_category}
        # A category clamps at 0, so past 100 points of deductions further findings
        # cost nothing — and, more importantly, fixes buy nothing until enough of
        # them land. Saying how far below the floor it sits is the difference between
        # "your work did not register" and "your work registered, 119 points to go".
        info["saturation"] = {
            spec["categories"][k][0]: raw[k] - 100 for k in raw if raw[k] > 100
        }
        weights = {k: w for k, (_label, w) in spec["categories"].items()}
        overall = round(sum(derived[k] * weights[k] for k in derived if k in weights))
        info["derived_score"] = overall
        info["per_category"] = derived
        if info["declared_score"] is not None and abs(info["declared_score"] - overall) > 1:
            info["problems"].append(
                f"the report says {info['declared_score']} but its own counts imply {overall}"
            )

    info["grade"] = grade_of(info.get("derived_score", info["declared_score"]))
    info["progress"] = progress(audit, text, version)
    return info


def missing(audit: str) -> dict[str, Any]:
    spec = AUDITS[audit]
    return {
        "audit": audit,
        "label": spec["label"],
        "exists": False,
        "how": spec["how"],
        "problems": ["no report has been produced for this repo"],
    }


def collect(which: list[str]) -> list[dict[str, Any]]:
    out = []
    for audit in which:
        path, version = newest(audit)
        info = summarise(audit, path, version) if path else missing(audit)
        info["running_minutes"] = running_since(audit)
        out.append(info)
    return out


def render(reports: list[dict[str, Any]]) -> str:
    if sys.stdout.isatty():
        bold, dim, reset = "\033[1m", "\033[2m", "\033[0m"
        red, green, yellow = "\033[91m", "\033[92m", "\033[93m"
    else:
        bold = dim = reset = red = green = yellow = ""

    lines = [f"\n  {bold}Audit reports{reset}", f"  {dim}{'─' * 66}{reset}"]
    for r in reports:
        mins = r.get("running_minutes")
        if not r["exists"]:
            if mins is not None:
                # Telling someone to start an audit they started 3 minutes ago is
                # how a correct summary reads as broken.
                lines.append(
                    f"    {yellow}◷{reset} {r['label']}: {bold}generating now{reset}"
                    f"  {dim}started {mins}m ago · 35-45 min{reset}"
                )
                lines.append(f"      {dim}watch:  tail -f .audit-cache/background/"
                             f"{r['audit']}.log{reset}")
                lines.append(f"      {dim}stop:   bash scripts/audit_stop.sh "
                             f"{r['audit']}{reset}")
            else:
                lines.append(f"    {yellow}!{reset} {r['label']}: {bold}no report{reset}")
                for i, way in enumerate(r["how"].split("\n")):
                    prefix = "produce one — " if i == 0 else "              "
                    lines.append(f"      {dim}{prefix}{way.strip()}{reset}")
            continue
        score = r.get("derived_score", r.get("declared_score"))
        passing = score is not None and score >= 90
        mark = f"{green}✔{reset}" if passing else f"{red}✘{reset}"
        grade = f" ({r['grade']})" if r.get("grade") else ""
        lines.append(
            f"    {mark} {r['label']}: {bold}{score if score is not None else '?'}"
            f"{grade}{reset}  {dim}v{r['version']:03d} · {r.get('date') or 'undated'}{reset}"
        )
        open_bits = " · ".join(f"{n} {s}" for s, n in r["open"].items() if n)
        lines.append(f"      {dim}open: {open_bits or 'nothing open'}{reset}")
        moved = r.get("progress")
        if moved:
            lines.append(
                f"      {dim}since v{moved['since_version']:03d}: {reset}"
                f"{green}{len(moved['resolved'])} resolved{reset}{dim} · {reset}"
                f"{len(moved['new'])} new{dim} · {len(moved['still_open'])} still open{reset}"
            )
        for label, over in (r.get("saturation") or {}).items():
            lines.append(
                f"      {dim}{label} is at 0 — {over} points of findings sit below the"
                f" floor, so fixes show only once those clear{reset}"
            )
        if mins is not None:
            lines.append(f"      {dim}a new {r['audit']} audit is running — started "
                         f"{mins}m ago; this score is the previous one{reset}")
            lines.append(f"      {dim}watch:  tail -f .audit-cache/background/"
                         f"{r['audit']}.log   ·   stop:  bash scripts/audit_stop.sh "
                         f"{r['audit']}{reset}")
        for problem in r["problems"]:
            lines.append(f"      {yellow}!{reset} {problem}")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audit", choices=sorted(AUDITS), action="append",
                        help="limit to one audit; repeatable. Default: both")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    reports = collect(args.audit or sorted(AUDITS))
    if args.json:
        json.dump({"reports": reports}, sys.stdout, indent=2)
        print()
    else:
        print(render(reports))
    # Always 0. This reports; it never decides.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
