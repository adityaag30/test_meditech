"""ABS Conversion Desktop / Initialize: conversion volumes, Load File save and Initialize."""

from __future__ import annotations

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.conversion import (
    ConversionRunCreate,
    ConversionRunDetail,
    ConversionRunPage,
    ConversionRunRow,
    InitializeRequest,
    NextVolume,
)
from app.services import conversion_service as svc

router = APIRouter(prefix="/abs-conversion", tags=["ABS Conversion"])

_NOT_FOUND = {
    "description": "No volume has this number.",
    "content": {"application/json": {"example": {"detail": "Volume 12 not found"}}},
}
_INVALID = {
    "description": "A required field is missing or a value is out of range, or the cursor is malformed.",
    "content": {"application/json": {"example": {"detail": "Initialize By Volume needs to be filled in"}}},
}

CursorQuery = Query(default=None, description="Opaque cursor from the previous page's `next_cursor`; omit for the first page.")
LimitQuery = Query(default=50, ge=1, le=100, description="Rows per page (1–100, default 50).")
VolumePath = Path(description="Volume number, e.g. `12`.", ge=1, le=999_999)


@router.get(
    "/runs",
    response_model=ConversionRunPage,
    summary="List conversion volumes (Home)",
    description=(
        "Home grid of the ABS Conversion Desktop: Description, Volume, Start Time, End Time, "
        "Accounts Read and Records Read of every volume, highest volume number first. "
        "Keyset-paged on the volume number."
    ),
    response_description="A page of volumes.",
    responses={422: _INVALID},
)
def list_runs(cursor: str | None = CursorQuery, limit: int = LimitQuery, db: Session = DbSession) -> ConversionRunPage:
    items, next_cursor = svc.list_runs(db, cursor, limit)
    return ConversionRunPage(items=[ConversionRunRow.model_validate(i) for i in items], next_cursor=next_cursor)


@router.get(
    "/volumes",
    response_model=ConversionRunPage,
    summary="ABS Conversion Volume Lookup",
    description=(
        "Volumes in number order whose number starts with **Search** (the lookup's only key is "
        "Volume, so text that is not a number finds nothing). Keyset-paged."
    ),
    response_description="A page of matching volumes; empty when nothing matches.",
    responses={422: _INVALID},
)
def lookup_volumes(
    search: str = Query(default="", max_length=10, description="Leading digits of the volume number; empty lists every volume."),
    cursor: str | None = CursorQuery,
    limit: int = LimitQuery,
    db: Session = DbSession,
) -> ConversionRunPage:
    items, next_cursor = svc.lookup_volumes(db, search, cursor, limit)
    return ConversionRunPage(items=[ConversionRunRow.model_validate(i) for i in items], next_cursor=next_cursor)


@router.get(
    "/next-volume",
    response_model=NextVolume,
    summary="Next volume number",
    description="The number Load File fills into **Volume** for a new volume (highest existing number + 1).",
    response_description="The next free volume number.",
)
def get_next_volume(db: Session = DbSession) -> NextVolume:
    return NextVolume(volume=svc.next_volume(db))


@router.get(
    "/runs/{volume}",
    response_model=ConversionRunDetail,
    summary="Get a conversion volume",
    description="Summary view / Initialize: a volume's Load File settings, read times and counts, and status.",
    response_description="The volume.",
    responses={404: _NOT_FOUND},
)
def get_run(volume: int = VolumePath, db: Session = DbSession) -> ConversionRunDetail:
    return ConversionRunDetail.model_validate(svc.run_detail(db, svc.get_run(db, volume)))


@router.post(
    "/runs",
    response_model=ConversionRunDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Save a new volume (Load File)",
    description=(
        "Load File **Save** (*Save changes?* → Yes): stores a new volume with its file and load "
        "settings. The volume starts as `Saved`; its read counts stay empty until the file is read."
    ),
    response_description="The saved volume.",
    responses={
        409: {
            "description": "The volume number is taken.",
            "content": {"application/json": {"example": {"detail": "Volume 12 already exists"}}},
        },
        422: _INVALID,
    },
)
def create_run(body: ConversionRunCreate, db: Session = DbSession) -> ConversionRunDetail:
    run = svc.create_run(db, body.model_dump(exclude={"volume"}), body.volume)
    return ConversionRunDetail.model_validate(svc.run_detail(db, run))


@router.post(
    "/initializations",
    response_model=ConversionRunDetail,
    summary="Initialize a volume",
    description=(
        "ABS Conversion Initialize: rolls back the load of **Initialize By Volume** (mode "
        "`single_volume`), marking the volume `Initialized`. `all_volumes` and `all_databases` "
        "run only in a conversion system and answer 409."
    ),
    response_description="The initialized volume.",
    responses={
        404: _NOT_FOUND,
        409: {
            "description": "Mode not available here, or the volume is already initialized.",
            "content": {
                "application/json": {
                    "example": {"detail": "Can only run ABS Conversion Initialize All Volumes in a Conversion HCIS."}
                }
            },
        },
        422: _INVALID,
    },
)
def initialize(body: InitializeRequest, db: Session = DbSession) -> ConversionRunDetail:
    run = svc.initialize(db, body.mode, body.volume, body.disable_mutexes)
    return ConversionRunDetail.model_validate(svc.run_detail(db, run))
