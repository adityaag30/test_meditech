"""Compile Selected Accounts: selection files (File Number lookup, load, compile, accounts) and the
Data Field lookup."""

from __future__ import annotations

from fastapi import APIRouter, Path, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.selection_file import (
    DataFieldDef,
    DataFieldPage,
    ListAccountPage,
    SelectionFileDetail,
    SelectionFilePage,
    SelectionFileRow,
    SelectionFileSave,
)
from app.services import selection_criteria as crit
from app.services import selection_file_service as svc
from app.services import submission_service

router = APIRouter(prefix="/selection-files", tags=["Selection Files"])

_NOT_FOUND = {
    "description": "No selection file has this number.",
    "content": {"application/json": {"example": {"detail": "Selection file 7 not found"}}},
}
_INVALID = {
    "description": "A required field is missing, a value is invalid, or the cursor is malformed.",
    "content": {"application/json": {"example": {"detail": "Limit Within and Limit to X Accounts need to be filled in"}}},
}
CursorQuery = Query(default=None, description="Opaque cursor from the previous page's `next_cursor`; omit for the first page.")
LimitQuery = Query(default=50, ge=1, le=100, description="Rows per page (1–100, default 50).")
FilePath = Path(description="File Number, e.g. `1`.", ge=1, le=99_999_999)


@router.get(
    "",
    response_model=SelectionFilePage,
    summary="File Number lookup",
    description="Selection files, highest file number first, with title, compile status and account count. Keyset-paged.",
    response_description="A page of selection files.",
    responses={422: _INVALID},
)
def list_files(cursor: str | None = CursorQuery, limit: int = LimitQuery, db: Session = DbSession) -> SelectionFilePage:
    items, nxt = svc.list_files(db, cursor, limit)
    return SelectionFilePage(items=[SelectionFileRow.model_validate(i) for i in items], next_cursor=nxt)


@router.get(
    "/data-fields",
    response_model=DataFieldPage,
    summary="Data Field lookup",
    description=(
        "The data fields a Sort Field or Data Field row can use (Account Number, Acct Ref Facility, Admit Date, …) "
        "with their **Indexed** flag. A compile whose data fields are all non-indexed warns before it runs."
    ),
    response_description="Matching data fields in name order (bounded catalog, one page).",
)
def data_fields(
    search: str = Query(default="", max_length=40, description="Leading characters of the field name or of any word in it; empty lists all."),
) -> DataFieldPage:
    rows = [
        DataFieldDef.model_validate({"key": f.key, "label": f.label, "indexed": f.indexed, "kind": f.kind, "lookup": f.lookup})
        for f in crit.lookup_fields(search)
    ]
    return DataFieldPage(items=rows, next_cursor=None)


@router.get(
    "/{file_number}",
    response_model=SelectionFileDetail,
    summary="Load a selection file",
    description="Title, compile status, user, device, compile times, counts, facilities with counts, sort and data field rows.",
    response_description="The selection file.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_file(file_number: int = FilePath, db: Session = DbSession) -> SelectionFileDetail:
    return SelectionFileDetail.model_validate(svc.detail(svc.get_file(db, file_number)))


@router.post(
    "/compile",
    response_model=SelectionFileDetail,
    summary="Save and compile a selection file",
    description=(
        "Saves the definition (a new file, numbered highest + 1, when `file_number` is null) and compiles it: the "
        "accounts of the chosen facilities that meet every Sort / Data Field row are stored in sort order. With "
        "**Limit Type** `Sampling of Accounts` an evenly spaced sample of **Limit to X Accounts** is kept. "
        "Total Count = accounts matching; Accessible Count = accounts kept (at most 10,000)."
    ),
    response_description="The compiled selection file.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def compile_file(body: SelectionFileSave, db: Session = DbSession) -> SelectionFileDetail:
    sf = svc.save_and_compile(db, body.model_dump())
    return SelectionFileDetail.model_validate(svc.detail(sf))


@router.get(
    "/{file_number}/accounts",
    response_model=ListAccountPage,
    summary="Accounts of a selection file",
    description="The compiled accounts of the file in sort order. Keyset-paged on the position.",
    response_description="A page of accounts.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def file_accounts(
    file_number: int = FilePath, cursor: str | None = CursorQuery, limit: int = LimitQuery, db: Session = DbSession
) -> ListAccountPage:
    return ListAccountPage.model_validate(submission_service.list_accounts(db, "selection-file", file_number, cursor, limit))
