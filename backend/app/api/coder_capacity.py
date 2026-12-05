"""ABS Coder Capacity: new coder records and the Override tab's per-day capacities."""

from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.coder_capacity import (
    CapacityDay,
    CapacityDayPage,
    CapacityRecalculationOut,
    CapacityRecalculationPage,
    CoderCreate,
    OverrideSave,
    RecalculationRequest,
)
from app.schemas.dictionary import EntryDetail
from app.services import coder_capacity_service as svc
from app.services.dictionary_service import entry_detail, get_dictionary

router = APIRouter(prefix="/coder-capacity", tags=["Coder Capacity"])

_NOT_FOUND = {
    "description": "No such coder, or the coder has no capacity record.",
    "content": {"application/json": {"example": {"detail": "Coder HBR4417 not found"}}},
}
_INVALID = {
    "description": "Invalid date range (Thru before From, longer than 366 days) or a day outside it.",
    "content": {"application/json": {"example": {"detail": "Thru Date must be on or after From Date"}}},
}
_CONFLICT = {
    "description": "The coder already has a capacity record.",
    "content": {"application/json": {"example": {"detail": "Coder HBR4417 already has a capacity record"}}},
}

CoderPath = Path(description="Coder (staff user) mnemonic, e.g. `HBR4417`.", min_length=1, max_length=16)


@router.post(
    "/coders",
    response_model=EntryDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Add a coder (New Coder)",
    description=(
        "Answers **Yes** to the *New Coder?* confirmation: adds the ABS Coder Capacity dictionary "
        "entry of a staff user who has none yet. Mnemonic, name and Active come from the staff "
        "user; the record starts without weekly capacities. Writes a `new` Dictionary History row."
    ),
    response_description="The new coder capacity entry.",
    responses={404: _NOT_FOUND, 409: _CONFLICT},
)
def create_coder(body: CoderCreate, db: Session = DbSession) -> EntryDetail:
    entry = svc.create_coder(db, body.coder)
    return EntryDetail.model_validate(entry_detail(get_dictionary(db, svc.SLUG), entry))


@router.get(
    "/coders/{coder}/days",
    response_model=CapacityDayPage,
    summary="Capacity grid of a date range",
    description=(
        "Override tab: one row per day from **From Date** through **Thru Date** with its weekday, "
        "the Current Capacity (weekly Daily Coding Capacity of the latest effective date on or "
        "before the day) and the Override Capacity. Ranges are bounded to 366 days, so the "
        "response is never paged."
    ),
    response_description="Days of the range in date order.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_days(
    coder: str = CoderPath,
    from_date: date = Query(description="First day of the range (ISO date), e.g. `2026-08-24`."),
    thru_date: date = Query(description="Last day of the range (ISO date, on or after `from_date`)."),
    db: Session = DbSession,
) -> CapacityDayPage:
    days = svc.capacity_days(db, coder, from_date, thru_date)
    return CapacityDayPage(
        coder=coder.upper(), from_date=from_date, thru_date=thru_date,
        items=[CapacityDay.model_validate(d) for d in days],
    )


@router.put(
    "/coders/{coder}/overrides",
    response_model=CapacityDayPage,
    summary="Save Override Capacities",
    description=(
        "Override tab **Save**: sets (or, with `null`, clears) the Override Capacity of the given "
        "days and writes one Dictionary History row (record `Override`) in the same transaction. "
        "Days that do not change are skipped; a save that changes nothing writes no history."
    ),
    response_description="The range after the save.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def save_overrides(body: OverrideSave, coder: str = CoderPath, db: Session = DbSession) -> CapacityDayPage:
    days = svc.save_overrides(
        db, coder, body.from_date, body.thru_date, [(d.date, d.override_capacity) for d in body.days]
    )
    return CapacityDayPage(
        coder=coder.upper(), from_date=body.from_date, thru_date=body.thru_date,
        items=[CapacityDay.model_validate(d) for d in days],
    )


@router.post(
    "/recalculations",
    response_model=CapacityRecalculationPage,
    status_code=status.HTTP_201_CREATED,
    summary="Recalculate Capacity",
    description=(
        "Recalculate Capacity **OK**: for each coder chosen in the ABS Coder Lookup, totals the "
        "capacity of every day from **Begin Date** through **End Date** (the day's Override "
        "Capacity, else the weekly Daily Coding Capacity in effect) and stores one row per coder "
        "in a single transaction. Ranges are bounded to 366 days and 50 coders."
    ),
    response_description="The stored recalculation rows (never paged: one per coder).",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def recalculate(body: RecalculationRequest, db: Session = DbSession) -> CapacityRecalculationPage:
    rows = svc.recalculate(db, body.begin_date, body.end_date, body.coders)
    return CapacityRecalculationPage(
        items=[CapacityRecalculationOut.model_validate(r) for r in rows], next_cursor=None
    )


@router.get(
    "/recalculations",
    response_model=CapacityRecalculationPage,
    summary="List capacity recalculations",
    description="Stored Recalculate Capacity results, newest first, optionally of one coder. Keyset-paged.",
    response_description="A page of recalculation rows.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_recalculations(
    coder: str | None = Query(default=None, max_length=16, description="Only this coder's rows (mnemonic); omit for all coders."),
    cursor: str | None = Query(default=None, description="Opaque cursor from the previous page; omit for the first page."),
    limit: int = Query(default=50, ge=1, le=100, description="Rows per page (1–100, default 50)."),
    db: Session = DbSession,
) -> CapacityRecalculationPage:
    items, next_cursor = svc.list_recalculations(db, coder, cursor, limit)
    return CapacityRecalculationPage(
        items=[CapacityRecalculationOut.model_validate(i) for i in items], next_cursor=next_cursor
    )
