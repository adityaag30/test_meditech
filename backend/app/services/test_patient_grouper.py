"""MS-DRG assignment of a test case, using the grouper version's code sets: MDC and CC level per
diagnosis (`cc_diagnoses`), CC exclusions, O.R. procedures (ICD Procedure *location*), relative
weights and lengths of stay (DRG Cost Weight and LOS) and DRG reimbursement rates."""

from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from app.models import DictionaryEntry, TestPatient, TestPatientDrgResult
from app.services.grouper_codes import cc_by_code, entries_by_code, excluded_codes
from app.services.reference_service import GrouperVersion

# MS-DRG grouping logic (public CMS definitions, reduced to the MDCs of the seeded code sets).
# ICD-10-PCS body system (2nd character pair) → MDC an O.R. procedure is related to.
PCS_BODY_SYSTEM_MDC = {"00": "1", "01": "1", "02": "5", "0B": "4", "0D": "6", "0F": "7", "0S": "8"}
# Surgical DRGs of an O.R. procedure related to the principal diagnosis's MDC: (w MCC, w CC, w/o CC/MCC).
SURGICAL_DRGS = {"1": ("025", "026", "027")}
# O.R. procedure unrelated to the principal diagnosis.
UNRELATED_OR_DRGS = ("981", "982", "983")
# Medical DRGs of the principal diagnosis's MDC.
MEDICAL_DRGS = {"6": ("391", "392", "392"), "18": ("867", "868", "869")}
UNGROUPABLE_DRG = "999"
# Groupers run for every Medicare test case, in result order.
MEDICARE_GROUPERS = ["Medicare Claim DRG", "Medicare All DRG", "Medicare Evaluated w/o HAC DRG"]
RESULT_SOURCE = "Meditech"


def _pick(triple: tuple[str, str, str], severity: str) -> str:
    return triple[0] if severity == "MCC" else triple[1] if severity == "CC" else triple[2]


def secondary_cc_levels(db: Session, version: GrouperVersion, dx_codes: list[str]) -> dict[str, str]:
    """CC / MCC of each secondary diagnosis after the principal diagnosis's exclusions ("" = none)."""
    if not dx_codes:
        return {}
    cc = cc_by_code(db, version, dx_codes)
    principal = cc.get(dx_codes[0])
    secondaries = dx_codes[1:]
    excluded = excluded_codes(db, version, principal.pdx_group, secondaries) if principal else set()
    out: dict[str, str] = {}
    for code in secondaries:
        row = cc.get(code)
        out[code] = row.cc_level if row and row.cc_level and code not in excluded else ""
    return out


def _standard_row(entry: DictionaryEntry | None) -> list[str] | None:
    if entry is None:
        return None
    for row in entry.attributes.get("data", []):
        if row and row[0] == "STANDARD":
            return [str(v) for v in row]
    return None


def _facility_rate(db: Session, financial_class: str, facility: str, discharge: str) -> float:
    """DRG reimbursement rate of the class at the facility in effect on the discharge date (0 if none)."""
    entry = entries_by_code(db, "drg-reimbursement-rate", "", [financial_class]).get(financial_class)
    if entry is None:
        return 0.0
    best: tuple[str, float] | None = None
    for when, fac, active, amount in entry.attributes.get("facility_rates", []):
        if fac == facility and active == "Y" and when <= discharge and (best is None or when > best[0]):
            best = (when, float(amount))
    return best[1] if best else 0.0


def assign_drg(db: Session, version: GrouperVersion, dx_codes: list[str], px_codes: list[str]) -> tuple[str, str]:
    """(DRG, MDC) of the case."""
    principal = cc_by_code(db, version, dx_codes[:1]).get(dx_codes[0])
    if principal is None:
        return UNGROUPABLE_DRG, "0"
    levels = secondary_cc_levels(db, version, dx_codes).values()
    severity = "MCC" if "MCC" in levels else "CC" if "CC" in levels else ""
    procedures = entries_by_code(db, "icd-procedure", version.mnemonic, px_codes)
    or_mdcs = [
        PCS_BODY_SYSTEM_MDC.get(code[:2], "")
        for code in px_codes
        if (e := procedures.get(code)) is not None and e.attributes.get("location") == "Operating Room"
    ]
    mdc = principal.mdc
    if or_mdcs:
        if mdc in or_mdcs and mdc in SURGICAL_DRGS:
            return _pick(SURGICAL_DRGS[mdc], severity), mdc
        return _pick(UNRELATED_OR_DRGS, severity), mdc
    if mdc in MEDICAL_DRGS:
        return _pick(MEDICAL_DRGS[mdc], severity), mdc
    return UNGROUPABLE_DRG, mdc


def group_case(db: Session, patient: TestPatient, version: GrouperVersion, facility: str) -> list[TestPatientDrgResult]:
    dx = [c.code for c in patient.codes if c.kind == "dx"]
    px = [c.code for c in patient.codes if c.kind == "px"]
    drg, mdc = assign_drg(db, version, dx, px)
    row = _standard_row(entries_by_code(db, "drg-cost-weight-los", version.mnemonic, [drg]).get(drg))
    weight = float(row[2]) if row else 0.0
    rate = _facility_rate(db, patient.financial_class, facility, patient.discharge_date.strftime("%Y%m%d"))
    return [
        TestPatientDrgResult(
            seq=seq, grouper_name=name, drg_version=version.mnemonic, drg=drg, cost_weight=weight,
            est_reimb=round(weight * rate, 2), mdc=mdc.zfill(3), source=RESULT_SOURCE,
        )
        for seq, name in enumerate(MEDICARE_GROUPERS, start=1)
    ]


def drg_detail(db: Session, version: str, drg: str, mdc: str) -> dict[str, Any]:
    """The DRG table under the results: names, lengths of stay and thresholds."""
    entry = entries_by_code(db, "drg-cost-weight-los", version, [drg]).get(drg)
    mdc_entry = entries_by_code(db, "major-diagnostic-category", version, [str(int(mdc))]).get(str(int(mdc)))
    row = _standard_row(entry) or ["", "", "", "", "", "", ""]
    return {
        "drg": drg,
        "drg_name": entry.name if entry else "",
        "mdc_name": mdc_entry.name if mdc_entry else "",
        "arithmetic_los": row[3],
        "geometric_los": row[4],
        "short_stay_outlier_threshold": row[5],
        "ipps_comparable_threshold": row[6],
    }
