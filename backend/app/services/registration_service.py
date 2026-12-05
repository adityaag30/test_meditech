"""Registration Management: Account Lookup over every indexed search mode, the account's visit data,
and the home worklist tree."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any, cast

from fastapi import HTTPException, status
from sqlalchemy import Select, select, tuple_
from sqlalchemy.orm import Session, selectinload

from app.models.patient import Account, Patient
from app.models.reference import StaffUser
from app.models.registration import (
    AccountInsurance,
    RegistrationTypeHistory,
    RegistrationVisit,
    RegistrationWorklist,
)
from app.schemas.patient import AccountLookupKey, WorklistGroupOut, WorklistOut, WorklistTree
from app.schemas.registration import (
    GuarantorOut,
    InsuranceOut,
    RegistrationFpoc,
    RegistrationLookupKey,
    RegistrationLookupRow,
    RegistrationVisitOut,
    RegTypeHistoryOut,
)
from app.services.account_service import _age, _apply_key, _dictionary_names
from app.services.keyset import decode_cursor, encode_cursor, normalize, prefix_upper_bound

_CURSOR_SIZES: dict[RegistrationLookupKey, int] = {
    "account_num": 1, "med_rec_num": 2, "emr_num": 2, "name": 2, "birthdate": 3, "accessed": 2,
    "phone": 2, "email": 2, "policy_num": 2,
}


def _phone_prefix(search: str) -> str:
    """Digits typed in any format as a prefix of the stored `(305)555-0142` form."""
    digits = re.sub(r"\D", "", search)
    out = ""
    for i, d in enumerate(digits[:10]):
        if i == 0:
            out += "("
        if i == 3:
            out += ")"
        if i == 6:
            out += "-"
        out += d
    return out


def _apply_registration_key(
    stmt: Select[Any], key: RegistrationLookupKey, search: str, cursor: list[Any] | None
) -> Select[Any]:
    """Phone / Email / Policy Num keys (index-backed prefix scans); the rest reuse the shared lookup."""
    if key == "phone":
        needle, col = _phone_prefix(search), Patient.phone
    elif key == "email":
        needle, col = search.strip().lower(), Patient.email
    elif key == "policy_num":
        needle = normalize(search)
        stmt = stmt.join(AccountInsurance, AccountInsurance.account_id == Account.id)
        col = AccountInsurance.policy_number
    else:
        return _apply_key(stmt, cast(AccountLookupKey, key), search, cursor)
    if needle:
        stmt = stmt.where(col >= needle, col < prefix_upper_bound(needle))
    else:
        stmt = stmt.where(col != "")
    if cursor is not None:
        stmt = stmt.where(tuple_(col, Account.account_number) > tuple_(*cursor))
    return stmt.order_by(col, Account.account_number)


def lookup_accounts(
    db: Session, key: RegistrationLookupKey, search: str, cursor: str | None, limit: int
) -> tuple[list[RegistrationLookupRow], str | None]:
    after = decode_cursor(cursor, _CURSOR_SIZES[key])
    stmt = select(Account, Patient).join(Patient, Patient.id == Account.patient_id)
    if key == "policy_num":
        stmt = stmt.add_columns(AccountInsurance.policy_number)
    stmt = _apply_registration_key(stmt, key, search, after)
    rows = db.execute(stmt.limit(limit + 1)).all()
    page = rows[:limit]
    visits = {
        v.account_id: v
        for v in db.scalars(
            select(RegistrationVisit).where(RegistrationVisit.account_id.in_([r[0].id for r in page]))
        )
    }
    reg_types = _dictionary_names(db, "registration-type")
    today = datetime.now().date()
    items = []
    for row in page:
        a, p = row[0], row[1]
        v = visits.get(a.id)
        items.append(
            RegistrationLookupRow(
                account_number=a.account_number,
                name=f"{p.last_name},{p.first_name}".upper(),
                birthdate=p.birthdate,
                reg_type=f"{a.status} {a.reg_type}",
                reg_date=a.admit_at,
                location=a.location,
                mrn=p.mrn,
                other_names=v.other_names if v else "",
                reg_type_name=reg_types.get(a.reg_type, a.reg_type),
                age=_age(p.birthdate, today),
                birth_sex=p.birth_sex,
                address=p.address,
                city_state_zip=f"{p.city.upper()}, {p.state}  {p.zip}" if p.city else "",
                phone=p.phone,
                conf_comm_addr=v.conf_comm_addr if v else "",
                restrictions=v.restrictions if v else "",
                current_location=a.location_name,
                room_bed=a.room_bed,
                initial_location=a.initial_location,
                temp_loc=v.temp_loc if v else "",
                other_loc="",
                vip=p.vip,
                confidential=v.confidential if v else "",
                client=a.client,
                acct_status=v.acct_status if v else "",
            )
        )
    next_cursor = None
    if len(rows) > limit:
        last = rows[limit - 1]
        a, p = last[0], last[1]
        values: list[Any] = {
            "name": [p.name_key, a.account_number],
            "account_num": [a.account_number],
            "med_rec_num": [p.mrn, a.account_number],
            "emr_num": [p.emr_num, a.account_number],
            "birthdate": [p.birthdate.isoformat(), p.name_key, a.account_number],
            "accessed": [a.last_accessed_at.isoformat() if a.last_accessed_at else "", a.account_number],
            "phone": [p.phone, a.account_number],
            "email": [p.email, a.account_number],
            "policy_num": [last[2] if key == "policy_num" else "", a.account_number],
        }[key]
        next_cursor = encode_cursor(values)
    return items, next_cursor


def _name(user: StaffUser | None) -> str:
    return user.name if user else ""


def visit_data(db: Session, account_number: str) -> RegistrationVisitOut:
    v = db.scalars(
        select(RegistrationVisit)
        .join(Account, Account.id == RegistrationVisit.account_id)
        .options(
            selectinload(RegistrationVisit.admit_provider),
            selectinload(RegistrationVisit.attending_provider),
            selectinload(RegistrationVisit.emergency_provider),
        )
        .where(Account.account_number == account_number.upper())
    ).first()
    if v is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Account not found")
    insurances = db.scalars(
        select(AccountInsurance).where(AccountInsurance.account_id == v.account_id).order_by(AccountInsurance.seq)
    ).all()
    history = db.scalars(
        select(RegistrationTypeHistory)
        .options(selectinload(RegistrationTypeHistory.attending_provider))
        .where(RegistrationTypeHistory.account_id == v.account_id)
        .order_by(RegistrationTypeHistory.reg_at)
    ).all()
    csz = f"{v.guarantor_city}, {v.guarantor_state}  {v.guarantor_zip}" if v.guarantor_city else ""
    return RegistrationVisitOut(
        account_number=account_number.upper(),
        admit_provider=_name(v.admit_provider),
        attending_provider=_name(v.attending_provider),
        emergency_provider=_name(v.emergency_provider),
        service=v.service,
        admission_priority=v.admission_priority,
        admission_source=v.admission_source,
        critical_access_account=v.critical_access_account,
        reason_for_visit=v.reason_for_visit,
        visit_comment=v.visit_comment,
        special_indicators=v.special_indicators,
        guarantor=GuarantorOut(
            number=v.guarantor_number,
            name=v.guarantor_name,
            address=v.guarantor_address,
            city_state_zip=csz,
            home_phone=v.guarantor_phone,
            email=v.guarantor_email,
            relationship=v.guarantor_relationship,
        ),
        insurances=[
            InsuranceOut(seq=i.seq, insurance=i.insurance, subscriber=i.subscriber, policy_number=i.policy_number)
            for i in insurances
        ],
        reg_type_history=[
            RegTypeHistoryOut(
                reg_type=h.reg_type,
                reg_at=h.reg_at,
                dis_at=h.dis_at,
                location=h.location,
                attending_provider=_name(h.attending_provider),
            )
            for h in history
        ],
        fpoc=RegistrationFpoc.model_validate(v.fpoc or {}),
    )


def worklist_tree(db: Session) -> WorklistTree:
    """Home view worklists grouped in tree order (bounded catalog)."""
    rows = db.scalars(
        select(RegistrationWorklist).order_by(RegistrationWorklist.group_seq, RegistrationWorklist.seq)
    ).all()
    groups: dict[str, WorklistGroupOut] = {}
    for w in rows:
        group = groups.setdefault(
            w.group_mnemonic, WorklistGroupOut(mnemonic=w.group_mnemonic, name=w.group_name, worklists=[])
        )
        group.worklists.append(WorklistOut(mnemonic=w.mnemonic, name=w.name))
    return WorklistTree(groups=list(groups.values()))
