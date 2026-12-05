"""Runtime configuration loader — the single reader for config.yaml.

The mounted config.yaml is the one external configuration interface: read once at
startup, validated against config.schema.json, applied to the app. No post-startup
API calls, no externally-set env vars. This module is the ONLY place that parses
config.yaml; the backend, the MCP server, and docker/start.sh all import it.

Resolution order (first that exists wins):
  1. $RUNTIME_CONFIG_PATH       explicit override (tests / local docker)
  2. /mnt/voyager/config.yaml   what the orchestrator mounts at runtime
  3. <repo>/config.yaml         the delivered default (dev, build.sh, baked image)

If no file is found the loader returns {} and callers fall back to built-in
defaults, so the app never fails to boot merely because a config is absent. If a
file IS found but does not conform to the schema, load_config() raises (fail fast).

Runtime *behavior* lives here (config.yaml); build/deploy metadata (AWS account,
ECR repo, version) stays in app.config, read by the shell scripts.
"""

from __future__ import annotations

import json
import os
from functools import lru_cache
from pathlib import Path
from typing import Any

APP_ROOT = Path(__file__).resolve().parents[2]
_SCHEMA_PATH = APP_ROOT / "config.schema.json"
_MOUNTED = Path("/mnt/voyager/config.yaml")
_DEFAULT = APP_ROOT / "config.yaml"


def config_path() -> Path | None:
    override = os.getenv("RUNTIME_CONFIG_PATH")
    for candidate in (Path(override) if override else None, _MOUNTED, _DEFAULT):
        if candidate and candidate.exists():
            return candidate
    return None


@lru_cache
def load_config() -> dict[str, Any]:
    """Read + validate the mounted config exactly once (fail fast on a bad config)."""
    path = config_path()
    if path is None:
        return {}

    import yaml  # local import: only needed at startup

    cfg = yaml.safe_load(path.read_text()) or {}

    if _SCHEMA_PATH.exists():
        from jsonschema import Draft202012Validator, FormatChecker

        schema = json.loads(_SCHEMA_PATH.read_text())
        errors = sorted(
            Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(cfg),
            key=lambda e: list(e.path),
        )
        if errors:
            joined = "\n".join(f"  - {list(e.path)}: {e.message}" for e in errors)
            raise RuntimeError(f"{path} does not conform to config.schema.json:\n{joined}")
    return cfg


def _safe_config() -> dict[str, Any]:
    """Like load_config() but never raises — for consumers that must degrade
    gracefully rather than crash (e.g. the MCP process)."""
    try:
        return load_config()
    except Exception:
        return {}


# ── app resolution ──────────────────────────────────────────────────────────
# Per-app settings live under apps.<name>. For single-app runtimes the sole app
# is auto-resolved when no app_key is given. A flat (legacy) config with no
# `apps` key is treated as one implicit app whose settings are the top level.

def _resolve_app(cfg: dict[str, Any], app_key: str | None) -> dict[str, Any]:
    apps = cfg.get("apps")
    if isinstance(apps, dict) and apps:
        if app_key is None:
            app_key = next(iter(apps)) if len(apps) == 1 else None
        if app_key is None:
            return {}
        entry = apps.get(app_key)
        return entry if isinstance(entry, dict) else {}
    return cfg  # legacy flat config: top level is the single app


# ── global accessors (runtime-wide) ─────────────────────────────────────────

def cfg_project_name(default: str = "Irctc") -> str:
    return load_config().get("project_name") or default


def cfg_control_hub_url(default: str = "") -> str:
    return load_config().get("control_hub_url") or default


def cfg_environment(default: str = "development") -> str:
    return load_config().get("environment") or default


def cfg_basic_auth_enabled(default: bool = True) -> bool:
    ba = load_config().get("basic_auth")
    if not isinstance(ba, dict) or "enabled" not in ba:
        return default
    return bool(ba["enabled"])


def cfg_auth_keys() -> set[str]:
    """basic_auth.keys; none listed while enabled refuses every request (no built-in credential)."""
    ba = load_config().get("basic_auth") or {}
    keys = ba.get("keys")
    return set(keys) if isinstance(keys, list) else set()


# ── per-app accessors ───────────────────────────────────────────────────────

def cfg_current_user_id(default: Any = 1, app_key: str | None = None) -> Any:
    """apps.<app>.login.user_id — string or integer, as authored."""
    app = _resolve_app(load_config(), app_key)
    uid = (app.get("login") or {}).get("user_id")
    return uid if uid is not None else default


def cfg_app_url(default: str = "http://localhost:3000", app_key: str | None = None) -> str:
    app = _resolve_app(_safe_config(), app_key)
    return app.get("app_url") or default


def cfg_reference_timestamp(default: str = "", app_key: str | None = None) -> str:
    """apps.<app>.reference_current_timestamp — the clock's start, or '' for real time."""
    app = _resolve_app(_safe_config(), app_key)
    ts = app.get("reference_current_timestamp")
    return ts or default


def cfg_database_seed(default: str = "", app_key: str | None = None) -> str:
    """apps.<app>.database_seed — path to a seed SQLite DB, or '' for the baked DB."""
    app = _resolve_app(_safe_config(), app_key)
    return app.get("database_seed") or default


# ── MCP accessors (tolerant: never raise, so a bad config can't kill MCP) ────

def mcp_entry(server_key: str, app_key: str | None = None) -> dict[str, Any]:
    """Return apps.<app>.mcp_servers.<server_key>, or {} if absent."""
    app = _resolve_app(_safe_config(), app_key)
    servers = app.get("mcp_servers") or {}
    entry = servers.get(server_key)
    return entry if isinstance(entry, dict) else {}


def mcp_enabled(server_key: str, default: bool = True, app_key: str | None = None) -> bool:
    entry = mcp_entry(server_key, app_key)
    if "enabled" not in entry:
        return default
    return bool(entry["enabled"])


def mcp_port(server_key: str, default: int, app_key: str | None = None) -> int:
    port = mcp_entry(server_key, app_key).get("port")
    try:
        return int(port) if port else default
    except (TypeError, ValueError):
        return default
