"""Keyset (cursor) pagination helpers shared by lookup endpoints."""

from __future__ import annotations

import base64
import json
from typing import Any

from fastapi import HTTPException, status


def encode_cursor(values: list[Any]) -> str:
    """Opaque cursor from the sort key of the last row on a page."""
    raw = json.dumps(values, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_cursor(cursor: str | None, size: int) -> list[Any] | None:
    """Sort key encoded in a cursor; 422 when it is malformed."""
    if not cursor:
        return None
    try:
        padded = cursor + "=" * (-len(cursor) % 4)
        values = json.loads(base64.urlsafe_b64decode(padded.encode()))
    except (ValueError, json.JSONDecodeError) as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Invalid cursor") from exc
    if not isinstance(values, list) or len(values) != size:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Invalid cursor")
    return values


def prefix_upper_bound(prefix: str) -> str:
    """Smallest string greater than every string starting with `prefix` (for indexed range scans)."""
    return prefix[:-1] + chr(ord(prefix[-1]) + 1)


def normalize(text: str) -> str:
    """Search-normalized form stored next to mnemonics and names."""
    return " ".join(text.upper().split())


def mnemonic_sort_key(mnemonic: str, numeric: bool) -> str:
    """Mnemonic-sort key: numbers zero-padded in numeric dictionaries, else the search form."""
    key = normalize(mnemonic)
    return key.zfill(12) if numeric and key.isdigit() else key
