"""Check Abstract (Warning/Rejection List) and ABS Inquiries (Transactions, Task History)."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import cast

from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session, aliased

from app.models.abstract import AbsInquiryTransaction, AbstractCode, AccountAbstract, CodingTask
from app.models.reference import StaffUser
from app.schemas.abstract import (
    CheckList,
    CheckRow,
    CodingTaskPage,
    CodingTaskRow,
    InquiryTransaction,
    InquiryTransactionPage,
    TxnType,
)
from app.services.abstract_service import get_account
from app.services.keyset import decode_cursor, encode_cursor

SCREEN_ORDER = ["APC Group", "Diagnoses", "Other", "Provider", "Visit Data"]


def abstract_checks(db: Session, account_number: str) -> CheckList:
    acct = get_account(db, account_number)
    p = acct.patient
    kinds = set(
        db.scalars(select(AbstractCode.kind).where(AbstractCode.account_id == acct.id).distinct())
    )
    ab = db.scalars(select(AccountAbstract).where(AccountAbstract.account_id == acct.id)).first()
    rows: list[CheckRow] = [
        # APC grouping does not run for any account, so no APC is ever assigned.
        CheckRow(screen="APC Group", check_type="Check", action="Reject", level="Final", description="At least one APC is required"),
    ]
    if "dx" not in kinds:
        rows.append(CheckRow(screen="Diagnoses", check_type="Check", action="Reject", level="Field", description="Primary Diagnosis is missing"))
    if "rfv" not in kinds:
        rows.append(
            CheckRow(
                screen="Diagnoses", check_type="Check", action="Reject", level="Field",
                description="Code Set ICD-10: Patient's 1st Reason for Visit Dx is missing",
            )
        )
    # The registration record carries no social security number, race or ethnicity.
    rows.append(CheckRow(screen="Other", check_type="Check", action="Warning", level="Final", description="Social Security Number is missing"))
    if not (ab and ab.attending_provider):
        rows.append(CheckRow(screen="Provider", check_type="Check", action="Warning", level="Field", description="Attending Provider Number is missing"))
    if not p.county:
        rows.append(CheckRow(screen="Visit Data", check_type="Check", action="Reject", level="Final", description="County is missing."))
    rows.append(CheckRow(screen="Visit Data", check_type="Check", action="Warning", level="Final", description="Ethnicity is missing"))
    rows.append(CheckRow(screen="Visit Data", check_type="Check", action="Warning", level="Final", description="Race is missing"))
    if not p.zip:
        rows.append(CheckRow(screen="Visit Data", check_type="Check", action="Reject", level="Final", description="Zip Code is missing"))
    rows.sort(key=lambda r: SCREEN_ORDER.index(r.screen))
    return CheckList(items=rows)


def _range(from_date: date, thru_date: date) -> tuple[datetime, datetime]:
    return datetime.combine(from_date, time.min), datetime.combine(thru_date + timedelta(days=1), time.min)


def inquiry_transactions(
    db: Session,
    account_number: str,
    from_date: date,
    thru_date: date,
    types: list[TxnType],
    cursor: str | None,
    limit: int,
) -> InquiryTransactionPage:
    acct = get_account(db, account_number)
    start, end = _range(from_date, thru_date)
    q = (
        select(AbsInquiryTransaction, StaffUser.name)
        .join(StaffUser, StaffUser.id == AbsInquiryTransaction.user_id)
        .where(
            AbsInquiryTransaction.account_id == acct.id,
            AbsInquiryTransaction.txn_at >= start,
            AbsInquiryTransaction.txn_at < end,
            AbsInquiryTransaction.txn_type.in_(types),
        )
    )
    after = decode_cursor(cursor, 2)
    if after:
        at = datetime.fromisoformat(str(after[0]))
        q = q.where(
            or_(
                AbsInquiryTransaction.txn_at > at,
                and_(AbsInquiryTransaction.txn_at == at, AbsInquiryTransaction.id > int(after[1])),
            )
        )
    rows = db.execute(q.order_by(AbsInquiryTransaction.txn_at, AbsInquiryTransaction.id).limit(limit + 1)).all()
    page = rows[:limit]
    items = [
        InquiryTransaction(
            id=t.id, txn_at=t.txn_at, txn_type=cast(TxnType, t.txn_type), field=t.field, from_value=t.from_value,
            to_value=t.to_value, user=name, source=t.source, procedure=t.procedure,
        )
        for t, name in page
    ]
    last = page[-1][0] if page else None
    nxt = encode_cursor([last.txn_at.isoformat(), last.id]) if last and len(rows) > limit else None
    return InquiryTransactionPage(items=items, next_cursor=nxt)


def coding_tasks(
    db: Session, account_number: str, from_date: date, thru_date: date, cursor: str | None, limit: int
) -> CodingTaskPage:
    acct = get_account(db, account_number)
    start, end = _range(from_date, thru_date)
    to_user = aliased(StaffUser)
    assignee = aliased(StaffUser)
    q = (
        select(CodingTask, to_user.name, assignee.name)
        .join(to_user, to_user.id == CodingTask.to_user_id)
        .outerjoin(assignee, assignee.id == CodingTask.assigned_user_id)
        .where(CodingTask.account_id == acct.id, CodingTask.task_at >= start, CodingTask.task_at < end)
    )
    after = decode_cursor(cursor, 2)
    if after:
        at = datetime.fromisoformat(str(after[0]))
        q = q.where(or_(CodingTask.task_at > at, and_(CodingTask.task_at == at, CodingTask.id > int(after[1]))))
    rows = db.execute(q.order_by(CodingTask.task_at, CodingTask.id).limit(limit + 1)).all()
    page = rows[:limit]
    items = [
        CodingTaskRow(
            id=t.id, task_at=t.task_at, task_type=t.task_type, to=to_name, assigned=assigned or "",
            subject=t.subject, status=t.status,
        )
        for t, to_name, assigned in page
    ]
    last = page[-1][0] if page else None
    nxt = encode_cursor([last.task_at.isoformat(), last.id]) if last and len(rows) > limit else None
    return CodingTaskPage(items=items, next_cursor=nxt)
