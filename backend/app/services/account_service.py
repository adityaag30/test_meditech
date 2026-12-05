"""Accounts: Account Lookup (keyset-paged, index-backed), account detail, access stamps, and the
Abstracting Coder Desktop worklist tree."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import Select, and_, or_, select, tuple_
from sqlalchemy.orm import Session, joinedload

from app.models.dictionary import Dictionary, DictionaryEntry
from app.models.patient import Account, Patient
from app.schemas.patient import (
    AccountAccessed,
    AccountDetail,
    AccountLookupKey,
    AccountLookupRow,
    WorklistGroupOut,
    WorklistOut,
    WorklistTree,
)
from app.services.dictionary_service import utcnow
from app.services.keyset import decode_cursor, encode_cursor, normalize, prefix_upper_bound

# Standard groups lead the home tree in the product's order; site-defined groups follow by mnemonic.
STANDARD_GROUP_ORDER = [".GENERAL", ".DAILY", ".MYSAVED"]


def _age(born: date, on: date) -> int:
    return on.year - born.year - ((on.month, on.day) < (born.month, born.day))


def _los(acct: Account) -> int | None:
    if acct.discharge_at is None:
        return None
    return max(1, (acct.discharge_at.date() - acct.admit_at.date()).days)


def _dictionary_names(db: Session, slug: str) -> dict[str, str]:
    rows = db.execute(
        select(DictionaryEntry.mnemonic, DictionaryEntry.name)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug)
    )
    return {m: n for m, n in rows}


def _parse_date(text: str) -> date | None:
    for fmt in ("%m/%d/%Y", "%m/%d/%y", "%m%d%Y", "%m%d%y"):
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            continue
    return None


def _apply_key(
    stmt: Select[Any], key: AccountLookupKey, search: str, cursor: list[Any] | None
) -> Select[Any]:
    """Filter + order the joined account/patient select for one lookup key (keyset after `cursor`)."""
    needle = normalize(search)
    if key == "name":
        cols: list[Any] = [Patient.name_key, Account.account_number]
        if needle:
            stmt = stmt.where(Patient.name_key >= needle, Patient.name_key < prefix_upper_bound(needle))
    elif key == "account_num":
        cols = [Account.account_number]
        if needle:
            stmt = stmt.where(
                Account.account_number >= needle, Account.account_number < prefix_upper_bound(needle)
            )
    elif key in ("med_rec_num", "emr_num"):
        col = Patient.mrn if key == "med_rec_num" else Patient.emr_num
        cols = [col, Account.account_number]
        if needle:
            stmt = stmt.where(col >= needle, col < prefix_upper_bound(needle))
    elif key == "birthdate":
        cols = [Patient.birthdate, Patient.name_key, Account.account_number]
        if search:
            born = _parse_date(search.strip())
            if born is None:
                raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Birthdate must be MM/DD/YYYY")
            stmt = stmt.where(Patient.birthdate == born)
    else:  # accessed: most recently opened first
        stmt = stmt.where(Account.last_accessed_at.is_not(None))
        if cursor is not None:
            at = datetime.fromisoformat(cursor[0])
            stmt = stmt.where(
                or_(
                    Account.last_accessed_at < at,
                    and_(Account.last_accessed_at == at, Account.account_number > cursor[1]),
                )
            )
        return stmt.order_by(Account.last_accessed_at.desc(), Account.account_number)
    if cursor is not None:
        if key == "birthdate":
            cursor = [date.fromisoformat(cursor[0]), *cursor[1:]]
        stmt = stmt.where(tuple_(*cols) > tuple_(*cursor))
    return stmt.order_by(*cols)


def lookup_accounts(
    db: Session, key: AccountLookupKey, search: str, cursor: str | None, limit: int
) -> tuple[list[AccountLookupRow], str | None]:
    sizes = {"name": 2, "account_num": 1, "med_rec_num": 2, "emr_num": 2, "birthdate": 3, "accessed": 2}
    after = decode_cursor(cursor, sizes[key])
    stmt = select(Account, Patient).join(Patient, Patient.id == Account.patient_id)
    stmt = _apply_key(stmt, key, search, after)
    rows = db.execute(stmt.limit(limit + 1)).all()
    classes = _dictionary_names(db, "patient-class")
    today = datetime.now().date()
    items = [
        AccountLookupRow(
            account_number=a.account_number,
            name=f"{p.last_name},{p.first_name}",
            birthdate=p.birthdate,
            reg_date=a.admit_at,
            mrn=p.mrn,
            abs_status=a.abs_status,
            reg_type=a.reg_type,
            age=_age(p.birthdate, today),
            birth_sex=p.birth_sex,
            other_names="",
            patient_class=classes.get(a.patient_class, a.patient_class),
            financial_class=a.financial_class,
            registered_date=a.admit_at,
            discharge_disposition=a.discharge_disposition,
            length_of_stay=_los(a),
            current_location=a.location_name,
            room_bed=a.room_bed,
            initial_location=a.initial_location,
            other_loc="",
            client=a.client,
            total_amount=float(a.total_amount) if a.total_amount is not None else None,
        )
        for a, p in rows[:limit]
    ]
    next_cursor = None
    if len(rows) > limit:
        a, p = rows[limit - 1]
        values = {
            "name": [p.name_key, a.account_number],
            "account_num": [a.account_number],
            "med_rec_num": [p.mrn, a.account_number],
            "emr_num": [p.emr_num, a.account_number],
            "birthdate": [p.birthdate.isoformat(), p.name_key, a.account_number],
            "accessed": [a.last_accessed_at.isoformat() if a.last_accessed_at else "", a.account_number],
        }[key]
        next_cursor = encode_cursor(values)
    return items, next_cursor


def _get(db: Session, account_number: str) -> Account:
    acct = db.scalars(
        select(Account)
        .options(joinedload(Account.patient), joinedload(Account.facility))
        .where(Account.account_number == account_number.upper())
    ).first()
    if acct is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Account not found")
    return acct


def account_detail(db: Session, account_number: str) -> AccountDetail:
    a = _get(db, account_number)
    p = a.patient
    classes = _dictionary_names(db, "patient-class")
    return AccountDetail(
        account_number=a.account_number,
        facility=a.facility.mnemonic,
        facility_name=a.facility.name,
        reg_type=a.reg_type,
        status=a.status,
        location=a.location,
        location_name=a.location_name,
        patient_class=a.patient_class,
        patient_class_name=classes.get(a.patient_class, a.patient_class),
        admit_at=a.admit_at,
        discharge_at=a.discharge_at,
        length_of_stay=_los(a),
        age_at_reg=_age(p.birthdate, a.admit_at.date()),
        abs_status=a.abs_status,
        financial_class=a.financial_class,
        primary_insurance=a.primary_insurance,
        client=a.client,
        discharge_disposition=a.discharge_disposition,
        mrn=p.mrn,
        emr_num=p.emr_num,
        last_name=p.last_name,
        first_name=p.first_name,
        middle_name=p.middle_name,
        prefix=p.prefix,
        suffix=p.suffix,
        pronouns=p.pronouns,
        birthdate=p.birthdate,
        age=_age(p.birthdate, datetime.now().date()),
        birth_sex=p.birth_sex,
        legal_sex=p.legal_sex,
        mothers_name=p.mothers_name,
        vip=p.vip,
        vip_comment=p.vip_comment,
        address=p.address,
        city=p.city,
        state=p.state,
        zip=p.zip,
        county=p.county,
        country=p.country,
        email=p.email,
        phone=p.phone,
        phone_type=p.phone_type,
        last_accessed_at=a.last_accessed_at,
    )


def record_access(db: Session, account_number: str) -> AccountAccessed:
    a = _get(db, account_number)
    now = utcnow()
    a.last_accessed_at = now
    a.updated_at = now
    db.commit()
    return AccountAccessed(account_number=a.account_number, last_accessed_at=now)


def worklist_tree(db: Session) -> WorklistTree:
    """Worklist groups (bounded `worklist-group` dictionary) with their worklists resolved to names."""
    groups = db.scalars(
        select(DictionaryEntry)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == "worklist-group", DictionaryEntry.active.is_(True))
    ).all()
    names = _dictionary_names(db, "worklist")

    def order(e: DictionaryEntry) -> tuple[int, str]:
        rank = STANDARD_GROUP_ORDER.index(e.mnemonic) if e.mnemonic in STANDARD_GROUP_ORDER else len(STANDARD_GROUP_ORDER)
        return rank, e.mnemonic

    return WorklistTree(
        groups=[
            WorklistGroupOut(
                mnemonic=g.mnemonic,
                name=g.name,
                worklists=[
                    WorklistOut(mnemonic=m, name=names[m])
                    for m in (g.attributes or {}).get("worklists", [])
                    if isinstance(m, str) and m in names
                ],
            )
            for g in sorted(groups, key=order)
        ]
    )
