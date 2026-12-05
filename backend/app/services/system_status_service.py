"""Abstracting System Status: recent runs of the abstracting background jobs of a facility."""

from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import AbsSystemJob, Facility

# Most recent runs listed per panel (each grid scrolls; older runs are purged by the product).
PANEL_LIMITS = {
    "midnight_run": 30,
    "daily_charge": 30,
    "submission": 30,
    "daily_stats": 60,
    "monthly_stats": 24,
    "yearly_stats": 10,
    "capacity_stats": 60,
}


def facility_by_mnemonic(db: Session, mnemonic: str) -> Facility:
    fac = db.scalars(select(Facility).where(Facility.mnemonic == mnemonic.upper())).first()
    if fac is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Facility {mnemonic} not found")
    return fac


def facilities(db: Session) -> list[Facility]:
    """Facilities that run the abstracting background jobs, by name (bounded facility catalog)."""
    has_jobs = select(AbsSystemJob.facility_id).where(AbsSystemJob.facility_id == Facility.id).exists()
    return list(db.scalars(select(Facility).where(has_jobs).order_by(Facility.name)))


def _recent(db: Session, facility_id: int | None, panel: str) -> list[AbsSystemJob]:
    """Top-level runs of a panel, newest first, bounded by PANEL_LIMITS."""
    fac_filter = AbsSystemJob.facility_id.is_(None) if facility_id is None else AbsSystemJob.facility_id == facility_id
    stmt = (
        select(AbsSystemJob)
        .where(fac_filter, AbsSystemJob.panel == panel, AbsSystemJob.parent_id.is_(None))
        .order_by(AbsSystemJob.stats_date.desc(), AbsSystemJob.started_at.desc(), AbsSystemJob.id.desc())
        .limit(PANEL_LIMITS[panel])
    )
    return list(db.scalars(stmt))


def _children(db: Session, parents: list[AbsSystemJob]) -> dict[int, list[AbsSystemJob]]:
    """Steps of the listed runs in one batched query."""
    ids = [p.id for p in parents]
    out: dict[int, list[AbsSystemJob]] = {i: [] for i in ids}
    if not ids:
        return out
    stmt = select(AbsSystemJob).where(AbsSystemJob.parent_id.in_(ids)).order_by(AbsSystemJob.parent_id, AbsSystemJob.position)
    for child in db.scalars(stmt):
        if child.parent_id is not None:
            out[child.parent_id].append(child)
    return out


def _with_children(db: Session, parents: list[AbsSystemJob]) -> list[dict[str, Any]]:
    kids = _children(db, parents)
    return [{"job": p, "children": kids[p.id]} for p in parents]


def _max_date(db: Session, facility_id: int | None, panel: str, *, fiscal: bool | None = None) -> date | None:
    fac_filter = AbsSystemJob.facility_id.is_(None) if facility_id is None else AbsSystemJob.facility_id == facility_id
    stmt = select(func.max(AbsSystemJob.stats_date)).where(
        fac_filter, AbsSystemJob.panel == panel, AbsSystemJob.parent_id.is_(None), AbsSystemJob.status == "Completed"
    )
    if fiscal is not None:
        stmt = stmt.where(AbsSystemJob.fiscal_calendar != "" if fiscal else AbsSystemJob.fiscal_calendar == "")
    return db.scalar(stmt)


def main_tab(db: Session, facility: Facility) -> dict[str, Any]:
    charges = _recent(db, facility.id, "daily_charge")
    posted = db.scalar(
        select(func.max(AbsSystemJob.posted_through)).where(
            AbsSystemJob.facility_id == facility.id, AbsSystemJob.panel == "daily_charge"
        )
    )
    return {
        "midnight_runs": _with_children(db, _recent(db, facility.id, "midnight_run")),
        "daily_charges": charges,
        "charges_posted_on": posted,
        "submissions": _with_children(db, _recent(db, facility.id, "submission")),
    }


def statistics_tab(db: Session, facility: Facility) -> dict[str, Any]:
    return {
        "daily": _with_children(db, _recent(db, facility.id, "daily_stats")),
        "daily_last_compiled": _max_date(db, facility.id, "daily_stats"),
        "daily_last_purged": _max_date(db, facility.id, "stats_purge"),
        "monthly": _recent(db, facility.id, "monthly_stats"),
        "last_compiled_calendar_month": _max_date(db, facility.id, "monthly_stats", fiscal=False),
        "last_compiled_fiscal_month": _max_date(db, facility.id, "monthly_stats", fiscal=True),
        "yearly": _recent(db, facility.id, "yearly_stats"),
        "last_compiled_calendar_year": _max_date(db, facility.id, "yearly_stats", fiscal=False),
        "last_compiled_fiscal_year": _max_date(db, facility.id, "yearly_stats", fiscal=True),
        "capacity": _recent(db, None, "capacity_stats"),
        "capacity_last_compiled": _max_date(db, None, "capacity_stats"),
        "capacity_last_purged": _max_date(db, None, "capacity_purge"),
    }
