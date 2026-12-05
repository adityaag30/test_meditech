"""Accounts (Account Lookup, account banner / Reg Info) and the Abstracting Coder Desktop home tree."""

from __future__ import annotations

from fastapi import APIRouter, Path, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.patient import (
    AccountAccessed,
    AccountDetail,
    AccountLookupKey,
    AccountLookupPage,
    WorklistTree,
)
from app.services.account_service import (
    account_detail,
    lookup_accounts,
    record_access,
    worklist_tree,
)

router = APIRouter(prefix="/accounts", tags=["Accounts"])
desktop_router = APIRouter(prefix="/coder-desktop", tags=["Coder Desktop"])

_NOT_FOUND = {
    "description": "No account has this number.",
    "content": {"application/json": {"example": {"detail": "Account not found"}}},
}
_INVALID = {
    "description": "Invalid query parameters (unknown key, malformed cursor or birthdate).",
    "content": {"application/json": {"example": {"detail": "Invalid cursor"}}},
}
_ACCOUNT_PATH = Path(
    min_length=1, max_length=16, description="Account number, e.g. `V00000001651`.", examples=["V00000001651"]
)


@router.get(
    "",
    response_model=AccountLookupPage,
    summary="Account Lookup",
    description=(
        "Accounts for the **Account Lookup** dialog, searched by one lookup key:\n\n"
        "- `name` — prefix of `LAST,FIRST` (default)\n"
        "- `account_num` — prefix of the account number\n"
        "- `med_rec_num` / `emr_num` — prefix of the medical record / EMR number\n"
        "- `birthdate` — exact birthdate `MM/DD/YYYY`\n"
        "- `accessed` — accounts opened on a coder desktop, most recent first (`search` ignored)\n\n"
        "Keyset-paginated: pass `next_cursor` back as `cursor` for the next page. Each row carries the "
        "detail grid shown under the list (patient class, financial class, location, client, …)."
    ),
    response_description="One page of matching accounts in the key's order.",
    responses={422: _INVALID},
)
def get_accounts(
    db: Session = DbSession,
    search: str = Query(default="", max_length=82, description="Search text for the key; empty lists from the start."),
    key: AccountLookupKey = Query(default="name", description="Lookup key (see the description); default `name`."),
    cursor: str | None = Query(default=None, max_length=400, description="Opaque cursor from `next_cursor`; omit for the first page."),
    limit: int = Query(default=15, ge=1, le=100, description="Rows per page (default 15, max 100)."),
) -> AccountLookupPage:
    items, next_cursor = lookup_accounts(db, key, search, cursor, limit)
    return AccountLookupPage(items=items, next_cursor=next_cursor)


@router.get(
    "/{account_number}",
    response_model=AccountDetail,
    summary="Account with patient",
    description=(
        "One account and its patient: the coder desktop's green patient banner (name, age/sex/birthdate, "
        "status / reg type / location, admit–discharge, length of stay, primary insurance, account, "
        "patient class, ABS status, MRN, EMR number) and the Reg Info tabs (Patient, Address, Contacts)."
    ),
    response_description="The account and its patient.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_account(account_number: str = _ACCOUNT_PATH, db: Session = DbSession) -> AccountDetail:
    return account_detail(db, account_number)


@router.post(
    "/{account_number}/accessed",
    response_model=AccountAccessed,
    summary="Record account access",
    description=(
        "Stamps the account as opened now on a coder desktop. Feeds the Account Lookup **Accessed** key "
        "(most recently opened first)."
    ),
    response_description="The account number and its new access time.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def post_accessed(account_number: str = _ACCOUNT_PATH, db: Session = DbSession) -> AccountAccessed:
    return record_access(db, account_number)


@desktop_router.get(
    "/worklist-tree",
    response_model=WorklistTree,
    summary="Coder Desktop worklist tree",
    description=(
        "The Home view's worklist tree: active ABS Worklist Group dictionary entries, standard groups "
        "first (General, Daily, My Saved), each with its worklists in the group's order "
        "(`attributes.worklists`) resolved to ABS Worklist names. Bounded catalog, no paging."
    ),
    response_description="Worklist groups in tree order.",
    responses={422: _INVALID},
)
def get_worklist_tree(db: Session = DbSession) -> WorklistTree:
    return worklist_tree(db)
