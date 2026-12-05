"""An account's abstract on the Abstracting Coder Desktop, and its ABS Inquiries."""

from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Path, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.abstract import (
    AbstractOut,
    AbstractUpdate,
    CheckList,
    CodingTaskPage,
    InquiryTransactionPage,
    TxnType,
)
from app.services.abs_inquiry_service import abstract_checks, coding_tasks, inquiry_transactions
from app.services.abstract_service import read_abstract, save_abstract

router = APIRouter(prefix="/coder-desktop/accounts", tags=["Abstracts"])

_ACCOUNT = Path(
    min_length=1, max_length=16, description="Account number, e.g. `V00000001651`.", examples=["V00000001651"]
)
_NOT_FOUND = {
    "description": "No account has this number.",
    "content": {"application/json": {"example": {"detail": "Account not found"}}},
}
_INVALID = {
    "description": "Invalid input: a code not in its dictionary, a bad date or cursor.",
    "content": {"application/json": {"example": {"detail": "ICD Diagnosis not found: Z99.999"}}},
}


@router.get(
    "/{account_number}/abstract",
    response_model=AbstractOut,
    summary="Account abstract",
    description=(
        "Every section of the account's abstract: Reason for Visit, Patient's Reason for Visit Diagnosis, "
        "Diagnosis Data (by effective date), HCPCS/CPT lines with modifiers / subcategory / surgeons / "
        "anesthesia, the Provider tab, Projects and Special Studies. An account nobody has abstracted yet "
        "returns empty sections. Read by **Summary**, **Enter/Edit Diagnoses**, **Enter/Edit HCPCS/CPTs**, "
        "**Edit Abstract**, **Projects** and **Special Studies**."
    ),
    response_description="The abstract with dictionary names resolved.",
    responses={404: _NOT_FOUND},
)
def get_abstract(account_number: str = _ACCOUNT, db: Session = DbSession) -> AbstractOut:
    return read_abstract(db, account_number)


@router.put(
    "/{account_number}/abstract",
    response_model=AbstractOut,
    summary="Save abstract sections",
    description=(
        "Saves the sections in the body (Save on an abstract screen); omitted sections are left as they are "
        "and a given list replaces the saved one in order. Codes are checked against their dictionaries "
        "(ICD Diagnosis at the abstract's DRG version, HCPCS/CPT at its HCPCS/CPT Version, HCPCS/CPT Modifier, "
        "Charge Category, Anesthesia Type, MIS Provider, Project, Special Study) and names are filled in. "
        "Every changed field is written as an `Edit` transaction listed by ABS Inquiries → Transactions."
    ),
    response_description="The saved abstract.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def put_abstract(body: AbstractUpdate, account_number: str = _ACCOUNT, db: Session = DbSession) -> AbstractOut:
    return save_abstract(db, account_number, body)


@router.get(
    "/{account_number}/abstract/checks",
    response_model=CheckList,
    summary="Check Abstract",
    description=(
        "The **Warning/Rejection List**: abstracting checks the account fails, grouped by screen "
        "(APC Group, Diagnoses, Other, Provider, Visit Data). `Reject` checks block finalizing; "
        "`Warning` checks can be overridden."
    ),
    response_description="Failed checks in screen order.",
    responses={404: _NOT_FOUND},
)
def get_checks(account_number: str = _ACCOUNT, db: Session = DbSession) -> CheckList:
    return abstract_checks(db, account_number)


@router.get(
    "/{account_number}/inquiry-transactions",
    response_model=InquiryTransactionPage,
    summary="ABS Inquiries: Transactions",
    description=(
        "Changes made to the account's abstract between From Date and Thru Date (inclusive), oldest first, "
        "limited to the Include types. Keyset-paginated: pass `next_cursor` back as `cursor`."
    ),
    response_description="One page of transactions.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_transactions(
    account_number: str = _ACCOUNT,
    db: Session = DbSession,
    from_date: date = Query(description="From Date (inclusive), `YYYY-MM-DD`.", examples=["2026-07-07"]),
    thru_date: date = Query(description="Thru Date (inclusive), `YYYY-MM-DD`.", examples=["2026-08-01"]),
    types: list[TxnType] = Query(
        default=["Edit", "Late", "Ignored", "Status"],
        description="Include check boxes: any of `Edit`, `Late`, `Ignored`, `Status` (default all four).",
    ),
    cursor: str | None = Query(default=None, max_length=200, description="Opaque cursor from `next_cursor`; omit for the first page."),
    limit: int = Query(default=50, ge=1, le=200, description="Rows per page (default 50, max 200)."),
) -> InquiryTransactionPage:
    return inquiry_transactions(db, account_number, from_date, thru_date, types, cursor, limit)


@router.get(
    "/{account_number}/coding-tasks",
    response_model=CodingTaskPage,
    summary="ABS Inquiries: Task History",
    description=(
        "Coding tasks sent about the account between From Date and Thru Date (inclusive), oldest first. "
        "Keyset-paginated: pass `next_cursor` back as `cursor`."
    ),
    response_description="One page of coding tasks.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_coding_tasks(
    account_number: str = _ACCOUNT,
    db: Session = DbSession,
    from_date: date = Query(description="From Date (inclusive), `YYYY-MM-DD`.", examples=["2026-07-29"]),
    thru_date: date = Query(description="Thru Date (inclusive), `YYYY-MM-DD`.", examples=["2026-08-01"]),
    cursor: str | None = Query(default=None, max_length=200, description="Opaque cursor from `next_cursor`; omit for the first page."),
    limit: int = Query(default=50, ge=1, le=200, description="Rows per page (default 50, max 200)."),
) -> CodingTaskPage:
    return coding_tasks(db, account_number, from_date, thru_date, cursor, limit)
