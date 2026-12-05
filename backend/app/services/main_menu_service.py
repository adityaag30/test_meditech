"""Main Menu: launch log (Recent / Frequent, last-used item) and the session context."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Facility, HimDepartment, MenuLaunch, SessionContext
from app.services.dictionary_service import utcnow

# Recent / Frequent are computed over the user's latest launches only, so the aggregate stays
# bounded however long the launch log grows.
USAGE_WINDOW = 500
DEFAULT_TIME_ZONE = "Eastern - US & Canada"

UsageOrder = Literal["recent", "frequent"]
LookupSort = Literal["identifier", "mnemonic", "name"]


def _user_id() -> int:
    return int(settings.current_user_id)


def record_launch(db: Session, item_key: str) -> MenuLaunch:
    launch = MenuLaunch(user_id=_user_id(), item_key=item_key, launched_at=utcnow())
    db.add(launch)
    db.commit()
    db.refresh(launch)
    return launch


def usage(db: Session, order: UsageOrder, limit: int) -> list[tuple[str, int, datetime]]:
    """(item_key, launch_count, last_launched_at) over the latest `USAGE_WINDOW` launches."""
    window = (
        select(MenuLaunch.item_key, MenuLaunch.launched_at)
        .where(MenuLaunch.user_id == _user_id())
        .order_by(MenuLaunch.launched_at.desc(), MenuLaunch.id.desc())
        .limit(USAGE_WINDOW)
        .subquery()
    )
    count = func.count().label("launch_count")
    last = func.max(window.c.launched_at).label("last_launched_at")
    stmt = select(window.c.item_key, count, last).group_by(window.c.item_key)
    if order == "recent":
        stmt = stmt.order_by(last.desc(), window.c.item_key)
    else:
        stmt = stmt.order_by(count.desc(), last.desc(), window.c.item_key)
    return [(r.item_key, r.launch_count, r.last_launched_at) for r in db.execute(stmt.limit(limit))]


def lookup_him_departments(db: Session, search: str, sort: LookupSort) -> list[HimDepartment]:
    """HIM Department Lookup over the bounded catalog (prefix match on the sort key)."""
    rows = list(db.scalars(select(HimDepartment)))
    if search:
        needle = search.upper()
        rows = [
            d
            for d in rows
            if (d.mnemonic if sort == "mnemonic" else d.name).upper().startswith(needle)
        ]
    if sort == "mnemonic":
        return sorted(rows, key=lambda d: d.mnemonic)
    return sorted(rows, key=lambda d: d.name.upper())


def get_context(db: Session) -> SessionContext | None:
    return db.scalars(select(SessionContext).where(SessionContext.user_id == _user_id())).first()


def default_him_department(db: Session) -> HimDepartment | None:
    return db.scalars(
        select(HimDepartment).where(HimDepartment.active.is_(True)).order_by(HimDepartment.mnemonic)
    ).first()


def save_context(
    db: Session, facility_mnemonic: str, him_mnemonic: str, time_zone: str
) -> SessionContext:
    facility = db.scalars(
        select(Facility).where(Facility.mnemonic == facility_mnemonic.upper())
    ).first()
    if facility is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Facility {facility_mnemonic} not found")
    dept = db.scalars(
        select(HimDepartment).where(HimDepartment.mnemonic == him_mnemonic.upper())
    ).first()
    if dept is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"HIM department {him_mnemonic} not found")
    now = utcnow()
    ctx = get_context(db)
    if ctx is None:
        ctx = SessionContext(user_id=_user_id(), created_at=now)
        db.add(ctx)
    ctx.facility_id = facility.id
    ctx.him_department_id = dept.id
    ctx.time_zone = time_zone
    ctx.updated_at = now
    db.commit()
    db.refresh(ctx)
    return ctx
