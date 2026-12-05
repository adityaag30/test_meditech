"""Record Locator Desktop: Patient Lookup, record status, sign-out / return / request writes, worklists."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import ColumnElement, Select, and_, case, func, literal, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import Account, Dictionary, DictionaryEntry, Patient, StaffUser
from app.models.record_locator import RecordPortion, RecordRequest, RecordSignout
from app.schemas.record_locator import (
    NewRecordRequest,
    PatientLookupMode,
    PatientMatch,
    PatientMatchPage,
    PermanentLocationOut,
    PortionOut,
    PortionPage,
    RecordLocatorContext,
    RecordStatus,
    RequestOut,
    SignoutOut,
    SignOutRequest,
    SignOutResult,
    WorklistPage,
    WorklistRow,
    WorklistSource,
)
from app.services.dictionary_service import utcnow
from app.services.keyset import decode_cursor, encode_cursor, normalize, prefix_upper_bound
from app.services.reference_service import current_user, today

# The HIM department's worklist look-back: From Date defaults to this many days before today.
WORKLIST_LOOKBACK_DAYS = 344
HIM_DEPT = "SEFHIM"
SITE = "EFS TEST"
# A patient's record status lists are bounded by the patient (a few dozen portions at most).
STATUS_CAP = 200
ACCESSED_CAP = 50


def context() -> RecordLocatorContext:
    now = today()
    return RecordLocatorContext(
        today=now, worklist_from_date=now - timedelta(days=WORKLIST_LOOKBACK_DAYS), him_dept=HIM_DEPT, site=SITE
    )


def required(missing: list[str]) -> None:
    """The product's "N fields need to be filled in." error, listing each field."""
    if missing:
        message = "A field needs to be filled in." if len(missing) == 1 else f"{len(missing)} fields need to be filled in."
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, {"message": message, "fields": missing})


def age_on(birthdate: date, on: date) -> int:
    return on.year - birthdate.year - ((on.month, on.day) < (birthdate.month, birthdate.day))


def patient_name(p: Patient) -> str:
    return f"{p.last_name},{p.first_name}"


def portion_label(portion: RecordPortion) -> str:
    acct = portion.account.account_number if portion.account else ""
    return f"{acct} {portion.portion_type}".strip()


def _patient_by_mrn(db: Session, mrn: str) -> Patient:
    patient = db.scalars(select(Patient).where(Patient.mrn == mrn.strip().upper())).first()
    if patient is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Patient not found")
    return patient


# --- Patient Lookup ---------------------------------------------------------------------------


def _match(p: Patient, weight: int, on: date) -> PatientMatch:
    city = f"{p.city.upper()},{p.state} {p.zip}".strip(", ") if p.city else ""
    return PatientMatch(
        mrn=p.mrn, emr_num=p.emr_num, soc_sec_num="", name=patient_name(p), birthdate=p.birthdate,
        age=age_on(p.birthdate, on), birth_sex="Female" if p.birth_sex == "F" else "Male",
        address=p.address.upper(), city_line=city, phone=p.phone, other_names="", primary_care_prov="",
        weight=weight,
    )


def _empty_page() -> PatientMatchPage:
    return PatientMatchPage(items=[], next_cursor=None, total=0, best=0, probable=0, possible=0)


def lookup_patients(
    db: Session,
    mode: PatientLookupMode,
    criteria: dict[str, Any],
    search: str,
    cursor: str | None,
    limit: int,
) -> PatientMatchPage:
    on = today()
    if mode == "best_match":
        return _best_match(db, criteria, cursor, limit, on)
    if mode == "accessed":
        return _accessed(db, on)
    text = normalize(search)
    if not text:
        return _empty_page()
    upper = prefix_upper_bound(text)
    if mode == "account_num":
        key_col: Any = Account.account_number
        stmt: Select[Any] = select(Patient, Account.account_number, Patient.id).join(Account, Account.patient_id == Patient.id)
    else:
        key_col = Patient.mrn if mode == "med_rec_num" else Patient.emr_num
        stmt = select(Patient, key_col, Patient.id)
    stmt = stmt.where(key_col >= text, key_col < upper)
    after = decode_cursor(cursor, 2)
    if after:
        stmt = stmt.where(or_(key_col > after[0], and_(key_col == after[0], Patient.id > after[1])))
    rows = db.execute(stmt.order_by(key_col, Patient.id).limit(limit + 1)).all()
    more = len(rows) > limit
    rows = rows[:limit]
    next_cursor = encode_cursor([rows[-1][1], rows[-1][2]]) if more and rows else None
    items = [_match(r[0], 0, on) for r in rows]
    return PatientMatchPage(items=items, next_cursor=next_cursor, total=len(items), best=0, probable=0, possible=0)


def _accessed(db: Session, on: date) -> PatientMatchPage:
    """Recently Accessed: patients of the most recently opened accounts (top-N, newest first)."""
    stmt = (
        select(Account.patient_id)
        .where(Account.last_accessed_at.is_not(None))
        .order_by(Account.last_accessed_at.desc())
        .limit(ACCESSED_CAP * 3)
    )
    ids: list[int] = []
    for pid in db.scalars(stmt):
        if pid not in ids:
            ids.append(pid)
        if len(ids) == ACCESSED_CAP:
            break
    patients = {p.id: p for p in db.scalars(select(Patient).where(Patient.id.in_(ids)))}
    items = [_match(patients[i], 0, on) for i in ids if i in patients]
    return PatientMatchPage(items=items, next_cursor=None, total=len(items), best=0, probable=0, possible=0)


def _best_match(db: Session, c: dict[str, Any], cursor: str | None, limit: int, on: date) -> PatientMatchPage:
    last = normalize(str(c.get("last_name") or ""))
    first = normalize(str(c.get("first_name") or ""))
    middle = normalize(str(c.get("middle_name") or ""))
    birthdate: date | None = c.get("birthdate")
    sex = str(c.get("birth_sex") or "").upper()[:1]
    phone = "".join(ch for ch in str(c.get("phone") or "") if ch.isdigit())
    email = str(c.get("email") or "").strip().lower()
    # The search is driven by an indexed key: the LAST,FIRST name prefix, else the birthdate.
    if last:
        prefix = f"{last},{first}" if first else last
        driver: ColumnElement[bool] = and_(Patient.name_key >= prefix, Patient.name_key < prefix_upper_bound(prefix))
    elif birthdate:
        driver = Patient.birthdate == birthdate
    else:
        return _empty_page()
    weight_expr: Any = literal((10 if last else 0) + (8 if last and first else 0))
    if birthdate:
        weight_expr = weight_expr + case((Patient.birthdate == birthdate, 10), else_=0)
    if sex in ("M", "F"):
        weight_expr = weight_expr + case((Patient.birth_sex == sex, 2), else_=0)
    if middle:
        weight_expr = weight_expr + case((func.upper(Patient.middle_name).startswith(middle), 1), else_=0)
    if phone:
        weight_expr = weight_expr + case((func.replace(Patient.phone, "-", "") == phone, 5), else_=0)
    if email:
        weight_expr = weight_expr + case((func.lower(Patient.email) == email, 5), else_=0)
    totals = db.execute(
        select(
            func.count(),
            func.sum(case((weight_expr >= 25, 1), else_=0)),
            func.sum(case((and_(weight_expr >= 16, weight_expr < 25), 1), else_=0)),
            func.sum(case((and_(weight_expr >= 13, weight_expr < 16), 1), else_=0)),
        ).where(driver)
    ).one()
    stmt = select(Patient, weight_expr.label("w")).where(driver)
    after = decode_cursor(cursor, 3)
    if after:
        stmt = stmt.where(
            or_(
                weight_expr < after[0],
                and_(weight_expr == after[0], or_(Patient.name_key > after[1], and_(Patient.name_key == after[1], Patient.id > after[2]))),
            )
        )
    rows = db.execute(stmt.order_by(weight_expr.desc(), Patient.name_key, Patient.id).limit(limit + 1)).all()
    more = len(rows) > limit
    rows = rows[:limit]
    next_cursor = encode_cursor([int(rows[-1][1]), rows[-1][0].name_key, rows[-1][0].id]) if more and rows else None
    return PatientMatchPage(
        items=[_match(p, int(w), on) for p, w in rows], next_cursor=next_cursor,
        total=int(totals[0] or 0), best=int(totals[1] or 0), probable=int(totals[2] or 0), possible=int(totals[3] or 0),
    )


# --- Record status / portions -----------------------------------------------------------------


def _signed_to(s: RecordSignout) -> str:
    if s.location is not None:
        return s.location.name
    return s.user.name if s.user is not None else ""


def signout_out(s: RecordSignout) -> SignoutOut:
    return SignoutOut(
        id=s.id, portion_id=s.portion_id, portion=portion_label(s.portion), signed_out_to=_signed_to(s),
        date_out=s.date_out, comment=s.comment, returned_at=s.returned_at,
    )


def request_out(r: RecordRequest) -> RequestOut:
    return RequestOut(
        id=r.id, portion_id=r.portion_id, portion=portion_label(r.portion), requester=r.requester.name,
        location=r.location.name if r.location else "", reason=r.reason.name, priority=r.priority,
        date_needed=r.date_needed, comment=r.comment, status=r.status,
    )


_SIGNOUT_LOAD = (
    joinedload(RecordSignout.portion).joinedload(RecordPortion.account),
    joinedload(RecordSignout.location),
    joinedload(RecordSignout.user),
)
_REQUEST_LOAD = (
    joinedload(RecordRequest.portion).joinedload(RecordPortion.account),
    joinedload(RecordRequest.requester),
    joinedload(RecordRequest.location),
    joinedload(RecordRequest.reason),
)


def record_status(db: Session, mrn: str) -> RecordStatus:
    p = _patient_by_mrn(db, mrn)
    open_out = db.scalars(
        select(RecordSignout).options(*_SIGNOUT_LOAD)
        .where(RecordSignout.patient_id == p.id, RecordSignout.returned_at.is_(None))
        .order_by(RecordSignout.date_out.desc(), RecordSignout.id.desc()).limit(STATUS_CAP)
    ).unique().all()
    pending = db.scalars(
        select(RecordRequest).options(*_REQUEST_LOAD)
        .where(RecordRequest.patient_id == p.id, RecordRequest.status == "Pending")
        .order_by(RecordRequest.date_needed, RecordRequest.id).limit(STATUS_CAP)
    ).unique().all()
    portions = db.scalars(
        select(RecordPortion).options(joinedload(RecordPortion.account), joinedload(RecordPortion.perm_location))
        .where(RecordPortion.patient_id == p.id).order_by(RecordPortion.id).limit(STATUS_CAP)
    ).unique().all()
    perm = [
        PermanentLocationOut(
            portion=portion_label(r), from_date=r.perm_from_date, thru_date=None,
            location=r.perm_location.name if r.perm_location else "", comment=r.perm_comment,
        )
        for r in portions if r.perm_location_id is not None
    ]
    return RecordStatus(
        mrn=p.mrn, emr_num=p.emr_num, name=patient_name(p), age=age_on(p.birthdate, today()), birth_sex=p.birth_sex,
        birthdate=p.birthdate, special_indicators="None", portion_count=len(portions),
        signed_out=[signout_out(s) for s in open_out], pending_requests=[request_out(r) for r in pending],
        permanent_locations=perm,
    )


def portion_page(db: Session, mrn: str, search: str, cursor: str | None, limit: int) -> PortionPage:
    p = _patient_by_mrn(db, mrn)
    stmt = select(RecordPortion).options(joinedload(RecordPortion.account)).where(RecordPortion.patient_id == p.id)
    text = normalize(search)
    if text:
        stmt = stmt.join(Account, Account.id == RecordPortion.account_id).where(
            Account.account_number >= text, Account.account_number < prefix_upper_bound(text)
        )
    after = decode_cursor(cursor, 1)
    if after:
        stmt = stmt.where(RecordPortion.id > after[0])
    rows = list(db.scalars(stmt.order_by(RecordPortion.id).limit(limit + 1)).unique())
    more = len(rows) > limit
    rows = rows[:limit]
    open_ids = set(
        db.scalars(
            select(RecordSignout.portion_id).where(
                RecordSignout.portion_id.in_([r.id for r in rows]), RecordSignout.returned_at.is_(None)
            )
        )
    )
    items = [
        PortionOut(
            id=r.id, label=portion_label(r), portion_type=r.portion_type,
            account_number=r.account.account_number if r.account else "",
            visit_date=r.account.admit_at.date() if r.account else None, signed_out=r.id in open_ids,
        )
        for r in rows
    ]
    return PortionPage(items=items, next_cursor=encode_cursor([rows[-1].id]) if more and rows else None)


# --- Writes -----------------------------------------------------------------------------------


def _entry_in(db: Session, entry_id: int, slug: str, label: str) -> DictionaryEntry:
    entry = db.get(DictionaryEntry, entry_id)
    dictionary = db.get(Dictionary, entry.dictionary_id) if entry else None
    if entry is None or dictionary is None or dictionary.slug != slug:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{label} not found")
    return entry


def _staff(db: Session, user_id: int) -> StaffUser:
    user = db.get(StaffUser, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user


def sign_out(db: Session, body: SignOutRequest) -> SignOutResult:
    form = body.form
    missing: list[str] = []
    if body.location_id is None and body.user_id is None:
        missing.append(f"Location on {form}")
    if body.date_out is None:
        missing.append(f"Date Out on {form}")
    missing += [f"Portion on {form}" for item in body.items if item.portion_id is None]
    required(missing)
    if body.location_id is not None and body.user_id is not None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Sign out to a location or a user, not both.")
    if body.location_id is not None:
        _entry_in(db, body.location_id, "location", "Location")
    if body.user_id is not None:
        _staff(db, body.user_id)
    assert body.date_out is not None
    me = current_user(db)
    now = utcnow()
    transferred = filled = 0
    seen: set[int] = set()
    for item in body.items:
        assert item.portion_id is not None
        portion = db.get(RecordPortion, item.portion_id)
        patient = db.get(Patient, portion.patient_id) if portion else None
        if portion is None or patient is None or patient.mrn != item.mrn.strip().upper():
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"Portion not found for {item.mrn}")
        if portion.id in seen:
            raise HTTPException(status.HTTP_409_CONFLICT, f"{portion_label(portion)} is listed twice.")
        seen.add(portion.id)
        for open_row in db.scalars(
            select(RecordSignout).where(RecordSignout.portion_id == portion.id, RecordSignout.returned_at.is_(None))
        ):
            open_row.returned_at = now
            open_row.returned_by_id = me.id
            transferred += 1
        db.add(
            RecordSignout(
                portion_id=portion.id, patient_id=portion.patient_id, location_id=body.location_id, user_id=body.user_id,
                date_out=body.date_out, comment=body.comment.strip(), signed_out_by_id=me.id, signed_out_at=now,
            )
        )
        for req in db.scalars(
            select(RecordRequest).where(RecordRequest.portion_id == portion.id, RecordRequest.status == "Pending")
        ):
            req.status = "Filled"
            req.closed_at = now
            req.closed_by_id = me.id
            filled += 1
    db.commit()
    return SignOutResult(signed_out=len(body.items), transferred=transferred, requests_filled=filled)


def return_portions(db: Session, signout_ids: list[int]) -> int:
    rows = db.scalars(select(RecordSignout).where(RecordSignout.id.in_(signout_ids))).all()
    if len(rows) != len(set(signout_ids)):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Sign-out not found")
    if any(r.returned_at is not None for r in rows):
        raise HTTPException(status.HTTP_409_CONFLICT, "A portion has already been returned.")
    me = current_user(db)
    now = utcnow()
    for r in rows:
        r.returned_at = now
        r.returned_by_id = me.id
    db.commit()
    return len(rows)


def create_request(db: Session, body: NewRecordRequest) -> RequestOut:
    missing = [
        f"{label} on Request"
        for label, value in (
            ("Portion", body.portion_id), ("Requester", body.requester_id), ("Reason", body.reason_id),
            ("Priority", body.priority), ("Date Needed", body.date_needed),
        )
        if value is None
    ]
    required(missing)
    assert body.portion_id and body.requester_id and body.reason_id and body.priority and body.date_needed
    portion = db.get(RecordPortion, body.portion_id)
    if portion is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Portion not found")
    _staff(db, body.requester_id)
    _entry_in(db, body.reason_id, "chart-request-reason", "Reason")
    if body.location_id is not None:
        _entry_in(db, body.location_id, "location", "Location")
    me = current_user(db)
    req = RecordRequest(
        portion_id=portion.id, patient_id=portion.patient_id, requester_id=body.requester_id,
        location_id=body.location_id, reason_id=body.reason_id, priority=body.priority, date_needed=body.date_needed,
        comment=body.comment.strip(), status="Pending", requested_by_id=me.id, requested_at=utcnow(),
    )
    db.add(req)
    db.commit()
    loaded = db.scalars(select(RecordRequest).options(*_REQUEST_LOAD).where(RecordRequest.id == req.id)).unique().one()
    return request_out(loaded)


def cancel_requests(db: Session, request_ids: list[int]) -> int:
    rows = db.scalars(select(RecordRequest).where(RecordRequest.id.in_(request_ids))).all()
    if len(rows) != len(set(request_ids)):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Request not found")
    if any(r.status != "Pending" for r in rows):
        raise HTTPException(status.HTTP_409_CONFLICT, "Only pending requests can be cancelled.")
    me = current_user(db)
    now = utcnow()
    for r in rows:
        r.status = "Cancelled"
        r.closed_at = now
        r.closed_by_id = me.id
    db.commit()
    return len(rows)


# --- Worklists --------------------------------------------------------------------------------


def worklist(
    db: Session,
    source: WorklistSource,
    filters: dict[str, list[int]],
    from_date: date,
    thru_date: date,
    cursor: str | None,
    limit: int,
) -> WorklistPage:
    if thru_date < from_date:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Thru Date must be on or after From Date")
    after = decode_cursor(cursor, 2)
    if source == "requests":
        rq = select(RecordRequest).options(*_REQUEST_LOAD, joinedload(RecordRequest.patient)).where(
            RecordRequest.status == "Pending", RecordRequest.date_needed >= from_date, RecordRequest.date_needed <= thru_date
        )
        if filters["locations"]:
            rq = rq.where(RecordRequest.location_id.in_(filters["locations"]))
        if filters["users"]:
            rq = rq.where(RecordRequest.requester_id.in_(filters["users"]))
        if filters["reasons"]:
            rq = rq.where(RecordRequest.reason_id.in_(filters["reasons"]))
        if filters["priorities"]:
            rq = rq.where(RecordRequest.priority.in_(filters["priorities"]))
        if after:
            d = date.fromisoformat(after[0])
            rq = rq.where(or_(RecordRequest.date_needed > d, and_(RecordRequest.date_needed == d, RecordRequest.id > after[1])))
        reqs = list(db.scalars(rq.order_by(RecordRequest.date_needed, RecordRequest.id).limit(limit + 1)).unique())
        more = len(reqs) > limit
        reqs = reqs[:limit]
        items = [
            WorklistRow(
                id=r.id, mrn=r.patient.mrn, name=patient_name(r.patient), portion=portion_label(r.portion),
                who=r.requester.name, reason=r.reason.name, on_date=r.date_needed, priority=r.priority,
            )
            for r in reqs
        ]
        last = [reqs[-1].date_needed.isoformat(), reqs[-1].id] if more and reqs else None
    else:
        sq = select(RecordSignout).options(*_SIGNOUT_LOAD, joinedload(RecordSignout.patient)).where(
            RecordSignout.returned_at.is_(None), RecordSignout.date_out >= from_date, RecordSignout.date_out <= thru_date
        )
        conds = []
        if filters["locations"]:
            conds.append(RecordSignout.location_id.in_(filters["locations"]))
        if filters["users"]:
            conds.append(RecordSignout.user_id.in_(filters["users"]))
        if conds:
            sq = sq.where(or_(*conds))
        if after:
            d = date.fromisoformat(after[0])
            sq = sq.where(or_(RecordSignout.date_out > d, and_(RecordSignout.date_out == d, RecordSignout.id > after[1])))
        outs = list(db.scalars(sq.order_by(RecordSignout.date_out, RecordSignout.id).limit(limit + 1)).unique())
        more = len(outs) > limit
        outs = outs[:limit]
        items = [
            WorklistRow(
                id=s.id, mrn=s.patient.mrn, name=patient_name(s.patient), portion=portion_label(s.portion),
                who=_signed_to(s), reason=s.comment, on_date=s.date_out, priority=None,
            )
            for s in outs
        ]
        last = [outs[-1].date_out.isoformat(), outs[-1].id] if more and outs else None
    return WorklistPage(items=items, next_cursor=encode_cursor(last) if last else None)
