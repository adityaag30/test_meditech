"""ABS conversion volumes: Home list, Volume Lookup, Load File save and Initialize."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models import ConversionRun, StaffUser
from app.services.dictionary_service import utcnow
from app.services.keyset import decode_cursor, encode_cursor
from app.services.reference_service import current_user

MAX_VOLUME = 999_999
ALL_MODES_MESSAGE = {
    "all_volumes": "Can only run ABS Conversion Initialize All Volumes in a Conversion HCIS.",
    "all_databases": "Can only run ABS Conversion Initialize All Databases in a Conversion HCIS.",
}


def _row(run: ConversionRun) -> dict[str, Any]:
    return {
        "volume": run.volume,
        "description": run.description,
        "active": run.active,
        "start_time": run.start_time,
        "end_time": run.end_time,
        "accounts_read": run.accounts_read,
        "records_read": run.records_read,
        "status": run.status,
    }


def list_runs(db: Session, cursor: str | None, limit: int) -> tuple[list[dict[str, Any]], str | None]:
    """Home grid: volumes, highest number first, keyset-paged on the volume."""
    stmt = select(ConversionRun).order_by(ConversionRun.volume.desc()).limit(limit + 1)
    after = decode_cursor(cursor, 1)
    if after is not None:
        stmt = stmt.where(ConversionRun.volume < int(after[0]))
    rows = list(db.scalars(stmt))
    more = len(rows) > limit
    rows = rows[:limit]
    return [_row(r) for r in rows], encode_cursor([rows[-1].volume]) if more and rows else None


def _prefix_ranges(prefix: str) -> list[tuple[int, int]]:
    """Volume ranges whose decimal form starts with `prefix` (an index-friendly prefix search)."""
    start = int(prefix)
    ranges = []
    width = 1
    while start * width <= MAX_VOLUME:
        ranges.append((start * width, min((start + 1) * width - 1, MAX_VOLUME)))
        width *= 10
    return ranges


def lookup_volumes(
    db: Session, search: str, cursor: str | None, limit: int
) -> tuple[list[dict[str, Any]], str | None]:
    """ABS Conversion Volume Lookup: volumes in number order whose number starts with `search`."""
    search = search.strip()
    stmt = select(ConversionRun).order_by(ConversionRun.volume).limit(limit + 1)
    if search:
        if not search.isdigit() or int(search) == 0:
            return [], None
        stmt = stmt.where(or_(*[and_(ConversionRun.volume >= lo, ConversionRun.volume <= hi) for lo, hi in _prefix_ranges(search)]))
    after = decode_cursor(cursor, 1)
    if after is not None:
        stmt = stmt.where(ConversionRun.volume > int(after[0]))
    rows = list(db.scalars(stmt))
    more = len(rows) > limit
    rows = rows[:limit]
    return [_row(r) for r in rows], encode_cursor([rows[-1].volume]) if more and rows else None


def get_run(db: Session, volume: int) -> ConversionRun:
    run = db.scalars(select(ConversionRun).where(ConversionRun.volume == volume)).first()
    if run is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Volume {volume} not found")
    return run


def run_detail(db: Session, run: ConversionRun) -> dict[str, Any]:
    names = {
        u.id: u.name
        for u in db.scalars(
            select(StaffUser).where(StaffUser.id.in_([i for i in (run.created_by_id, run.initialized_by_id) if i]))
        )
    }
    return {
        **{c.key: getattr(run, c.key) for c in ConversionRun.__table__.columns if c.key not in ("id", "created_by_id", "initialized_by_id", "updated_at")},
        "created_by": names.get(run.created_by_id, ""),
        "initialized_by": names.get(run.initialized_by_id) if run.initialized_by_id else None,
    }


def next_volume(db: Session) -> int:
    return int(db.scalar(select(func.max(ConversionRun.volume))) or 0) + 1


def create_run(db: Session, fields: dict[str, Any], volume: int | None) -> ConversionRun:
    """Load File Save: the new volume and its settings, committed as one transaction."""
    number = volume or next_volume(db)
    if db.scalars(select(ConversionRun.id).where(ConversionRun.volume == number)).first() is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Volume {number} already exists")
    user = current_user(db)
    now = utcnow()
    run = ConversionRun(volume=number, status="Saved", created_by_id=user.id, created_at=now, updated_at=now, **fields)
    try:
        db.add(run)
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(run)
    return run


def initialize(db: Session, mode: str, volume: int | None, disable_mutexes: bool) -> ConversionRun:
    """Roll back one volume's load. All Volumes / All Databases run only in a conversion system."""
    if mode in ALL_MODES_MESSAGE:
        raise HTTPException(status.HTTP_409_CONFLICT, ALL_MODES_MESSAGE[mode])
    if volume is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Initialize By Volume needs to be filled in")
    run = get_run(db, volume)
    if run.status == "Initialized":
        raise HTTPException(status.HTTP_409_CONFLICT, f"Volume {volume} has already been initialized")
    user = current_user(db)
    now = utcnow()
    try:
        run.status = "Initialized"
        run.disable_mutexes = disable_mutexes
        run.initialized_at = now
        run.initialized_by_id = user.id
        run.updated_at = now
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(run)
    return run
