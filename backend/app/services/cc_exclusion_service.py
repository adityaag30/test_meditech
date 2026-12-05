"""View Complication/Comorbidity Exclusion: is a secondary diagnosis a CC with this principal
diagnosis in this grouper version, and the exclusion report request."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import ReportRun
from app.services.grouper_codes import cc_by_code, entries_by_code, excluded_codes
from app.services.grouper_routines_service import create_report_run
from app.services.keyset import normalize
from app.services.reference_service import grouper_version_by_mnemonic

DX_SLUG = "icd-diagnosis"


def check(db: Session, version_mnemonic: str, prin_dx: str, sec_dx: str | None) -> dict[str, Any]:
    version = grouper_version_by_mnemonic(db, version_mnemonic)
    codes = [prin_dx] + ([sec_dx] if sec_dx else [])
    entries = entries_by_code(db, DX_SLUG, version.mnemonic, codes)
    for code in codes:
        if normalize(code) not in entries:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"ICD Diagnosis {code} (version {version.mnemonic}) not found")
    prin = entries[normalize(prin_dx)]
    cc = cc_by_code(db, version, codes)
    prin_cc = cc.get(normalize(prin_dx))
    out: dict[str, Any] = {
        "version": version.mnemonic,
        "prin_dx": prin.mnemonic,
        "prin_dx_name": prin.name,
        "prin_dx_exclusion_group": prin_cc.pdx_group if prin_cc else None,
        "sec_dx": None,
        "sec_dx_name": None,
        "sec_dx_exclusion_index": None,
        "complication_comorbidity": None,
    }
    if not sec_dx:
        return out
    sec = entries[normalize(sec_dx)]
    sec_cc = cc.get(normalize(sec_dx))
    is_cc = bool(sec_cc and sec_cc.cc_level)
    excluded = bool(
        is_cc and prin_cc and normalize(sec_dx) in excluded_codes(db, version, prin_cc.pdx_group, [sec_dx])
    )
    out.update(
        sec_dx=sec.mnemonic,
        sec_dx_name=sec.name,
        sec_dx_exclusion_index=sec.mnemonic if is_cc else None,
        complication_comorbidity="Yes" if is_cc and not excluded else "No",
    )
    return out


def request_report(
    db: Session, *, version: str, from_prin_dx: str, thru_prin_dx: str, destination: str, copies: int
) -> ReportRun:
    gv = grouper_version_by_mnemonic(db, version)
    entries = entries_by_code(db, DX_SLUG, gv.mnemonic, [from_prin_dx, thru_prin_dx])
    for code in (from_prin_dx, thru_prin_dx):
        if normalize(code) not in entries:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"ICD Diagnosis {code} (version {gv.mnemonic}) not found")
    low = entries[normalize(from_prin_dx)].sort_mnemonic
    high = entries[normalize(thru_prin_dx)].sort_mnemonic
    if high < low:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Cannot be less than From Prin Dx.")
    criteria = {
        "version": gv.mnemonic,
        "from_prin_dx": entries[normalize(from_prin_dx)].mnemonic,
        "thru_prin_dx": entries[normalize(thru_prin_dx)].mnemonic,
    }
    return create_report_run(db, "cc-exclusion", criteria, destination, copies)
