"""Backend application package."""

from __future__ import annotations

from collections.abc import Callable
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from fastapi import FastAPI

    from .main import create_app as create_app

__all__ = ["create_app"]


def __getattr__(name: str) -> Callable[[], FastAPI]:
    """Resolve the factory on demand so configuration imports never initialize the app."""
    if name == "create_app":
        from .main import create_app

        return create_app
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
