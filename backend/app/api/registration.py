"""Registration Management: Account Lookup (every indexed search mode), visit data, home worklists."""

from __future__ import annotations

from fastapi import APIRouter, Path, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.patient import WorklistTree
from app.schemas.registration import (
    RegistrationLookupKey,
    RegistrationLookupPage,
    RegistrationVisitOut,
)
from app.services.registration_service import lookup_accounts, visit_data, worklist_tree

router = APIRouter(prefix="/registration", tags=["Registration Management"])

_NOT_FOUND = {
    "description": "No account has this number.",
    "content": {"application/json": {"example": {"detail": "Account not found"}}},
}
_INVALID = {
    "description": "Invalid query parameters (unknown key, malformed cursor or birthdate).",
    "content": {"application/json": {"example": {"detail": "Invalid cursor"}}},
}


@router.get(
    "/accounts",
    response_model=RegistrationLookupPage,
    summary="Registration Account Lookup",
    description=(
        "Accounts for the Registration Management **Account Lookup**, searched by one key:\n\n"
        "- `account_num` — prefix of the account number (default)\n"
        "- `med_rec_num` / `emr_num` — prefix of the medical record / EMR number\n"
        "- `name` — prefix of `LAST,FIRST`\n"
        "- `phone` — the digits typed, as a prefix of the patient phone `(305)555-0142`\n"
        "- `policy_num` — prefix of an insurance policy number on the account\n"
        "- `birthdate` — exact birthdate `MM/DD/YYYY`\n"
        "- `email` — prefix of the patient email (case-insensitive)\n"
        "- `accessed` — recently opened accounts, most recent first (`search` ignored)\n\n"
        "Keyset-paginated: pass `next_cursor` back as `cursor`. Each row carries the detail block "
        "shown under the list (reg type name, address, phone, locations, flags, account status)."
    ),
    response_description="One page of matching accounts in the key's order.",
    responses={422: _INVALID},
)
def get_accounts(
    db: Session = DbSession,
    search: str = Query(default="", max_length=82, description="Search text for the key; empty lists from the start."),
    key: RegistrationLookupKey = Query(default="account_num", description="Search mode (see the description); default `account_num`."),
    cursor: str | None = Query(default=None, max_length=400, description="Opaque cursor from `next_cursor`; omit for the first page."),
    limit: int = Query(default=15, ge=1, le=100, description="Rows per page (default 15, max 100)."),
) -> RegistrationLookupPage:
    items, next_cursor = lookup_accounts(db, key, search, cursor, limit)
    return RegistrationLookupPage(items=items, next_cursor=next_cursor)


@router.get(
    "/accounts/{account_number}/visit",
    response_model=RegistrationVisitOut,
    summary="Account visit data",
    description=(
        "The account's **More Detail** view in the Account Lookup — Visit Data (providers, service, "
        "admission priority / source, reason for visit), Guarantor, Insurance and Registration Type "
        "History — plus the banner's special indicators and the FPOC questionnaire answers."
    ),
    response_description="Visit data of the account.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_visit(
    account_number: str = Path(
        min_length=1, max_length=16, description="Account number, e.g. `D00000006670`.", examples=["D00000006670"]
    ),
    db: Session = DbSession,
) -> RegistrationVisitOut:
    return visit_data(db, account_number)


@router.get(
    "/worklist-tree",
    response_model=WorklistTree,
    summary="Registration worklist tree",
    description=(
        "The Registration Management Home view: worklist groups (General Worklists, Daily Worklists) "
        "with their worklists in tree order. Bounded catalog, no paging."
    ),
    response_description="Worklist groups in tree order.",
    responses={422: _INVALID},
)
def get_worklist_tree(db: Session = DbSession) -> WorklistTree:
    return worklist_tree(db)
