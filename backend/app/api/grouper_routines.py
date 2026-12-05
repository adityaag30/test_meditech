"""Load ABS DRG Update File and Grouper Load Status."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.models import GrouperLoad, StaffUser
from app.schemas.grouper_routines import (
    GrouperLoadList,
    GrouperLoadOut,
    LoadCreate,
    LoadDictionaryOut,
    LoadInfo,
    WebVersionList,
    WebVersionOut,
)
from app.services import grouper_routines_service as svc
from app.services.reference_service import current_user

router = APIRouter(prefix="/grouper-updates", tags=["Grouper Updates"])

_NOT_FOUND = {
    "description": "Version not found (on WEB or in this system).",
    "content": {"application/json": {"example": {"detail": "Version 44 was not found on WEB"}}},
}
_INVALID = {
    "description": "No step checked, or the version is outside the Earliest / Latest Version range.",
    "content": {"application/json": {"example": {"detail": "Select at least one Grouper Update step"}}},
}

_STEP_LABELS = [
    ("download_programs", "Download Grouper programs and files"),
    ("load_programs", "Load Grouper programs and files"),
    ("download_instructions", "Download instructions"),
    ("load_gems", "Load GEMs if available"),
]


def _load_out(load: GrouperLoad, user: StaffUser, version: str) -> GrouperLoadOut:
    return GrouperLoadOut(
        id=load.id,
        version=version,
        started_at=load.started_at,
        ended_at=load.ended_at,
        elapsed_time=svc.elapsed(load.started_at, load.ended_at),
        user=user.name,
        status="Complete" if load.status == "Complete" else "Downloaded",
        steps=[label for attr, label in _STEP_LABELS if getattr(load, attr)],
        dictionaries=[LoadDictionaryOut.model_validate(d) for d in load.dictionaries],
    )


@router.get(
    "/info",
    response_model=LoadInfo,
    summary="Load ABS DRG Update File information",
    description="The information grid: From Universe, From HCIS Database, and the Earliest / Latest grouper version of this system.",
    response_description="Universe, database and version range.",
)
def get_info(db: Session = DbSession) -> LoadInfo:
    return LoadInfo(**svc.load_info(db))


@router.get(
    "/web-versions",
    response_model=WebVersionList,
    summary="Grouper Versions Found on WEB",
    description="Every MS-DRG grouper version published for download, newest first. The catalog is small, so it is never paged.",
    response_description="WEB Grouper Versions.",
)
def list_web_versions(db: Session = DbSession) -> WebVersionList:
    return WebVersionList(items=[WebVersionOut.model_validate(v) for v in svc.web_versions(db)])


@router.post(
    "/loads",
    response_model=GrouperLoadOut,
    status_code=status.HTTP_201_CREATED,
    summary="Load a grouper version (Load)",
    description=(
        "Runs the checked **Grouper Update** steps for the **Include Version** after the user answers "
        "*Proceed?* and records a grouper load with the progress of each grouper dictionary "
        "(codes in file vs. loaded). Without *Load Grouper programs and files* the dictionaries are "
        "downloaded but not loaded; *Load GEMs if available* adds the GEMs files delivered with the version."
    ),
    response_description="The recorded load.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def create_load(body: LoadCreate, db: Session = DbSession) -> GrouperLoadOut:
    load = svc.run_load(
        db,
        version_mnemonic=body.version,
        download_programs=body.download_programs,
        load_programs=body.load_programs,
        download_instructions=body.download_instructions,
        load_gems=body.load_gems,
    )
    return _load_out(load, current_user(db), body.version)


@router.get(
    "/versions/{version}/loads",
    response_model=GrouperLoadList,
    summary="Grouper loads of an Upload Version",
    description=(
        "Grouper Load Status: the loads of one grouper version with their per-dictionary progress, "
        "sorted by Start Date/Time. Bounded to the 100 most recent loads (a version is loaded a few times)."
    ),
    response_description="Loads of the version.",
    responses={404: _NOT_FOUND},
)
def list_loads(
    version: str = Path(description="Upload Version mnemonic, e.g. `42`.", min_length=1, max_length=8),
    order: Literal["asc", "desc"] = Query(default="asc", description="Start Date/Time order: `asc` (default, oldest first) or `desc`."),
    db: Session = DbSession,
) -> GrouperLoadList:
    gv, rows = svc.loads_for_version(db, version, order == "desc")
    return GrouperLoadList(
        version=gv.mnemonic, version_name=gv.name, items=[_load_out(load, user, gv.mnemonic) for load, user in rows]
    )
