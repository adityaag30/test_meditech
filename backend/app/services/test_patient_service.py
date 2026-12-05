"""Enter/Edit Test Patient Data: test cases and their DRG grouping."""

from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Facility, TestPatient, TestPatientCode
from app.services.dictionary_service import utcnow
from app.services.grouper_codes import entries_by_code
from app.services.keyset import normalize
from app.services.reference_service import (
    GrouperVersion,
    current_user,
    grouper_version_by_id,
    grouper_version_by_mnemonic,
    grouper_version_on,
)
from app.services.test_patient_grouper import drg_detail, group_case, secondary_cc_levels

# Registration types a test case can be grouped as (the Registration Type Lookup).
REGISTRATION_TYPES: list[tuple[str, str]] = [("IN", "Inpatient"), ("NB", "Newborn")]
BIRTH_SEXES: dict[str, str] = {"F": "Female", "M": "Male", "U": "Unknown"}


def _load(db: Session, patient_id: int) -> TestPatient:
    stmt = (
        select(TestPatient)
        .where(TestPatient.id == patient_id)
        .options(selectinload(TestPatient.codes), selectinload(TestPatient.results))
    )
    patient = db.scalars(stmt).first()
    if patient is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Test patient {patient_id} not found")
    return patient


def current(db: Session) -> TestPatient | None:
    """The signed-on user's most recently saved test case."""
    user = current_user(db)
    patient_id = db.scalar(
        select(TestPatient.id)
        .where(TestPatient.user_id == user.id)
        .order_by(TestPatient.updated_at.desc(), TestPatient.id.desc())
        .limit(1)
    )
    return _load(db, patient_id) if patient_id is not None else None


def calculated_version(db: Session, discharge: date) -> GrouperVersion | None:
    """Grouper version in effect on the discharge date."""
    return grouper_version_on(db, discharge)


def drg_version(db: Session, patient: TestPatient) -> GrouperVersion | None:
    if patient.override_version_id is not None:
        return grouper_version_by_id(db, patient.override_version_id)
    return calculated_version(db, patient.discharge_date)


def _apply(db: Session, patient: TestPatient, body: dict[str, Any]) -> None:
    fac = db.scalars(select(Facility).where(Facility.mnemonic == body["facility"].upper())).first()
    if fac is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Facility {body['facility']} not found")
    if body["reg_type"] not in dict(REGISTRATION_TYPES):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Invalid Registration Type {body['reg_type']}")
    if not entries_by_code(db, "abs-financial-class", "", [body["financial_class"]]):
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"ABS Financial Class {body['financial_class']} not found")
    if not entries_by_code(db, "patient-class", "", [body["patient_class"]]):
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Patient Class {body['patient_class']} not found")
    if body["discharge_date"] < body["admit_date"]:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Cannot be less than Admit Date.")
    override = grouper_version_by_mnemonic(db, body["override_version"]) if body.get("override_version") else None
    patient.facility_id = fac.id
    patient.reg_type = body["reg_type"]
    patient.financial_class = normalize(body["financial_class"])
    patient.patient_class = normalize(body["patient_class"])
    patient.admit_date = body["admit_date"]
    patient.discharge_date = body["discharge_date"]
    patient.disch_disposition = body["disch_disposition"].strip().upper()
    patient.override_version_id = override.id if override else None
    patient.birth_sex = body["birth_sex"]
    patient.age = body["age"]


def create(db: Session, body: dict[str, Any]) -> TestPatient:
    now = utcnow()
    patient = TestPatient(user_id=current_user(db).id, created_at=now, updated_at=now)
    _apply(db, patient, body)
    db.add(patient)
    db.commit()
    return _load(db, patient.id)


def update(db: Session, patient_id: int, body: dict[str, Any]) -> TestPatient:
    patient = _load(db, patient_id)
    _apply(db, patient, body)
    # Demographics changed: earlier results no longer describe the case.
    patient.results.clear()
    patient.calculated_at = None
    patient.updated_at = utcnow()
    db.commit()
    return _load(db, patient_id)


def calculate(db: Session, patient_id: int, diagnoses: list[dict[str, str]], procedures: list[str]) -> TestPatient:
    """Store the Test Case codes and the DRG each grouper assigns."""
    patient = _load(db, patient_id)
    version = drg_version(db, patient)
    if version is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "No grouper version is in effect on the Discharge Date")
    if not diagnoses:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Enter the principal diagnosis")
    for slug, codes in (("icd-diagnosis", [d["code"] for d in diagnoses]), ("icd-procedure", procedures)):
        found = entries_by_code(db, slug, version.mnemonic, codes)
        for code in codes:
            entry = found.get(normalize(code))
            if entry is None or entry.attributes.get("descriptor_only"):
                raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{code} is not a valid code in version {version.mnemonic}")
    patient.codes.clear()
    db.flush()
    for seq, dx in enumerate(diagnoses, start=1):
        patient.codes.append(TestPatientCode(kind="dx", seq=seq, code=normalize(dx["code"]), poa=dx.get("poa", "").upper()))
    for seq, code in enumerate(procedures, start=1):
        patient.codes.append(TestPatientCode(kind="px", seq=seq, code=normalize(code), poa=""))
    patient.results.clear()
    db.flush()
    facility = db.get(Facility, patient.facility_id)
    for row in group_case(db, patient, version, facility.mnemonic if facility else ""):
        patient.results.append(row)
    patient.calculated_at = utcnow()
    patient.updated_at = patient.calculated_at
    db.commit()
    return _load(db, patient_id)


def view(db: Session, patient: TestPatient) -> dict[str, Any]:
    """The test case as both screens show it: Patient tab values with names, Test Case codes with
    names and CC levels, grouper results and the DRG table."""
    facility = db.get(Facility, patient.facility_id)
    calc = calculated_version(db, patient.discharge_date)
    override = grouper_version_by_id(db, patient.override_version_id) if patient.override_version_id else None
    version = override or calc
    fin = entries_by_code(db, "abs-financial-class", "", [patient.financial_class]).get(patient.financial_class)
    pclass = entries_by_code(db, "patient-class", "", [patient.patient_class]).get(patient.patient_class)
    dx = [c for c in patient.codes if c.kind == "dx"]
    px = [c for c in patient.codes if c.kind == "px"]
    vm = version.mnemonic if version else ""
    dx_names = entries_by_code(db, "icd-diagnosis", vm, [c.code for c in dx]) if version else {}
    px_names = entries_by_code(db, "icd-procedure", vm, [c.code for c in px]) if version else {}
    levels = secondary_cc_levels(db, version, [c.code for c in dx]) if version else {}
    calculated = patient.calculated_at is not None
    first = patient.results[0] if patient.results else None
    return {
        "id": patient.id,
        "facility": {"mnemonic": facility.mnemonic if facility else "", "name": facility.name if facility else ""},
        "reg_type": {"code": patient.reg_type, "name": dict(REGISTRATION_TYPES).get(patient.reg_type, "")},
        "financial_class": {"mnemonic": patient.financial_class, "name": fin.name if fin else ""},
        "patient_class": {"mnemonic": patient.patient_class, "name": pclass.name if pclass else ""},
        "admit_date": patient.admit_date,
        "discharge_date": patient.discharge_date,
        "disch_disposition": patient.disch_disposition,
        "calculated_version": {"mnemonic": calc.mnemonic, "code_set": calc.code_set} if calc else None,
        "override_version": {"mnemonic": override.mnemonic, "code_set": override.code_set} if override else None,
        "birth_sex": patient.birth_sex,
        "age": patient.age,
        "drg_version": vm or None,
        "diagnoses": [
            {
                "seq": c.seq,
                "code": (e.mnemonic if (e := dx_names.get(c.code)) else c.code),
                "name": e.name if e else "",
                "complic_comorb": levels.get(c.code, "") if c.seq > 1 else "",
                "hac": "No" if calculated else "",
                "poa": c.poa,
            }
            for c in dx
        ],
        "procedures": [
            {"seq": c.seq, "code": (e.mnemonic if (e := px_names.get(c.code)) else c.code), "name": e.name if e else ""}
            for c in px
        ],
        "results": [
            {
                "seq": r.seq, "grouper_name": r.grouper_name, "drg": r.drg, "cost_weight": r.cost_weight,
                "est_reimb": r.est_reimb, "mdc": r.mdc, "source": r.source,
            }
            for r in patient.results
        ],
        "drg_detail": drg_detail(db, first.drg_version, first.drg, first.mdc) if first else None,
        "calculated_at": patient.calculated_at,
        "updated_at": patient.updated_at,
    }
