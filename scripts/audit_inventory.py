#!/usr/bin/env python3
"""Deterministic repository census for the deploy audits.

Both audits open with the same Phase 1: enumerate every route, endpoint, model,
migration and index in the orchestrator's own context. That is ~190 routes and
~180 migrations counted by hand, twice, in two unrelated headless sessions — and
it is the phase most exposed to miscounting, because nothing checks the model's
arithmetic.

This script does that enumeration mechanically instead, in about a second, and
writes it to .audit-cache/inventory.json. The audits read it and spend their time
on judgment rather than clerical work.

Accuracy is not traded away, for two reasons:

  * A census produced by walking the tree is exactly right by construction. An
    LLM listing 192 routes may not be.
  * The cache is stamped with the git sha and dirty-tree hash it was built from.
    An audit that finds no cache, or a stale one, enumerates the old way. The
    fallback is the current behaviour, so the worst case is today's speed.

Usage:
    python3 scripts/audit_inventory.py            # build if stale, print summary
    python3 scripts/audit_inventory.py --force    # always rebuild
    python3 scripts/audit_inventory.py --check     # exit 0 if cache is current
    python3 scripts/audit_inventory.py --print     # write JSON to stdout
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
CACHE_PATH = REPO_ROOT / ".audit-cache" / "inventory.json"
SCHEMA_VERSION = 1

SKIP_DIRS = {
    "node_modules", ".next", ".git", "__pycache__", ".venv", "venv",
    ".audit-cache", ".pytest_cache", ".mypy_cache", "dist", "build",
}

ROUTE_METHODS = ("get", "post", "put", "patch", "delete")


def run(*args: str) -> str:
    try:
        return subprocess.run(
            args, cwd=REPO_ROOT, capture_output=True, text=True, check=False
        ).stdout.strip()
    except OSError:
        return ""


def walk(root: Path, suffixes: tuple[str, ...]) -> list[Path]:
    """Files under root with one of these suffixes, skipping vendored trees."""
    found: list[Path] = []
    if not root.is_dir():
        return found
    stack = [root]
    while stack:
        current = stack.pop()
        for entry in current.iterdir():
            if entry.name in SKIP_DIRS:
                continue
            if entry.is_dir():
                stack.append(entry)
            elif entry.suffix in suffixes:
                found.append(entry)
    return found


def rel(path: Path) -> str:
    return str(path.relative_to(REPO_ROOT))

def porcelain_paths() -> list[str]:
    """Paths from `git status --porcelain`, parsed without losing a character.

    The status columns are two characters wide and unstaged changes leave the
    first blank, so the raw output starts with a space. Stripping the whole blob
    before splitting eats that space, shifts the first line left by one, and turns
    `backend/app/models/x.py` into `ackend/app/models/x.py` — a path that matches
    nothing, silently, for exactly one file per run.
    """
    out = subprocess.run(
        ("git", "status", "--porcelain"),
        cwd=REPO_ROOT, capture_output=True, text=True, check=False,
    ).stdout
    paths = []
    for line in out.splitlines():
        if not line.strip():
            continue
        path = line[3:].strip().strip('"') if len(line) > 3 else ""
        if " -> " in path:  # a rename reads "old -> new"
            path = path.split(" -> ", 1)[1].strip().strip('"')
        if path:
            paths.append(path)
    return paths



def balanced_body(text: str, start: int) -> str:
    """Text from `start` to its matching close paren, assuming one is already open.

    Needed everywhere in this file, because this codebase wraps its long calls:
    `mapped_column(\\n    String(32), index=True\\n)` and multi-line route
    decorators both hide their arguments from any single-line regex. Two separate
    false-positive classes in the signals below came from exactly that.
    """
    depth, i = 1, start
    while i < len(text) and depth:
        if text[i] == "(":
            depth += 1
        elif text[i] == ")":
            depth -= 1
        i += 1
    return text[start:i - 1]


LARGE_FILE_BYTES = 5 * 1024 * 1024

# What a code fingerprint must ignore. Two groups, for the same reason: neither is
# something an audit examines, so a change to either cannot change an audit's
# findings.
#
#   * The audits' own output — otherwise every audit invalidates itself the moment
#     it writes its report.
#   * The audit tooling and docs — an audit sweeps frontend/ and backend/; it does
#     not audit audit_slack.py. Counting those cost a 49-minute perf report, which
#     was marked stale within the hour because the notifier had been edited and a
#     test document written. `app.config`'s version bump is the same: written by the
#     push itself, immediately after the audit it would invalidate.
AUDIT_ARTIFACTS = (
    "audit/", "audit.md", "perf-audit.md", ".audit-cache/",
    "scripts/audit_", "scripts/lib/audit_common.sh", "scripts/ecr_quality_gate.sh",
    "scripts/push_to_ecr.sh", "scripts/sync_audit_skills.py",
    "docs/AUDIT_GATE_TEST_LOG.md", "app.config",
)


def code_fingerprint() -> str:
    """`<sha>/<hash of uncommitted code>`, ignoring the audits' own output.

    Answers a question the date cannot: *does this report still describe the tree
    we are about to ship?* A report can be hours old and already wrong — you fixed
    its findings — and a 4-day freshness window will happily keep blocking on the
    stale score. Stamped into each report and compared on the next run.
    """
    fp = fingerprint(skip=AUDIT_ARTIFACTS)
    return f"{fp['head_sha'][:7]}/{fp['dirty_hash']}"


def fingerprint(skip: tuple[str, ...] = ()) -> dict[str, str]:
    """What this census was built from. Any change to it invalidates the cache.

    The hash covers the *contents* of every uncommitted file, not just their
    names. `git status --porcelain` alone is not enough: editing an
    already-modified file leaves its output byte-identical (` M path` both
    times), so a name-only hash reports "unchanged" while the code has moved.
    That is the normal shape of fixing findings — the same files, edited
    repeatedly — so a name-only fingerprint would go stale exactly when it
    matters most.
    """
    sha = run("git", "rev-parse", "HEAD") or "unknown"
    branch = run("git", "rev-parse", "--abbrev-ref", "HEAD") or "unknown"
    digest = hashlib.sha256()
    digest.update(sha.encode())
    dirty_count = 0
    for path_part in sorted(porcelain_paths()):
        # Skip before hashing anything: hashing the path first would still let a
        # skipped file change the fingerprint, which is the bug this ordering
        # exists to avoid.
        if any(path_part.startswith(prefix) for prefix in skip):
            continue
        dirty_count += 1
        digest.update(path_part.encode())
        target = REPO_ROOT / path_part
        try:
            if not target.is_file():
                continue
            stat = target.stat()
            if stat.st_size > LARGE_FILE_BYTES:
                # Cheap proxy for anything too big to read on every check.
                digest.update(f"{stat.st_size}:{stat.st_mtime_ns}".encode())
            else:
                digest.update(target.read_bytes())
        except OSError:
            digest.update(b"<unreadable>")

    return {
        "head_sha": sha,
        "branch": branch,
        "dirty_hash": digest.hexdigest()[:16],
        "dirty_files": str(dirty_count),
    }


def frontend_routes() -> list[dict[str, str]]:
    """Next.js App Router pages, as URL paths."""
    app_dir = REPO_ROOT / "frontend" / "app"
    routes = []
    # page/route only. A layout is not a route — counting the 15 of them as routes
    # is what made an early version of this report 207 instead of 192.
    for page in walk(app_dir, (".tsx", ".ts")):
        if page.stem not in ("page", "route"):
            continue
        url = "/" + str(page.parent.relative_to(app_dir)).replace("\\", "/")
        url = re.sub(r"/\((?:[^)]+)\)", "", url)  # strip Next.js route groups
        routes.append({"url": "/" if url in ("/.", "/") else url, "file": rel(page)})
    return sorted(routes, key=lambda r: r["url"])


def backend_endpoints() -> list[dict[str, str]]:
    """FastAPI operations, from router decorators."""
    api_dir = REPO_ROOT / "backend" / "app" / "api"
    # The path argument is usually on the line *after* the decorator, so this must
    # match across newlines. Requiring it on one line found 2 endpoints out of 566.
    # `(?:#[^\n]*\n\s*)*` skips comment lines between the paren and the path —
    # shipping_detail.py explains a routing decision there, and without this the
    # census silently lost that one endpoint out of 566.
    pattern = re.compile(
        r"@\w+\.(" + "|".join(ROUTE_METHODS) + r")\(\s*(?:#[^\n]*\n\s*)*[\"']([^\"']*)[\"']",
        re.S,
    )
    endpoints = []
    for source in walk(api_dir, (".py",)):
        text = source.read_text(errors="replace")
        for match in pattern.finditer(text):
            endpoints.append({
                "method": match.group(1).upper(),
                "path": match.group(2),
                "file": rel(source),
                "line": str(text.count("\n", 0, match.start()) + 1),
            })
    return endpoints


def backend_models() -> list[dict[str, Any]]:
    """SQLAlchemy models with their declared table, indexed columns and FKs."""
    models_dir = REPO_ROOT / "backend" / "app" / "models"
    class_re = re.compile(r"^class\s+(\w+)\s*\(")
    table_re = re.compile(r"__tablename__\s*=\s*[\"'](\w+)[\"']")
    column_re = re.compile(r"^[ \t]+(\w+)\s*[:=][^=\n]*=?\s*(?:mapped_column|Column)\(", re.M)
    models = []
    for source in walk(models_dir, (".py",)):
        text = source.read_text(errors="replace")
        blocks = re.split(r"(?=^class\s+\w+\s*\()", text, flags=re.M)
        for block in blocks:
            class_match = class_re.search(block)
            table_match = table_re.search(block)
            if not class_match or not table_match:
                continue
            # Read each column's whole declaration, not just its first line:
            # FulfillmentOrder.public_id sets index=True inside a wrapped
            # mapped_column(...) and a line-anchored regex reported it as unindexed.
            columns, indexed, unique, primary = [], [], [], []
            for decl in column_re.finditer(block):
                name = decl.group(1)
                body = balanced_body(block, decl.end())
                columns.append(name)
                if re.search(r"index\s*=\s*True", body):
                    indexed.append(name)
                # unique and primary-key columns are indexed too — the DB builds one
                # to enforce the constraint. Treating them as unindexed is what made
                # the census flag Courier.slug (unique=True, on a bounded catalog).
                if re.search(r"unique\s*=\s*True", body):
                    unique.append(name)
                if re.search(r"primary_key\s*=\s*True", body):
                    primary.append(name)
            models.append({
                "class": class_match.group(1),
                "table": table_match.group(1),
                "file": rel(source),
                "column_count": len(columns),
                "indexed_columns": sorted(indexed),
                "unique_columns": sorted(unique),
                "primary_key_columns": sorted(primary),
                "foreign_keys": len(re.findall(r"ForeignKey\(", block)),
                "composite_indexes": len(re.findall(r"Index\(", block)),
            })
    return sorted(models, key=lambda m: m["table"])


def migrations() -> dict[str, Any]:
    versions = REPO_ROOT / "backend" / "alembic" / "versions"
    files = walk(versions, (".py",))
    index_creating = [
        rel(f) for f in files
        if "create_index" in f.read_text(errors="replace")
    ]
    return {
        "count": len(files),
        "index_creating_count": len(index_creating),
        "index_creating": sorted(index_creating),
        "dir": rel(versions) if versions.is_dir() else None,
    }


def frontend_fetch_sites() -> dict[str, Any]:
    """Where the UI talks to the API, and any raw fetch() that bypasses SWR."""
    fe = REPO_ROOT / "frontend"
    swr_hooks: list[str] = []
    raw_fetch: list[str] = []
    for source in walk(fe, (".ts", ".tsx")):
        text = source.read_text(errors="replace")
        if re.search(r"\buseSWR(?:Infinite|Mutation)?\s*[(<]", text):
            swr_hooks.append(rel(source))
        for line_no, line in enumerate(text.splitlines(), start=1):
            # lib/fetcher.ts is where fetch() is supposed to live.
            if re.search(r"(?<!\w)fetch\s*\(", line) and "lib/fetcher" not in rel(source):
                if not line.lstrip().startswith(("//", "*", "/*")):
                    raw_fetch.append(f"{rel(source)}:{line_no}")
    return {
        "swr_files": sorted(swr_hooks),
        "swr_file_count": len(swr_hooks),
        "raw_fetch_sites": sorted(raw_fetch),
        "raw_fetch_count": len(raw_fetch),
    }


PAGINATION_WORDS = ("limit", "offset", "cursor", "page", "page_size", "per_page", "skip", "take")

# Deliberately excluded from signal sweeps: an unbounded query in a migration or a
# seed is not a product defect, and flagging it wastes an auditor's attention.
SIGNAL_EXCLUDE = ("alembic/", "/tests/", "test_", "/seeds/", "seed", "conftest")


def _signal_hits(
    files: list[Path], patterns: dict[str, str]
) -> dict[str, list[dict[str, str]]]:
    """file:line hits per named pattern, with the source line as its own evidence."""
    compiled = {name: re.compile(expr) for name, expr in patterns.items()}
    hits: dict[str, list[dict[str, str]]] = {name: [] for name in patterns}
    for source in files:
        path = rel(source)
        if any(part in path for part in SIGNAL_EXCLUDE):
            continue
        for line_no, line in enumerate(source.read_text(errors="replace").splitlines(), 1):
            stripped = line.strip()
            if stripped.startswith("#") or stripped.startswith("//"):
                continue
            for name, expr in compiled.items():
                if expr.search(line):
                    hits[name].append({
                        "at": f"{path}:{line_no}",
                        "line": stripped[:160],
                    })
    return hits


def _next_signature(text: str, start: int) -> str | None:
    """The parameter list of the first `def` after `start`, paren-balanced."""
    match = re.compile(r"\b(?:async\s+)?def\s+\w+\s*\(").search(text, start)
    if match is None:
        return None
    return balanced_body(text, match.end())


def signals(endpoints: list[dict[str, str]], models: list[dict[str, Any]]) -> dict[str, Any]:
    """Mechanical candidates both audits would otherwise hunt for by hand.

    These are **candidates, never findings**. Each is a place worth a human-grade
    look, produced by pattern matching that cannot tell a legitimately bounded
    query from a dangerous one. The audit still opens the file and judges. What
    this removes is the searching, which is the duplicated half of both sweeps.
    """
    backend = walk(REPO_ROOT / "backend" / "app", (".py",))
    frontend = walk(REPO_ROOT / "frontend", (".ts", ".tsx"))

    backend_hits = _signal_hits(backend, {
        # No SQL/API limit on a collection read.
        "unbounded_terminators": r"\.(?:all|fetchall)\(\s*\)",
        # Request-time exact totals over a growing table.
        "exact_counts": r"func\.count\(|\.count\(\s*\)|COUNT\(\*\)",
        # Predicates an index cannot serve.
        "wildcard_predicates": r"\.ilike\(|\.like\(|func\.lower\(|ILIKE|LIKE\s+['\"]%",
        # Eager-loading present is evidence *against* an N+1, so record it too.
        "eager_loads": r"selectinload\(|joinedload\(|subqueryload\(",
    })
    frontend_hits = _signal_hits(frontend, {
        # A collection held in component state and sliced for display.
        "client_side_slicing": r"\.slice\(",
        # Client-side sort/filter over a fetched array.
        "client_side_filtering": r"\.filter\(\s*\(?\w+\)?\s*=>|\.sort\(\s*\(",
        "debounce_use": r"useDebounce|useDebounced|debounce\(",
    })

    # Which GET handlers accept a pagination parameter. Scanning for the signature
    # with a `[^)]*` decorator pattern silently missed every decorator containing
    # its own parens — `Depends(...)`, `Query(...)` — so walk forward from the
    # decorator to the next `def` and read its balanced parameter list instead.
    api_dir = REPO_ROOT / "backend" / "app" / "api"
    decorator_re = re.compile(r"@\w+\.get\(")
    list_like = re.compile(r"response_model\s*=\s*(?:List|list|Sequence|Page)\[|"
                           r"response_model\s*=\s*\w*(?:List|Collection|Page)\w*Out")
    unpaginated: list[dict[str, str]] = []
    for source in walk(api_dir, (".py",)):
        text = source.read_text(errors="replace")
        path = rel(source)
        for match in decorator_re.finditer(text):
            decorator = balanced_body(text, match.end())
            route_match = re.match(r"\s*(?:#[^\n]*\n\s*)*[\"']([^\"']*)[\"']", decorator)
            if route_match is None:
                continue
            route = route_match.group(1)
            signature = _next_signature(text, match.end())
            if signature is None or any(
                word in signature.lower() for word in PAGINATION_WORDS
            ):
                continue
            # Shape decides whether pagination is even a question. A path ending in
            # a parameter returns one record; and a response_model that is not
            # list-like is a singleton, which is how `/settings` returning
            # EmailDashboardSettingsOut was wrongly called a collection.
            if re.search(r"\{[^}]+\}/?$", route):
                shape = "single"
            elif list_like.search(decorator):
                shape = "collection"
            else:
                shape = "singleton"
            unpaginated.append({
                "at": f"{path}:{text.count(chr(10), 0, match.start()) + 1}",
                "route": route,
                "shape": shape,
            })

    # Columns filtered or ordered in queries, cross-referenced against the indexes
    # the models declare. A miss here is a *candidate* missing index: composite and
    # migration-only indexes are not visible in the model, which is exactly why the
    # audit must confirm before reporting.
    indexed: set[str] = set()
    for model in models:
        covered = (
            model["indexed_columns"]
            + model.get("unique_columns", [])
            + model.get("primary_key_columns", [])
        )
        for column in covered:
            indexed.add(f"{model['class']}.{column}")
    filtered: dict[str, int] = {}
    for source in walk(REPO_ROOT / "backend" / "app", (".py",)):
        if any(part in rel(source) for part in SIGNAL_EXCLUDE):
            continue
        text = source.read_text(errors="replace")
        for match in re.finditer(
            r"(?:\.where\(|\.filter\(|\.filter_by\(|order_by\()\s*(\w+)\.(\w+)", text
        ):
            filtered[f"{match.group(1)}.{match.group(2)}"] = (
                filtered.get(f"{match.group(1)}.{match.group(2)}", 0) + 1
            )
    known_classes = {m["class"] for m in models}
    candidates: list[dict[str, Any]] = [
        {"column": col, "query_sites": count}
        for col, count in filtered.items()
        if col.split(".")[0] in known_classes and col not in indexed
    ]
    candidates.sort(key=lambda entry: -int(entry["query_sites"]))
    # Capped: past the busiest few dozen this stops being a shortlist. The cap is
    # reported in totals so a truncated list never reads as a complete one.
    unindexed_predicates = candidates[:60]
    unindexed_total = len(candidates)

    result: dict[str, Any] = {
        "_note": (
            "Candidates, not findings. Pattern matching cannot distinguish a "
            "bounded query from a dangerous one; open the file and judge."
        ),
        "unpaginated_get_endpoints": unpaginated,
        "unindexed_predicate_columns": unindexed_predicates,
    }
    result.update(backend_hits)
    result.update(frontend_hits)
    result["totals"] = {
        "unpaginated_get_endpoints": len(unpaginated),
        "unpaginated_collection_gets": len(
            [e for e in unpaginated if e["shape"] == "collection"]
        ),
        "unindexed_predicate_columns": len(unindexed_predicates),
        "unindexed_predicate_columns_before_cap": unindexed_total,
        **{k: len(v) for k, v in backend_hits.items()},
        **{k: len(v) for k, v in frontend_hits.items()},
    }
    return result


def database() -> dict[str, Any]:
    """The DB file and the command that queries it, so audits stop guessing."""
    candidates = sorted(
        [p for p in REPO_ROOT.rglob("*.db") if not any(s in p.parts for s in SKIP_DIRS)],
        key=lambda p: p.stat().st_size if p.exists() else 0,
        reverse=True,
    )
    db = candidates[0] if candidates else None
    return {
        "path": rel(db) if db else None,
        "size_bytes": db.stat().st_size if db else 0,
        "query_command": (
            f"sqlite3 {rel(db)} \"<SQL>\"" if db else "no sqlite database found"
        ),
    }


def build() -> dict[str, Any]:
    started = time.time()
    routes = frontend_routes()
    endpoints = backend_endpoints()
    models = backend_models()
    inventory: dict[str, Any] = {
        "schema_version": SCHEMA_VERSION,
        "fingerprint": fingerprint(),
        "built_in_seconds": None,
        "totals": {
            "frontend_routes": len(routes),
            "backend_endpoints": len(endpoints),
            "backend_routers": len({e["file"] for e in endpoints}),
            "models": len(models),
        },
        "frontend_routes": routes,
        "backend_endpoints": endpoints,
        "models": models,
        "migrations": migrations(),
        "frontend_data_layer": frontend_fetch_sites(),
        "database": database(),
        "signals": signals(endpoints, models),
    }
    inventory["built_in_seconds"] = round(time.time() - started, 2)
    return inventory


def is_current() -> bool:
    if not CACHE_PATH.exists():
        return False
    try:
        cached = json.loads(CACHE_PATH.read_text())
    except (OSError, json.JSONDecodeError):
        return False
    if cached.get("schema_version") != SCHEMA_VERSION:
        return False
    return bool(cached.get("fingerprint") == fingerprint())


def summary(inv: dict[str, Any]) -> str:
    totals = inv["totals"]
    fp = inv["fingerprint"]
    data = inv["frontend_data_layer"]
    sig = inv.get("signals", {}).get("totals", {})
    return "\n".join([
        f"  inventory  {CACHE_PATH.relative_to(REPO_ROOT)}"
        f"  ({inv['built_in_seconds']}s)",
        f"  at         {fp['branch']} @ {fp['head_sha'][:7]}"
        f"  ({fp['dirty_files']} uncommitted file(s))",
        f"  frontend   {totals['frontend_routes']} routes ·"
        f" {data['swr_file_count']} SWR files ·"
        f" {data['raw_fetch_count']} raw fetch() site(s)",
        f"  backend    {totals['backend_endpoints']} endpoints across"
        f" {totals['backend_routers']} routers · {totals['models']} models",
        f"  database   {inv['migrations']['count']} migrations"
        f" ({inv['migrations']['index_creating_count']} create indexes) ·"
        f" {inv['database']['path'] or 'no db'}",
        f"  candidates {sig.get('unbounded_terminators', 0)} unbounded ·"
        f" {sig.get('exact_counts', 0)} counts ·"
        f" {sig.get('wildcard_predicates', 0)} wildcard predicates ·"
        f" {sig.get('unpaginated_collection_gets', 0)} unpaginated collection GETs ·"
        f" {sig.get('unindexed_predicate_columns', 0)} unindexed columns",
    ])


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="rebuild even if current")
    parser.add_argument("--check", action="store_true", help="exit 0 if cache is current")
    parser.add_argument("--print", dest="to_stdout", action="store_true",
                        help="write the inventory JSON to stdout")
    parser.add_argument("--code-fingerprint", action="store_true",
                        help="print <sha>/<hash> of the code, ignoring audit output")
    args = parser.parse_args()

    if args.code_fingerprint:
        print(code_fingerprint())
        return 0

    if args.check:
        return 0 if is_current() else 1

    if is_current() and not args.force:
        inventory = json.loads(CACHE_PATH.read_text())
        if not args.to_stdout:
            print(summary(inventory))
            print("  (cached — tree unchanged since it was built)")
    else:
        inventory = build()
        CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        CACHE_PATH.write_text(json.dumps(inventory, indent=2) + "\n")
        if not args.to_stdout:
            print(summary(inventory))

    if args.to_stdout:
        json.dump(inventory, sys.stdout, indent=2)
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
