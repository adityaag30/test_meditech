"""Abstracting System Status."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Path
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.system_status import (
    StatusFacility,
    SystemJobGroup,
    SystemJobOut,
    SystemStatusMain,
    SystemStatusStatistics,
)
from app.services import system_status_service as svc

router = APIRouter(prefix="/abstracting-system-status", tags=["Abstracting System Status"])

_NOT_FOUND = {
    "description": "No such facility.",
    "content": {"application/json": {"example": {"detail": "Facility MCXX not found"}}},
}

FacilityPath = Path(description="Facility mnemonic, e.g. `MCCH`.", min_length=1, max_length=16)


def _groups(rows: list[dict[str, Any]]) -> list[SystemJobGroup]:
    return [
        SystemJobGroup(
            job=SystemJobOut.model_validate(r["job"]),
            children=[SystemJobOut.model_validate(c) for c in r["children"]],
        )
        for r in rows
    ]


@router.get(
    "/facilities",
    response_model=list[StatusFacility],
    summary="Facilities",
    description="Facilities whose abstracting background jobs are monitored, sorted by name (small bounded catalog).",
    response_description="Facilities of the Facility list box.",
)
def list_facilities(db: Session = DbSession) -> list[StatusFacility]:
    return [StatusFacility.model_validate(f) for f in svc.facilities(db)]


@router.get(
    "/{facility}/main",
    response_model=SystemStatusMain,
    summary="Main tab",
    description=(
        "Midnight Run (with its jobs), Daily Charge Txn Compile and Scheduled Submission Files of a "
        "facility. Each grid lists the most recent runs only (bounded), newest first."
    ),
    response_description="Main tab panels of the facility.",
    responses={404: _NOT_FOUND},
)
def get_main(facility: str = FacilityPath, db: Session = DbSession) -> SystemStatusMain:
    fac = svc.facility_by_mnemonic(db, facility)
    data = svc.main_tab(db, fac)
    return SystemStatusMain(
        facility=fac.mnemonic,
        midnight_runs=_groups(data["midnight_runs"]),
        daily_charges=[SystemJobOut.model_validate(j) for j in data["daily_charges"]],
        charges_posted_on=data["charges_posted_on"],
        submissions=_groups(data["submissions"]),
    )


@router.get(
    "/{facility}/statistics",
    response_model=SystemStatusStatistics,
    summary="Statistics tab",
    description=(
        "Daily (with their compile steps), Monthly and Yearly Statistics jobs of a facility, and the "
        "Daily Capacity Statistics of all facilities, with each panel's Last Compiled / Last Purged "
        "summary. Grids list the most recent runs only (bounded), newest first."
    ),
    response_description="Statistics tab panels of the facility.",
    responses={404: _NOT_FOUND},
)
def get_statistics(facility: str = FacilityPath, db: Session = DbSession) -> SystemStatusStatistics:
    fac = svc.facility_by_mnemonic(db, facility)
    data = svc.statistics_tab(db, fac)
    return SystemStatusStatistics(
        facility=fac.mnemonic,
        daily=_groups(data["daily"]),
        daily_last_compiled=data["daily_last_compiled"],
        daily_last_purged=data["daily_last_purged"],
        monthly=[SystemJobOut.model_validate(j) for j in data["monthly"]],
        last_compiled_calendar_month=data["last_compiled_calendar_month"],
        last_compiled_fiscal_month=data["last_compiled_fiscal_month"],
        yearly=[SystemJobOut.model_validate(j) for j in data["yearly"]],
        last_compiled_calendar_year=data["last_compiled_calendar_year"],
        last_compiled_fiscal_year=data["last_compiled_fiscal_year"],
        capacity=[SystemJobOut.model_validate(j) for j in data["capacity"]],
        capacity_last_compiled=data["capacity_last_compiled"],
        capacity_last_purged=data["capacity_last_purged"],
    )
