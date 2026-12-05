"""Abstracting Statistical Desktop: criteria, aggregate grid and drill-down."""

from __future__ import annotations

from fastapi import APIRouter, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.statistics import (
    StatBreakdown,
    StatDimension,
    StatGrid,
    StatisticsCriteriaIn,
    StatisticsCriteriaOut,
    StatPeriod,
    StatStatus,
)
from app.services import statistics_service as svc

router = APIRouter(prefix="/abstracting-statistics", tags=["Abstracting Statistics"])

_INVALID = {
    "description": "The range is reversed or too long, or a column is outside the range.",
    "content": {"application/json": {"example": {"detail": "A daily range can cover at most 92 days"}}},
}
StatusQuery = Query(
    default="unfinalized",
    description="ABS status group: `unfinalized` (None / In Process / Ready), `finalized` (Final) or `other` (every other status).",
)
PeriodQuery = Query(default=None, description="Column period (Daily / Monthly / Yearly); omitted = the saved criteria's period.")


@router.get(
    "/criteria",
    response_model=StatisticsCriteriaOut,
    summary="Statistical Desktop criteria",
    description="The user's date range and period (yesterday and the 35 days before it when never saved) and the range the grid covers.",
    response_description="The criteria.",
    responses={422: _INVALID},
)
def get_criteria(db: Session = DbSession) -> StatisticsCriteriaOut:
    return StatisticsCriteriaOut.model_validate(svc.get_criteria(db))


@router.put(
    "/criteria",
    response_model=StatisticsCriteriaOut,
    summary="Save Statistical Desktop criteria",
    description="Saves the date range and period. A Daily range covers at most 92 days; Monthly covers the 6 months and Yearly the 2 years ending at Thru Date.",
    response_description="The saved criteria.",
    responses={422: _INVALID},
)
def save_criteria(body: StatisticsCriteriaIn, db: Session = DbSession) -> StatisticsCriteriaOut:
    return StatisticsCriteriaOut.model_validate(svc.save_criteria(db, body.model_dump()))


@router.get(
    "/grid",
    response_model=StatGrid,
    summary="Account counts by dimension and period",
    description=(
        "Accounts of the status group registered in the criteria range, grouped by **dimension** (rows) and by "
        "registration day / month / year (columns, UTC dates), with the Range Total per row and a Total row. "
        "One aggregate query over the `(abs_status, admit_at, facility_id)` index."
    ),
    response_description="The grid.",
    responses={422: _INVALID},
)
def get_grid(
    status: StatStatus = StatusQuery,
    dimension: StatDimension = Query(default="facility", description="Row dimension (default facility)."),
    period: StatPeriod | None = PeriodQuery,
    db: Session = DbSession,
) -> StatGrid:
    return StatGrid.model_validate(svc.grid(db, status, dimension, period))


@router.get(
    "/breakdown",
    response_model=StatBreakdown,
    summary="Drill-down of a grid cell, row or total",
    description=(
        "Counts of one grid row (**group_key**; omitted = the Total row) and column (**bucket**; omitted = the whole "
        "range) by a second dimension **by**."
    ),
    response_description="The drill-down rows and their total.",
    responses={422: _INVALID},
)
def get_breakdown(
    status: StatStatus = StatusQuery,
    dimension: StatDimension = Query(default="facility", description="Row dimension of the grid."),
    period: StatPeriod | None = PeriodQuery,
    group_key: str | None = Query(default=None, max_length=40, description="Key of the grid row; omitted = Total row."),
    bucket: str | None = Query(default=None, max_length=10, description="Column key (YYYY-MM-DD / YYYY-MM / YYYY); omitted = Range Total."),
    by: StatDimension = Query(default="patient_class", description="Drill-down dimension (default patient_class)."),
    db: Session = DbSession,
) -> StatBreakdown:
    return StatBreakdown.model_validate(svc.breakdown(db, status, dimension, period, group_key, bucket, by))
