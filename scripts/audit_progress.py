#!/usr/bin/env python3
"""Turn `claude -p --output-format stream-json` into readable progress lines.

`claude -p` in plain text mode emits nothing until it exits. For a 40-minute audit
that means a log that sits at six lines the whole way, and `tail -f` showing
nothing — so the only way to tell a working audit from a hung one was to inspect
its CPU time. People reasonably assume silence means broken, and kill it.

Stream-json emits an event per assistant turn, so the work can be narrated as it
happens: each subagent spawned, each phase entered, and a periodic heartbeat so
even a quiet stretch proves the run is alive.

Reads stream-json on stdin, writes progress to stdout, and passes the assistant's
final text through unchanged so the caller still sees the outcome and can still
grep it for `Unknown command`.

Usage:
    claude -p ... --output-format stream-json --verbose | audit_progress.py --label perf
"""

from __future__ import annotations

import argparse
import json
import sys
import threading
import time

# Tools worth a line. Reads and greps fire hundreds of times and say nothing about
# progress; spawning a subagent or writing the report is real movement.
LOUD = {
    "Task": "subagent",
    "Write": "writing",
    "Edit": "editing",
    "TodoWrite": None,  # tracked for phase changes, never printed on its own
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--label", default="audit", help="prefix for each line")
    parser.add_argument("--heartbeat", type=int, default=30,
                        help="seconds of quiet before printing a still-alive line")
    args = parser.parse_args()

    started = time.time()
    state = {"last_out": started, "subagents": 0, "done": False}
    lock = threading.Lock()
    turns = 0
    tools = 0
    final: list[str] = []

    def emit(text: str) -> None:
        with lock:
            mins, secs = divmod(int(time.time() - started), 60)
            print(f"    [{mins:02d}:{secs:02d}] {args.label}: {text}", flush=True)
            state["last_out"] = time.time()

    # On its own thread, because the audit's first turn can think for many minutes
    # before it calls a single tool. A heartbeat checked inside the read loop only
    # fires when an event arrives — exactly when it is not needed. This is the line
    # that proves a silent run is alive rather than hung.
    def heartbeat() -> None:
        while not state["done"]:
            time.sleep(5)
            if state["done"]:
                return
            if time.time() - state["last_out"] >= args.heartbeat:
                mins = int((time.time() - started) // 60)
                emit(f"still working — {mins}m elapsed, "
                     f"{state['subagents']} subagent(s) so far")

    threading.Thread(target=heartbeat, daemon=True).start()

    # readline() rather than `for line in sys.stdin`: iteration reads ahead into an
    # internal buffer and holds lines back until it fills, which delays exactly the
    # progress this exists to show.
    while True:
        raw = sys.stdin.readline()
        if not raw:
            break
        line = raw.strip()
        if not line:
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            # Not every line is an event — a stray warning goes straight through.
            print(line, flush=True)
            continue

        kind = event.get("type")

        if kind == "system" and event.get("subtype") == "init":
            emit("session started")
            continue

        if kind == "assistant":
            turns += 1
            for part in (event.get("message") or {}).get("content") or []:
                if part.get("type") != "tool_use":
                    continue
                tools += 1
                name = part.get("name") or "?"
                if name == "Task":
                    state["subagents"] += 1
                    desc = (part.get("input") or {}).get("description") or "working"
                    emit(f"subagent {state['subagents']} — {desc}")
                elif name in LOUD and LOUD[name]:
                    target = (part.get("input") or {}).get("file_path") or ""
                    tail = target.rsplit("/", 1)[-1] if target else ""
                    emit(f"{LOUD[name]} {tail}".rstrip())

        elif kind == "result":
            text = event.get("result") or ""
            if text:
                final.append(text)
            emit(f"finished — {turns} turns, {state['subagents']} subagent(s), "
                 f"{tools} tool call(s)")

    state["done"] = True
    # The caller greps this for "Unknown command" and shows it to the user.
    for text in final:
        print(text, flush=True)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        # Ctrl-C on a 40-minute audit is a normal way to stop it. A traceback in the
        # log reads as a crash, and the runner's own "produced no report" message is
        # the honest explanation.
        print("    interrupted", flush=True)
        raise SystemExit(130) from None
