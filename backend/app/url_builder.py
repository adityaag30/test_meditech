"""Helpers for composing public-facing absolute URLs.

Every absolute URL a response hands back to a client — deep links, share links,
file/download URLs — must be built against the configured public base
(``settings.app_url``) rather than a hardcoded vendor host, so a copied link
opens the target in *this* deployment. See ``app/config.py:Settings.app_url``.

This module is intentionally **domain-agnostic**: it only knows how to join a
path onto the app base. Each project adds its own route-shaped builders here
(e.g. ``def record_permalink(record_id): return absolute_url(f"/records/{record_id}")``)
so the app-specific URL shapes live in one place and stay consistent between the
UI-facing API and any MCP tools. Keep it in sync with the MCP server's own
base-URL helper if one exists.
"""

from __future__ import annotations

from app.config import settings


def app_base_url() -> str:
    """The public app base URL with any trailing slash removed."""
    return settings.app_url.rstrip("/")


def absolute_url(path: str) -> str:
    """Join ``path`` onto the public app base.

    ``path`` may be absolute-from-root (``/foo``) or relative (``foo``); the
    result is always ``<app_base_url>/<path>`` with exactly one separator.
    """
    return f"{app_base_url()}/{path.lstrip('/')}"
