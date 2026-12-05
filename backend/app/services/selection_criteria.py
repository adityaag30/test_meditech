"""Data-field catalog and criteria → SQL conditions shared by Compile Selected Accounts and the
Patient List Criteria compile."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta
from decimal import Decimal, InvalidOperation
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import and_, exists, false, func, not_, or_, select, true
from sqlalchemy.orm import InstrumentedAttribute
from sqlalchemy.sql.elements import ColumnElement

from app.models import Account, Facility, Patient, RegistrationVisit, StaffUser
from app.services.keyset import prefix_upper_bound

RANGE_OPS = {"In Range", "Exclude Range"}
LIST_OPS = {"In List", "Not In List", "Contains Any", "Not Contains Any", "Contains All", "Not Contains All"}
NEGATED = {"Not Equal To", "Exclude Range", "Does Not Exist", "Not Contains Any", "Not Contains All", "Not In List"}
SAMPLING = "Sampling of Accounts"
# A mapped column or a correlated scalar subquery.
Expr = ColumnElement[Any] | InstrumentedAttribute[Any]


@dataclass(frozen=True)
class DataField:
    key: str
    label: str
    indexed: bool
    kind: str  # text | date | number
    lookup: str | None = None
    # Hidden fields back the Patient List Criteria only (not offered in the Data Field lookup).
    hidden: bool = False


CATALOG: tuple[DataField, ...] = (
    DataField("account_number", "Account Number", True, "text"),
    DataField("acct_ref_facility", "Acct Ref Facility", False, "text"),
    DataField("acct_ref_source", "Acct Ref Source", False, "text", "referral-source"),
    DataField("abs_status", "ABS Status", True, "text"),
    DataField("admit_date", "Admit Date", True, "date"),
    DataField("discharge_date", "Discharge Date", True, "date"),
    DataField("discharge_disposition", "Discharge Disposition", False, "text"),
    DataField("facility", "Facility", True, "text"),
    DataField("financial_class", "Financial Class", False, "text", "abs-financial-class"),
    DataField("location", "Location", False, "text", "location"),
    DataField("med_rec_num", "Medical Record Number", True, "text"),
    DataField("patient_class", "Patient Class", True, "text", "patient-class"),
    DataField("patient_name", "Patient Name", True, "text"),
    DataField("reg_status", "Registration Status", False, "text"),
    DataField("reg_type", "Registration Type", True, "text", "registration-type"),
    DataField("total_charges", "Total Charges", False, "number"),
    DataField("attending_provider", "Attending Provider", True, "text", hidden=True),
    DataField("reg_service", "Registration Service", False, "text", "registration-service", hidden=True),
    DataField("assigned_user", "Assigned User", False, "text", hidden=True),
    DataField("worklist_status", "Worklist Status", False, "text", hidden=True),
)
BY_KEY = {f.key: f for f in CATALOG}


def field(key: str) -> DataField:
    f = BY_KEY.get(key)
    if f is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Unknown data field {key}")
    return f


def lookup_fields(search: str) -> list[DataField]:
    """Data Field lookup: catalog fields whose name or key starts with (or contains a word starting with) `search`."""
    s = search.strip().upper()
    rows = [f for f in CATALOG if not f.hidden]
    if s:
        rows = [f for f in rows if f.label.upper().startswith(s) or any(w.startswith(s) for w in f.label.upper().split())]
    return sorted(rows, key=lambda f: f.label)


def _column(key: str) -> Expr:
    """Scalar SQL expression of a data field on the `accounts` row."""
    match key:
        case "account_number":
            return Account.account_number
        case "acct_ref_facility":
            return Account.ref_facility
        case "acct_ref_source":
            return Account.referral_source
        case "abs_status":
            return Account.abs_status
        case "admit_date":
            return Account.admit_at
        case "discharge_date":
            return Account.discharge_at
        case "discharge_disposition":
            return Account.discharge_disposition
        case "facility":
            return select(Facility.mnemonic).where(Facility.id == Account.facility_id).scalar_subquery()
        case "financial_class":
            return Account.financial_class
        case "location":
            return Account.location
        case "med_rec_num":
            return select(Patient.mrn).where(Patient.id == Account.patient_id).scalar_subquery()
        case "patient_class":
            return Account.patient_class
        case "patient_name":
            return select(Patient.name_key).where(Patient.id == Account.patient_id).scalar_subquery()
        case "reg_status":
            return Account.status
        case "reg_type":
            return Account.reg_type
        case "total_charges":
            return Account.total_amount
    raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{BY_KEY[key].label} cannot be used here")


def sort_column(key: str) -> Expr:
    if field(key).hidden:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{BY_KEY[key].label} cannot be a sort field")
    return _column(key)


def _parse(f: DataField, value: str) -> Any:
    text = value.strip()
    try:
        if f.kind == "date":
            return date.fromisoformat(text)
        if f.kind == "number":
            return Decimal(text)
    except (ValueError, InvalidOperation) as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{f.label}: {value} is not a valid value") from exc
    return text.upper() if f.key == "financial_class" else text


def _equal(f: DataField, col: Expr, value: Any) -> ColumnElement[bool]:
    if f.kind == "date":
        start = datetime.combine(value, datetime.min.time())
        return and_(col >= start, col < start + timedelta(days=1))
    eq: ColumnElement[bool] = col == value
    return eq


def _range(f: DataField, col: Expr, lo: str, hi: str, exact: bool) -> ColumnElement[bool]:
    parts: list[ColumnElement[bool]] = []
    if lo.strip():
        v = _parse(f, lo)
        parts.append(col >= (datetime.combine(v, datetime.min.time()) if f.kind == "date" else v))
    if hi.strip():
        v = _parse(f, hi)
        if f.kind == "date":
            parts.append(col < datetime.combine(v, datetime.min.time()) + timedelta(days=1))
        elif f.kind == "text" and not exact:
            parts.append(col < prefix_upper_bound(v))
        else:
            parts.append(col <= v)
    return and_(true(), *parts)


def _exists_via_visit(key: str, values: list[str]) -> ColumnElement[bool]:
    """Attending provider / registration service live on the account's registration visit."""
    if key == "attending_provider":
        cond = RegistrationVisit.attending_provider_id.in_(select(StaffUser.id).where(StaffUser.mnemonic.in_(values)))
    else:
        cond = RegistrationVisit.service.in_(values)
    return exists().where(RegistrationVisit.account_id == Account.id, cond)


def condition(key: str, operator: str, from_value: str, thru_value: str, thru_exact: bool, values: list[str]) -> ColumnElement[bool]:
    """SQL condition of one criteria row; an empty operator matches every account."""
    f = field(key)
    if not operator:
        return true()
    vals = [v for v in (values or []) if v.strip()]
    if f.key in ("attending_provider", "reg_service"):
        via = _exists_via_visit(f.key, vals)
        return not_(via) if operator in NEGATED else via
    if f.key == "assigned_user":
        # No account carries a worklist assignment: nothing is assigned to anyone.
        return true() if operator in NEGATED else false()
    if f.key == "worklist_status":
        unassigned = "Unassigned" in vals
        return (true() if unassigned else false()) if operator not in NEGATED else (false() if unassigned else true())

    col = _column(f.key)
    missing = or_(col.is_(None), col == "") if f.kind == "text" else col.is_(None)
    hit: ColumnElement[bool]
    if operator in ("Exists", "Does Not Exist"):
        hit = not_(missing)
    elif operator in ("Equal To", "Not Equal To"):
        hit = _equal(f, col, _parse(f, from_value or (vals[0] if vals else "")))
    elif operator in RANGE_OPS:
        hit = _range(f, col, from_value, thru_value, thru_exact)
    elif operator in ("In List", "Not In List"):
        parsed = [_parse(f, v) for v in vals]
        hit = or_(false(), *[_equal(f, col, v) for v in parsed]) if f.kind == "date" else col.in_(parsed)
    elif operator in ("Contains Any", "Not Contains Any"):
        hit = or_(false(), *[func.instr(func.upper(col), v.upper()) > 0 for v in vals])
    elif operator in ("Contains All", "Not Contains All"):
        hit = and_(true(), *[func.instr(func.upper(col), v.upper()) > 0 for v in vals])
    else:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Unknown operator {operator}")
    return or_(missing, not_(hit)) if operator in NEGATED else and_(not_(missing), hit)
