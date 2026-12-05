"""Run datetime's wall clock from a configured anchor, at real speed.

Call ``apply_datetime_override()`` once at app startup, **before** any route
modules are imported. ``time.time()`` and monotonic clocks stay real.
"""

from __future__ import annotations

import contextlib
import datetime as _dt
import os
import time
import warnings

# After a reload the module attributes already hold the patched classes.
_real_datetime: type[_dt.datetime] = getattr(_dt.datetime, "_rl_real", _dt.datetime)
_real_date: type[_dt.date] = getattr(_dt.date, "_rl_real", _dt.date)
_offset = _dt.timedelta()


def clock_started_at() -> float:
    """Epoch seconds the clock started at: one value per container, shared by every process."""
    env = os.environ.get("RL_ENV_CLOCK_STARTED_AT", "").strip()
    if env:
        return float(env)
    path = os.environ.get("RL_ENV_CLOCK_FILE") or "/tmp/rl-env-clock-started-at"
    tmp = f"{path}.{os.getpid()}"
    try:
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(f"{time.time():.3f}")
        with contextlib.suppress(FileExistsError):
            os.link(tmp, path)  # atomic and exclusive: the first process's start wins
        with open(path, encoding="utf-8") as f:
            return float(f.read())
    except (OSError, ValueError):
        return time.time()
    finally:
        with contextlib.suppress(OSError):
            os.unlink(tmp)


class _RealInstances(type):
    # Code that captured the patched class (SQLAlchemy's SQLite DateTime) must
    # still accept real datetimes, e.g. those Pydantic builds.
    _rl_real: type

    def __instancecheck__(cls, instance: object) -> bool:
        return isinstance(instance, cls._rl_real)

    def __subclasscheck__(cls, subclass: type) -> bool:
        return issubclass(subclass, cls._rl_real)


class ReferenceDatetime(_real_datetime, metaclass=_RealInstances):  # type: ignore[valid-type,misc]
    _rl_real = _real_datetime

    @classmethod
    def now(cls, tz: _dt.tzinfo | None = None) -> _dt.datetime:
        return _real_datetime.now(tz) + _offset

    @classmethod
    def utcnow(cls) -> _dt.datetime:
        return _real_datetime.now(_dt.timezone.utc).replace(tzinfo=None) + _offset

    @classmethod
    def today(cls) -> _dt.datetime:
        return cls.now()


class ReferenceDate(_real_date, metaclass=_RealInstances):  # type: ignore[valid-type,misc]
    _rl_real = _real_date

    @classmethod
    def today(cls) -> _dt.date:
        return ReferenceDatetime.now().date()


def apply_datetime_override(current_date_iso: str) -> None:
    """Make now = anchor + time since ``clock_started_at()``; an empty anchor means real time.

    Args:
        current_date_iso: ISO 8601 anchor, e.g. ``"2025-09-15T00:00:00Z"``; a
            stamp without a zone is UTC.
    """
    global _offset
    if not current_date_iso.strip():
        _dt.datetime = _real_datetime  # type: ignore[misc]
        _dt.date = _real_date  # type: ignore[misc]
        return
    anchor = _real_datetime.fromisoformat(current_date_iso.strip().replace("Z", "+00:00"))
    if anchor.tzinfo is None:
        anchor = anchor.replace(tzinfo=_dt.timezone.utc)
    _offset = anchor - _real_datetime.fromtimestamp(clock_started_at(), _dt.timezone.utc)
    # pydantic.v1 subclasses date with its own metaclass; FastAPI imports it lazily,
    # which would conflict with the patched classes, so build it on the real ones first.
    with contextlib.suppress(ImportError), warnings.catch_warnings():
        warnings.simplefilter("ignore")
        import pydantic.v1  # noqa: F401
    _dt.datetime = ReferenceDatetime  # type: ignore[misc]
    _dt.date = ReferenceDate  # type: ignore[misc]
