"""Load ABS DRG Update File and Grouper Load Status: the WEB version catalog, loads of a grouper
version and the progress of each grouper dictionary within a load."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models import (
    CcDiagnosis,
    Dictionary,
    DictionaryEntry,
    GemMapping,
    GrouperLoad,
    GrouperLoadDictionary,
    GrouperWebVersion,
    ReportRun,
    StaffUser,
)
from app.services.dictionary_service import utcnow
from app.services.reference_service import (
    GrouperVersion,
    current_user,
    find_grouper_version,
    grouper_version_by_mnemonic,
    grouper_versions,
)

# Universe and HCIS database this system downloads grouper updates into (system configuration).
FROM_UNIVERSE = "MCHEF2"
FROM_HCIS_DATABASE = "EF2 TEST"

# Grouper dictionaries a load fills, in load order: (Grouper Dictionary Name, dictionary slug).
LOAD_DICTIONARIES: list[tuple[str, str]] = [
    ("ICD Diagnosis", "icd-diagnosis"),
    ("ICD Procedure", "icd-procedure"),
    ("Major Diagnostic Category", "major-diagnostic-category"),
    ("DRG Cost Weight and LOS", "drg-cost-weight-los"),
]
CC_DICTIONARY_NAME = "CC Exclusion"
GEMS_DICTIONARY_NAME = "General Equivalency Mappings"
# Most recent loads listed for a version (a version is loaded a handful of times).
LOADS_LIMIT = 100


def web_versions(db: Session) -> list[GrouperWebVersion]:
    """The WEB catalog (bounded, one row per published version)."""
    return list(db.scalars(select(GrouperWebVersion).order_by(GrouperWebVersion.position)))


def load_info(db: Session) -> dict[str, Any]:
    versions = grouper_versions(db)
    return {
        "from_universe": FROM_UNIVERSE,
        "from_hcis_database": FROM_HCIS_DATABASE,
        "earliest_version": versions[0].mnemonic if versions else None,
        "latest_version": versions[-1].mnemonic if versions else None,
    }


def dictionary_progress(db: Session, version: GrouperVersion, load_programs: bool) -> list[GrouperLoadDictionary]:
    rows: list[GrouperLoadDictionary] = []
    for name, slug in LOAD_DICTIONARIES:
        dictionary_id = db.scalar(select(Dictionary.id).where(Dictionary.slug == slug))
        base = select(DictionaryEntry).where(
            DictionaryEntry.dictionary_id == dictionary_id, DictionaryEntry.version == version.mnemonic
        )
        in_file = db.scalar(select(func.count()).select_from(base.subquery())) or 0
        last = db.scalars(
            base.with_only_columns(DictionaryEntry.mnemonic).order_by(DictionaryEntry.sort_mnemonic.desc()).limit(1)
        ).first()
        rows.append(_progress_row(name, in_file, last or "", load_programs))
    cc_count = db.scalar(select(func.count()).where(CcDiagnosis.grouper_version_id == version.id)) or 0
    cc_last = db.scalars(
        select(CcDiagnosis.code).where(CcDiagnosis.grouper_version_id == version.id).order_by(CcDiagnosis.code.desc()).limit(1)
    ).first()
    rows.append(_progress_row(CC_DICTIONARY_NAME, cc_count, cc_last or "", load_programs))
    return rows


def _progress_row(name: str, in_file: int, last: str, loaded: bool) -> GrouperLoadDictionary:
    if in_file == 0:
        return GrouperLoadDictionary(dictionary_name=name, status="Not Available", last_code_loaded="", codes_loaded=0, codes_in_file=0)
    return GrouperLoadDictionary(
        dictionary_name=name,
        status="Complete" if loaded else "Not Loaded",
        last_code_loaded=last if loaded else "",
        codes_loaded=in_file if loaded else 0,
        codes_in_file=in_file,
    )


def run_load(
    db: Session,
    *,
    version_mnemonic: str,
    download_programs: bool,
    load_programs: bool,
    download_instructions: bool,
    load_gems: bool,
) -> GrouperLoad:
    """Download / load the chosen steps of a grouper version's update and record the load."""
    if not (download_programs or load_programs or download_instructions or load_gems):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Select at least one Grouper Update step")
    if db.scalar(select(GrouperWebVersion.id).where(GrouperWebVersion.mnemonic == version_mnemonic)) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Version {version_mnemonic} was not found on WEB")
    version = find_grouper_version(db, version_mnemonic)
    if version is None:
        info = load_info(db)
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            f"Version {version_mnemonic} is not between Earliest Version {info['earliest_version']} "
            f"and Latest Version {info['latest_version']}",
        )
    user = current_user(db)
    started = utcnow()
    rows = dictionary_progress(db, version, load_programs)
    if load_gems:
        gems = db.scalar(select(func.count()).where(GemMapping.to_version_id == version.id)) or 0
        last = db.scalars(
            select(GemMapping.source_code).where(GemMapping.to_version_id == version.id).order_by(GemMapping.source_code.desc()).limit(1)
        ).first()
        rows.append(_progress_row(GEMS_DICTIONARY_NAME, gems, last or "", True))
    load = GrouperLoad(
        grouper_version_id=version.id,
        user_id=user.id,
        started_at=started,
        ended_at=utcnow(),
        status="Complete" if load_programs else "Downloaded",
        download_programs=download_programs,
        load_programs=load_programs,
        download_instructions=download_instructions,
        load_gems=load_gems,
        created_at=started,
    )
    for pos, row in enumerate(rows):
        row.position = pos
        load.dictionaries.append(row)
    db.add(load)
    db.commit()
    db.refresh(load)
    return load


def loads_for_version(db: Session, version_mnemonic: str, descending: bool) -> tuple[GrouperVersion, list[tuple[GrouperLoad, StaffUser]]]:
    version = grouper_version_by_mnemonic(db, version_mnemonic)
    order = (GrouperLoad.started_at.desc(), GrouperLoad.id.desc()) if descending else (GrouperLoad.started_at, GrouperLoad.id)
    stmt = (
        select(GrouperLoad, StaffUser)
        .join(StaffUser, StaffUser.id == GrouperLoad.user_id)
        .where(GrouperLoad.grouper_version_id == version.id)
        .options(selectinload(GrouperLoad.dictionaries))
        .order_by(*order)
        .limit(LOADS_LIMIT)
    )
    return version, [(load, user) for load, user in db.execute(stmt).all()]


def elapsed(started: datetime, ended: datetime | None) -> str:
    """Elapsed time of a load as HH:MM:SS ("" while it runs)."""
    if ended is None:
        return ""
    seconds = max(0, int((ended - started).total_seconds()))
    return f"{seconds // 3600:02d}:{seconds % 3600 // 60:02d}:{seconds % 60:02d}"


def create_report_run(db: Session, report: str, criteria: dict[str, Any], destination: str, copies: int) -> ReportRun:
    run = ReportRun(
        report=report, criteria=criteria, destination=destination, copies=copies,
        user_id=current_user(db).id, run_at=utcnow(),
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    return run
