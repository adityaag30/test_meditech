#!/usr/bin/env python3
"""Entry point for running automated grading tasks."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# Add grader directory to path so we can import core
GRADER_ROOT = Path(__file__).resolve().parent
if str(GRADER_ROOT) not in sys.path:
    sys.path.insert(0, str(GRADER_ROOT))

from core import get_task_search_dirs


def list_tasks() -> None:
    # `get_task_search_dirs` returns a variable-length tuple in priority order
    # (tasks -> staging -> mcp). Unpacking it into a fixed pair raised
    # "ValueError: too many values to unpack" on every single run, so `--list`
    # could never work — including when there was nothing to list. Iterate the
    # tuple instead, so adding a fourth search directory stays a one-line change.
    search_dirs = get_task_search_dirs(grader_root=GRADER_ROOT)

    def _list_task_ids(base: Path) -> list[str]:
        if not base.exists():
            return []
        task_ids: list[str] = []
        for task_dir in sorted(base.iterdir()):
            if not task_dir.is_dir() or task_dir.name.startswith("."):
                continue
            if (task_dir / "grader.py").exists() or (task_dir / "task.json").exists():
                task_ids.append(task_dir.name)
        return task_ids

    # First directory wins: a task promoted to `tasks/` shadows its staging copy.
    seen: set[str] = set()
    listed: list[tuple[str, str]] = []
    for base in search_dirs:
        for task_id in _list_task_ids(base):
            if task_id in seen:
                continue
            seen.add(task_id)
            listed.append((task_id, base.name))

    if not listed:
        names = ", ".join(f"grader/{d.name}" for d in search_dirs)
        print(f"No grader tasks found. Add task folders under {names}.")
        return
    print("Available tasks:")
    for task_id, origin in listed:
        print(f"- {task_id} ({origin})")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--list", action="store_true", help="List available grader tasks and exit")
    args = parser.parse_args()

    if args.list:
        list_tasks()
    else:
        print("Implement grader task execution logic in grader/run.py")


if __name__ == "__main__":
    main()
