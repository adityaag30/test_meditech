#!/usr/bin/env python3
"""Audit reporting for Slack, shaped to fit the existing SAIL Bot deployment post.

The gate no longer blocks a push, so the terminal is no longer where the verdict
lands — it scrolls past while the image ships. Slack becomes the record.

This deliberately does **not** open its own conversation. `push_to_ecr.sh` already
posts one deployment message per push and `chat.update`s it as the steps complete;
the audit belongs in that message, and the reports belong in its thread.

    scorecard   compact audit block to embed in the deployment message
    report      threaded reply when a fresh audit lands, with the file attached

Two rules, without exception:

  * **Never block a push.** No token, no channel, no network, bad response — warn
    and exit 0. A notifier that can fail a deploy is worse than no notifier.
  * **Never take the token from source.** `SLACK_BOT_TOKEN` comes from the
    environment. A token committed in a script is in git history forever.

Threads need a bot token; an incoming webhook returns no `ts` to reply to. Scopes:
`chat:write`, `files:write`, and `channels:read` to resolve the channel by name.
"""

from __future__ import annotations

import argparse
import http.client
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
API = "https://slack.com/api/"

# Workspace custom emoji. Slack renders `:name:` in message text, so these are
# written as shortcodes rather than unicode — a custom emoji has no unicode form,
# and a shortcode that does not resolve shows as literal text rather than breaking
# the message.
PASS_ICON = ":success-kid:"
FAIL_ICON = ":notlikethis:"

REPORTS = {
    "data": (REPO_ROOT / "audit" / "data", r"data-audit-v(\d+)\.md", "Data integrity",
             REPO_ROOT / "audit", r"audit-v(\d+)\.md"),
    "perf": (REPO_ROOT / "audit" / "performance", r"perf-audit-v(\d+)\.md", "Performance",
             None, None),
}


# Where a machine keeps its Slack credentials. Exporting the token in every shell
# is the friction that quietly kills adoption — and a token in the repo is worse,
# because it lands in git history. A gitignored file, read once, is the middle.
ENV_FILES = (
    REPO_ROOT / ".audit-cache" / "slack.env",
    Path.home() / ".rl_slack.env",
)


def load_env_files() -> None:
    """Fill in SLACK_* from a credentials file, without overriding a real export."""
    for path in ENV_FILES:
        if not path.is_file():
            continue
        try:
            for line in path.read_text().splitlines():
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                line = line.removeprefix("export ").strip()
                key, sep, value = line.partition("=")
                if not sep:
                    continue
                key = key.strip()
                if key.startswith("SLACK_") and not os.environ.get(key):
                    os.environ[key] = value.strip().strip("'\"")
        except OSError:
            continue


def warn(message: str) -> None:
    print(f"audit_slack: {message}", file=sys.stderr)


def git(*args: str) -> str:
    return subprocess.run(
        ("git", *args), cwd=REPO_ROOT, capture_output=True, text=True, check=False
    ).stdout.strip()


# The generator keeps the env bot's token as a GitHub Actions *variable* rather
# than a committed constant: out of git history, invisible to secret scanning, and
# rotated with one `gh variable set`. Anyone who can create an env can already read
# it with the gh auth they have, so reading it here means nobody configures
# anything — the same reasoning create_project.py gives for putting it there.
TOKEN_REPO = "superover-googly/scaler_rl_env_generator"
TOKEN_VAR = "SLACK_ENV_BOT_TOKEN"
_token_cache: list[str] = []


def token() -> str:
    explicit = os.environ.get("SLACK_BOT_TOKEN", "").strip()
    if explicit:
        return explicit
    if _token_cache:
        return _token_cache[0]
    try:
        found = subprocess.run(
            ("gh", "variable", "get", TOKEN_VAR, "--repo", TOKEN_REPO),
            capture_output=True, text=True, check=False, timeout=20,
        ).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        found = ""
    _token_cache.append(found if found.startswith("xoxb-") else "")
    return _token_cache[0]


# Every way a Slack call can fail with nobody at fault. `IncompleteRead` is the one
# that cost a push: it descends from HTTPException, *not* OSError, so a tuple of
# (URLError, TimeoutError, OSError) misses it entirely and it escapes to the
# catch-all at the bottom of this file — which abandons the whole command. A body
# truncated partway through the ~80 KB conversations.list listing therefore muted an
# entire deploy, and the reason reached no one. JSONDecodeError belongs here for the
# same reason: a partial body that parses as far as it got is the same event wearing
# a different exception.
TRANSIENT = (
    urllib.error.URLError,
    TimeoutError,
    OSError,
    http.client.HTTPException,
    json.JSONDecodeError,
)

# Retried on a transient failure, because asking again costs nothing and changes
# nothing. Writes are deliberately absent: a truncated read of a chat.postMessage
# response does not mean the message failed to post, so retrying one risks two
# deployment messages in the channel — a worse outcome than none.
IDEMPOTENT = frozenset({
    "conversations.list", "conversations.replies", "conversations.info",
})
ATTEMPTS = 3
BACKOFF = 0.7  # seconds, multiplied by the attempt number


def api(method: str, payload: dict[str, Any]) -> dict[str, Any]:
    attempts = ATTEMPTS if method in IDEMPOTENT else 1
    for attempt in range(1, attempts + 1):
        request = urllib.request.Request(
            API + method,
            data=json.dumps(payload).encode(),
            headers={
                "Authorization": f"Bearer {token()}",
                "Content-Type": "application/json; charset=utf-8",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                return dict(json.loads(response.read().decode()))
        except TRANSIENT as exc:
            if attempt == attempts:
                raise
            warn(f"{method} failed ({exc}); retry {attempt + 1} of {attempts}.")
            time.sleep(BACKOFF * attempt)
    raise AssertionError("unreachable")  # the loop returns or re-raises


def api_form(method: str, params: dict[str, str]) -> dict[str, Any]:
    """Form-encoded call. `files.getUploadURLExternal` does not accept a JSON body,
    and answers `invalid_arguments` if you send one — a failure that only appears
    once the scope check stops firing first."""
    request = urllib.request.Request(
        API + method,
        data=urllib.parse.urlencode(params).encode(),
        headers={
            "Authorization": f"Bearer {token()}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        return dict(json.loads(response.read().decode()))


def channel_slug() -> str:
    """`rl_shopify_admin` -> `shopify-admin`.

    Copied from the generator's tools/slack_channel.py, which creates these
    channels. Deriving it any other way puts the audit in a channel that does not
    exist: the `rl_` prefix is stripped, so this repo is `aftership`, not
    `rl-aftership`.
    """
    app = os.environ.get("APP_NAME") or REPO_ROOT.name
    slug = re.sub(r"^rl[-_]?", "", app.strip(), flags=re.IGNORECASE)
    slug = slug.lower().strip("-_ ")
    slug = re.sub(r"[\s_]+", "-", slug)
    slug = re.sub(r"[^a-z0-9-]", "-", slug)
    slug = re.sub(r"-{2,}", "-", slug).strip("-")
    return slug or "env"


def channel_names() -> list[str]:
    """Current name first, then the pre-rename one the generator still honours."""
    slug = channel_slug()
    return [f"ai-labs-{slug}-rl", f"ai-lab-{slug}-rl"]


def channel_name() -> str:
    return channel_names()[0]


CHANNEL_CACHE = REPO_ROOT / ".audit-cache" / "slack-channel.txt"


def cached_channel() -> str | None:
    """The id this repo resolved last time. A repo's channel does not move.

    Stamped with the slug it was resolved for, and ignored if that no longer
    matches: renaming a channel keeps its id, but renaming the *repo* points at a
    different channel entirely, and a cache that outlived its question is worse than
    no cache — it would file every report in the old env's channel.
    """
    try:
        parts = CHANNEL_CACHE.read_text().split()
    except OSError:
        return None
    if len(parts) != 2 or parts[0] != channel_slug():
        return None
    return parts[1] if re.fullmatch(r"[A-Z][A-Z0-9]{6,}", parts[1]) else None


def resolve_channel() -> str | None:
    """The id push_to_ecr.sh already found, or the cached one, or look it up.

    The lookup is a paginated conversations.list — the largest response this file
    ever reads, and the one that arrived truncated and took a whole deploy's
    announcements down with it. It is also entirely avoidable: a repo maps to one
    channel, permanently, so the id is worth remembering. The listing now runs once
    per machine instead of four times per push, which removes the fragile call from
    the path every push depends on.
    """
    existing = os.environ.get("SLACK_CHANNEL_ID", "").strip()
    if existing:
        return existing
    if not token():
        return None
    remembered = cached_channel()
    if remembered:
        return remembered
    wanted, cursor = channel_names(), ""
    for _ in range(10):  # paginate, but never spin forever
        try:
            # Asking for private channels needs groups:read. A token with only
            # channels:read gets missing_scope for the whole call — including the
            # public channels it is entitled to — so narrow and retry rather than
            # reporting "channel not found" for a channel we simply never listed.
            listing = {"limit": 200, "exclude_archived": True,
                       **({"cursor": cursor} if cursor else {})}
            response = api("conversations.list",
                           {**listing, "types": "public_channel,private_channel"})
            if response.get("error") == "missing_scope":
                response = api("conversations.list",
                               {**listing, "types": "public_channel"})
        except TRANSIENT as exc:
            warn(f"Slack unreachable while finding #{wanted[0]} ({exc}).")
            return None
        if not response.get("ok"):
            warn(f"could not list channels: {response.get('error')}")
            return None
        for channel in response.get("channels", []):
            if channel.get("name") in wanted:
                found = str(channel.get("id"))
                try:
                    CHANNEL_CACHE.parent.mkdir(parents=True, exist_ok=True)
                    CHANNEL_CACHE.write_text(f"{channel_slug()} {found}\n")
                except OSError:
                    pass  # the cache is an accelerator, never a dependency
                return found
        cursor = response.get("response_metadata", {}).get("next_cursor", "")
        if not cursor:
            break
    warn(f"Slack channel #{wanted[0]} not found (nor #{wanted[1]}).")
    return None


def latest_report(audit: str) -> Path | None:
    directory, pattern, _label, legacy_dir, legacy_pattern = REPORTS[audit]
    best, best_n = None, -1
    places = [(directory, pattern)]
    if legacy_dir is not None and legacy_pattern is not None:
        places.append((legacy_dir, legacy_pattern))
    for place, expression in places:
        if not place.is_dir():
            continue
        for path in place.iterdir():
            match = re.fullmatch(expression, path.name)
            if match and int(match.group(1)) > best_n:
                best, best_n = path, int(match.group(1))
    return best


def summarise(report: Path) -> dict[str, str]:
    """The few lines worth putting in a channel, out of a ~78 KB report."""
    text = report.read_text(errors="replace")
    out: dict[str, str] = {"file": report.name}

    score = re.search(r"Overall score:\s*\**\s*(\d{1,3})\s*\**\s*\(?([A-F])?", text)
    if score:
        out["score"] = score.group(1)
        out["grade"] = score.group(2) or ""

    section = re.search(r"^##\s+Gate Summary\s*$(.*?)(?=^##\s|\Z)", text, re.S | re.M)
    if section:
        totals = {"critical": 0, "high": 0, "medium": 0, "low": 0}
        for line in section.group(1).splitlines():
            if not line.lstrip().startswith("|"):
                continue
            cells = [c.replace("*", "").replace("`", "").strip()
                     for c in line.strip().strip("|").split("|")]
            if len(cells) < 5 or not all(re.fullmatch(r"\d+", c) for c in cells[1:5]):
                continue
            # Indexed, not zipped: see the note in audit_report.py — strict= needs
            # 3.10 and these run under the bare `python3` on PATH.
            for index, key in enumerate(totals):
                totals[key] += int(cells[1 + index])
        out["open"] = " · ".join(f"{v} {k}" for k, v in totals.items() if v) or "nothing open"

    scope = re.search(r"^Audit-scope:\s*(\w+)", text, re.M)
    if scope:
        out["scope"] = scope.group(1)
    risk = re.search(r"^\s*1\.\s+(.{10,200})", text, re.M)
    if risk:
        out["top_risk"] = re.sub(r"\s+", " ", risk.group(1)).strip()
    return out


def thread_ref() -> tuple[str | None, str | None]:
    """The deployment message to reply into: (channel, ts).

    An exported SLACK_MESSAGE_TS wins, for a caller that has one. Otherwise read
    what deploy-start persisted — the only channel that survives to a detached
    audit finishing 45 minutes later.
    """
    ts = os.environ.get("SLACK_MESSAGE_TS", "").strip()
    channel = os.environ.get("SLACK_CHANNEL_ID", "").strip()
    if ts:
        return (channel or None), ts
    try:
        stored = (REPO_ROOT / ".audit-cache" / "slack-thread.txt").read_text().split()
        if len(stored) == 2:
            return stored[0], stored[1]
    except OSError:
        pass
    return (channel or None), None


def regeneration_reason(audit: str) -> str:
    """Why the gate decided this audit needs re-running, as it phrased it.

    "Regenerating" on its own reads as noise. The channel should know whether the
    score is being re-measured because the code moved, because no report existed,
    or because the report aged out — those mean different things to whoever is
    reading.
    """
    path = REPO_ROOT / ".audit-cache" / f"{audit}-reason.txt"
    try:
        return path.read_text(errors="replace").strip()
    except OSError:
        return ""


def in_flight() -> set[str]:
    """Audits generating right now, from the markers audit_background.sh writes.

    Detected rather than declared, so a scorecard rendered by any caller tells the
    truth about what is running.
    """
    directory = REPO_ROOT / ".audit-cache" / "background"
    if not directory.is_dir():
        return set()
    return {p.stem for p in directory.glob("*.running")}


def skipped_audits() -> dict[str, Any]:
    """What the last gate run was told to skip, and by whom.

    A skip is the one outcome nobody would otherwise hear about: the push
    succeeds, the channel says nothing, and the audit silently stops existing for
    that commit. Surfacing it is what keeps the bypass honest.
    """
    path = REPO_ROOT / ".audit-cache" / "skips.json"
    if not path.is_file():
        return {}
    try:
        return dict(json.loads(path.read_text()))
    except (OSError, json.JSONDecodeError):
        return {}


def deploy_message(status: str, version: str, image: str, generating: set[str]) -> str:
    """The whole deployment post: status, audits, artefact. Kept short."""
    app = os.environ.get("APP_NAME") or REPO_ROOT.name
    sha = git("rev-parse", "--short", "HEAD") or "unknown"
    branch = git("rev-parse", "--abbrev-ref", "HEAD") or "unknown"
    who = git("config", "user.email") or "unknown"
    return "\n".join([
        f"🚀 *SAIL Bot — ECR Deployment - {app}*",
        "",
        f"*Status:* {status}",
        f"*Commit:* `{sha}` on `{branch}` · {who}",
        "",
        scorecard(generating),
        "",
        "*Deployment*",
        f"• Version: `{version}`",
        f"• Image: `{image}`",
    ])


def scorecard(generating: set[str]) -> str:
    """Compact audit block for the deployment message.

    Reads scripts/audit_report.py rather than parsing reports again — one parser,
    so the channel and the terminal cannot disagree about a score.

    There is no "stale" or "re-measuring" state to render: audits are produced
    deliberately, so a push either has a report or does not.
    """
    try:
        raw = subprocess.run(
            ("python3", str(REPO_ROOT / "scripts" / "audit_report.py"), "--json"),
            cwd=REPO_ROOT, capture_output=True, text=True, check=False, timeout=30,
        ).stdout
        reports = json.loads(raw)["reports"]
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError, KeyError):
        return "*Audits:* _summary unavailable_"

    lines = ["*Audits:*"]
    for r in reports:
        label = r.get("label", r.get("audit", "?"))
        if not r.get("exists"):
            state = "🔄 _generating…_" if r.get("audit") in generating else "⚠️ *no report*"
            lines.append(f"• {label}: {state}")
            if r.get("audit") not in generating:
                # audit_report.py writes `how` as two lines padded for column
                # alignment in a terminal. Slack is not a terminal: embedded raw, the
                # padding survived and the second way wrapped into a ragged line
                # halfway across the message. Flatten it to one row instead.
                ways = " · ".join(
                    re.sub(r"\s+", " ", way).strip()
                    for way in str(r.get("how", "/data-audit")).splitlines()
                    if way.strip()
                )
                lines.append(f"    ↳ _produce one — {ways}_")
            continue
        score = r.get("derived_score", r.get("declared_score"))
        grade = f" ({r['grade']})" if r.get("grade") else ""
        mark = PASS_ICON if isinstance(score, int) and score >= 90 else FAIL_ICON
        open_bits = " · ".join(f"{n} {s}" for s, n in (r.get("open") or {}).items() if n)
        version = f"v{r['version']:03d}" if r.get("version", -1) >= 0 else ""
        suffix = "  🔄 _regenerating_" if r.get("audit") in generating else ""
        lines.append(
            f"• {label}: {mark} `{score}{grade}` — {open_bits or 'nothing open'}"
            f"  ·  {version} {r.get('date') or ''}{suffix}".rstrip()
        )
        # What moved since the last report. This is the line a developer looks for
        # after a round of fixes, and the one the score alone cannot show: a
        # saturated category reads 0 whether they fixed nothing or thirty things.
        moved = r.get("progress")
        if moved:
            lines.append(
                f"    ↳ _since v{moved['since_version']:03d}: "
                f"{len(moved['resolved'])} resolved · {len(moved['new'])} new · "
                f"{len(moved['still_open'])} still open_"
            )
        for label, over in (r.get("saturation") or {}).items():
            lines.append(
                f"    ↳ _{label} is at 0 — {over} points of findings sit below the "
                f"floor, so fixes show only once those clear_"
            )
        for problem in r.get("problems", []):
            lines.append(f"    ↳ _{problem}_")
    if generating:
        lines.append("_The new report will be posted in this thread when ready._")
    return "\n".join(lines)


def upload(report: Path, channel: str, thread: str | None) -> None:
    """files.upload is retired; this is the external-upload flow."""
    data = report.read_bytes()
    ticket = api_form("files.getUploadURLExternal",
                      {"filename": report.name, "length": str(len(data))})
    if not ticket.get("ok"):
        warn(f"could not get an upload URL: {ticket.get('error')}")
        return
    boundary = "----audit-slack-boundary"
    body = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; "
        f"filename=\"{report.name}\"\r\nContent-Type: text/markdown\r\n\r\n"
    ).encode() + data + f"\r\n--{boundary}--\r\n".encode()
    request = urllib.request.Request(
        ticket["upload_url"], data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(request, timeout=60):
        pass
    complete: dict[str, str] = {
        "files": json.dumps([{"id": ticket["file_id"], "title": report.name}]),
        "channel_id": channel,
    }
    if thread:
        complete["thread_ts"] = thread
    done = api_form("files.completeUploadExternal", complete)
    if not done.get("ok"):
        warn(f"upload did not complete: {done.get('error')}")
    else:
        print(f"audit_slack: attached {report.name} ({len(data)} bytes)")


def post_failure(audit: str, reason: str, dry_run: bool) -> int:
    """Say that an audit died, in the thread where its result was expected.

    Silence is the worst outcome here. A run that fails leaves the channel showing
    the previous score, and the next push announcing "generating in the background"
    again — so the automation looks healthy while producing nothing. That is the
    same failure mode the old gate had, and it is not worth reproducing.
    """
    label = REPORTS[audit][2]
    message = "\n".join([
        f"{FAIL_ICON} *{label} audit did not finish*",
        f"• {reason}",
        f"• Log: `.audit-cache/background/{audit}.log`",
        "• The score above, if any, is from the previous run — not this push.",
    ])
    channel = resolve_channel()
    _stored_channel, thread = thread_ref()

    if dry_run or not token() or not channel:
        print(f"--- would post to #{channel_name()}"
              f"{' in thread' if thread else ''} ---\n{message}\n--- end ---")
        return 0
    payload: dict[str, Any] = {"channel": channel, "text": message}
    if thread:
        payload["thread_ts"] = thread
    try:
        response = api("chat.postMessage", payload)
        if not response.get("ok"):
            warn(f"Slack refused the failure notice: {response.get('error')}")
    except TRANSIENT as exc:
        warn(f"Slack unreachable ({exc}); continuing.")
    return 0


def post_report(audit: str, report: Path, dry_run: bool) -> int:
    info = summarise(report)
    label = REPORTS[audit][2]
    score = info.get("score", "?")
    grade = f" ({info['grade']})" if info.get("grade") else ""
    mark = PASS_ICON if score.isdigit() and int(score) >= 90 else FAIL_ICON
    version = re.search(r"v(\d+)\.md$", report.name)
    lines = [
        f"{mark} *{label} audit ready* — `{score}{grade}`"
        + (f"  ·  v{version.group(1)}" if version else ""),
        f"• Open: {info.get('open') or 'counts unavailable'}",
    ]
    if info.get("scope"):
        lines.append(f"• Scope: {info['scope']}")
    if info.get("top_risk"):
        lines.append(f"• Top risk: {info['top_risk']}")
    lines.append(f"• Saved as `{report.relative_to(REPO_ROOT)}` — review and commit")
    message = "\n".join(lines)

    channel = resolve_channel()
    # Only reply into a deploy thread when this run *belongs* to that deploy. The
    # push exports SLACK_MESSAGE_TS and every audit it launches inherits it. A
    # hand-run audit has no such parent, and the ref persisted on disk never
    # expires — so falling back to it files today's report as a reply to whichever
    # push happened to run last, possibly days ago, where nobody is looking.
    thread = os.environ.get("SLACK_MESSAGE_TS", "").strip() or None

    if dry_run or not token() or not channel:
        if not dry_run and not token():
            warn("SLACK_BOT_TOKEN not set — not posting.")
        print(f"--- would post to #{channel_name()}"
              f"{' in thread' if thread else ''} ---")
        print(message)
        print(f"--- and attach {report.name} ---")
        return 0

    payload: dict[str, Any] = {"channel": channel, "text": message}
    if thread:
        payload["thread_ts"] = thread
    try:
        response = api("chat.postMessage", payload)
    except TRANSIENT as exc:
        warn(f"Slack unreachable ({exc}); continuing.")
        return 0
    if not response.get("ok"):
        warn(f"Slack refused the message: {response.get('error')}")
        return 0
    # The message is already in the channel. A failed attachment costs the file, not
    # the announcement — and the announcement says where the report is saved, so
    # losing the upload is survivable in a way losing this whole call is not.
    try:
        upload(report, channel, thread or str(response.get("ts") or ""))
    except TRANSIENT as exc:
        warn(f"could not attach {report.name} ({exc}); the message was posted.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    # So a caller can resolve the token once and export it, instead of every
    # invocation paying for its own `gh` subprocess. Keeps the knowledge of where
    # the token lives in this file, which is the only place that should hold it.
    sub.add_parser("token", help="print the resolved bot token, or nothing")

    card = sub.add_parser("scorecard", help="print the audit block for the deploy message")
    card.add_argument("--generating", default="",
                      help="comma-separated audits regenerating; detected if omitted")

    start = sub.add_parser("deploy-start", help="post the deployment message, print 'channel ts'")
    start.add_argument("--status", default="🔄 Deployment started")
    start.add_argument("--version", default="Pending")
    start.add_argument("--image", default="Pending")

    ref = sub.add_parser("deploy-refresh",
                         help="re-render the deployment message, keeping its status line")
    ref.add_argument("--dry-run", action="store_true")

    upd = sub.add_parser("deploy-update", help="update the deployment message in place")
    upd.add_argument("--status", required=True)
    upd.add_argument("--version", default="Pending")
    upd.add_argument("--image", default="Pending")

    bad = sub.add_parser("failure", help="say an audit did not finish")
    bad.add_argument("--audit", choices=("data", "perf"), required=True)
    bad.add_argument("--reason", required=True)
    bad.add_argument("--dry-run", action="store_true")

    rep = sub.add_parser("report", help="post a freshly generated audit in-thread")
    rep.add_argument("--audit", choices=("data", "perf"), required=True)
    rep.add_argument("--report", required=True)
    rep.add_argument("--dry-run", action="store_true")

    args = parser.parse_args()
    load_env_files()

    if args.command == "token":
        print(token())
        return 0

    if args.command == "scorecard":
        declared = {a.strip() for a in args.generating.split(",") if a.strip()}
        print(scorecard(declared or in_flight()))
        return 0

    if args.command == "deploy-refresh":
        # Re-render in place, preserving whatever status the deploy reached. The
        # audit finishes minutes after the push, so the deploy's own outcome is
        # already decided and must not be overwritten by this.
        stored_channel, ts = thread_ref()
        channel = stored_channel or resolve_channel()
        if not token() or not channel or not ts:
            return 0
        try:
            history = api("conversations.replies", {"channel": channel, "ts": ts, "limit": 1})
            existing = (history.get("messages") or [{}])[0].get("text", "")
        except TRANSIENT:
            return 0
        status = next((ln.split(":", 1)[1].strip()
                       for ln in existing.splitlines() if ln.startswith("*Status:*")), "")
        version = next((ln.split("`")[1] for ln in existing.splitlines()
                        if ln.startswith("• Version:") and "`" in ln), "Pending")
        image = next((ln.split("`")[1] for ln in existing.splitlines()
                      if ln.startswith("• Image:") and "`" in ln), "Pending")
        text = deploy_message(status or "Deployment finished", version, image, in_flight())
        try:
            api("chat.update", {"channel": channel, "ts": ts, "text": text})
        except TRANSIENT as exc:
            warn(f"Slack unreachable ({exc}); continuing.")
        return 0

    if args.command in ("deploy-start", "deploy-update"):
        text = deploy_message(args.status, args.version, args.image, in_flight())
        channel = resolve_channel()
        if not token() or not channel:
            if not token():
                warn("SLACK_BOT_TOKEN not set — not posting the deployment message.")
            print(f"--- would post to #{channel_name()} ---\n{text}\n--- end ---")
            return 0
        try:
            if args.command == "deploy-start":
                response = api("chat.postMessage", {"channel": channel, "text": text})
                if response.get("ok"):
                    # Persist it. Audits are launched detached and finish long after
                    # this process exits, so an exported variable does not reach
                    # them — the first real run posted its report as a new
                    # channel message instead of a threaded reply because of this.
                    state = REPO_ROOT / ".audit-cache" / "slack-thread.txt"
                    try:
                        state.parent.mkdir(parents=True, exist_ok=True)
                        state.write_text(f"{channel} {response.get('ts')}\n")
                    except OSError:
                        pass
                    # The shell captures these and exports them, so the audits that
                    # finish minutes later reply into this very message.
                    print(f"{channel} {response.get('ts')}")
            else:
                ts = os.environ.get("SLACK_MESSAGE_TS", "").strip()
                if not ts:
                    warn("SLACK_MESSAGE_TS not set — nothing to update.")
                    return 0
                response = api("chat.update", {"channel": channel, "ts": ts, "text": text})
        except TRANSIENT as exc:
            warn(f"Slack unreachable ({exc}); continuing.")
            return 0
        if not response.get("ok"):
            warn(f"Slack refused the message: {response.get('error')}")
        return 0

    if args.command == "failure":
        return post_failure(args.audit, args.reason, args.dry_run)

    path = Path(args.report)
    if not path.is_absolute():
        path = REPO_ROOT / path
    if not path.is_file():
        warn(f"{path} does not exist; nothing to post.")
        return 0
    return post_report(args.audit, path, args.dry_run)


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except SystemExit:
        raise
    except Exception as exc:  # noqa: BLE001 — a notifier must never fail a push
        warn(f"unexpected error ({exc}); continuing without posting.")
        raise SystemExit(0) from None
