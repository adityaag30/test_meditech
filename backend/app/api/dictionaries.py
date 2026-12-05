"""Abstracting dictionaries: one generic API behind every dictionary screen."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.dictionary import (
    DictionaryOut,
    EffectiveDateOut,
    EffectiveDatePage,
    EntryDetail,
    EntryPage,
    EntrySummary,
    EntryUpdate,
    HistoryPage,
    HistoryRow,
    ReportRowPage,
    ReportRunCreate,
    ReportRunOut,
    SystemStatus,
)
from app.schemas.reference import GrouperVersionOut, GrouperVersionPage
from app.services import dictionary_dated as dated
from app.services import dictionary_reports as reports
from app.services import dictionary_service as svc
from app.services.reference_service import current_grouper_version, lookup_grouper_versions

router = APIRouter(prefix="/dictionaries", tags=["Dictionaries"])

_NOT_FOUND = {
    "description": "Dictionary, version, entry or report not found.",
    "content": {"application/json": {"example": {"detail": "ICD Diagnosis A99.99 (version 43.1) not found"}}},
}
_INVALID = {"description": "Invalid parameters or cursor."}
_CONFLICT = {
    "description": "The dictionary's entries cannot be edited.",
    "content": {"application/json": {"example": {"detail": "ICD Diagnosis Dictionary entries cannot be edited"}}},
}

SlugPath = Path(description="Dictionary slug, e.g. `icd-diagnosis`, `hold-reason`.", max_length=64)
MnemonicPath = Path(description="Entry mnemonic (URL-encoded), e.g. `A01.02`.", max_length=40)
VersionQuery = Query(
    default=None,
    max_length=8,
    description="Version mnemonic (versioned dictionaries): a grouper version, or an entry of the dictionary's version dictionary (e.g. `20240101`). Defaults to the version in effect today; ignored by unversioned dictionaries.",
)


@router.get(
    "/grouper-versions",
    response_model=GrouperVersionPage,
    summary="Grouper Version Lookup",
    description=(
        "Grouper / code-set versions for the **Grouper Version Lookup** dialog (Change Version). "
        "Bounded catalog: every match is returned (`next_cursor` null). The Mnemonic order is the "
        "product's: newest year first, each base version before its `.1` update."
    ),
    response_description="Matching versions.",
    responses={422: _INVALID},
)
def list_grouper_versions(
    db: Session = DbSession,
    search: str = Query(default="", max_length=40, description="Prefix of the mnemonic (or name when sort=name)."),
    sort: Literal["identifier", "mnemonic", "name"] = Query(
        default="mnemonic", description="Sort / search key: `identifier`, `mnemonic` (default) or `name`."
    ),
) -> GrouperVersionPage:
    rows = lookup_grouper_versions(db, search.strip(), sort)
    return GrouperVersionPage(items=[GrouperVersionOut.model_validate(v) for v in rows], next_cursor=None)


@router.get(
    "/{slug}",
    response_model=DictionaryOut,
    summary="Dictionary screen header",
    description="Catalog row of a dictionary (title, key label, versioned / editable flags) plus the version in effect today.",
    response_description="The dictionary.",
    responses={404: _NOT_FOUND},
)
def get_dictionary(slug: str = SlugPath, db: Session = DbSession) -> DictionaryOut:
    dictionary = svc.get_dictionary(db, slug)
    current = current_grouper_version(db) if dictionary.versioned and not dictionary.version_dictionary else None
    version_lookup: str | None = None
    if dictionary.version_dictionary:
        version_lookup = svc.get_dictionary(db, dictionary.version_dictionary).lookup_title
    elif dictionary.versioned:
        version_lookup = "Grouper Version Lookup"
    return DictionaryOut(
        slug=dictionary.slug,
        title=dictionary.title,
        key_label=dictionary.key_label,
        lookup_title=dictionary.lookup_title,
        versioned=dictionary.versioned,
        editable=dictionary.editable,
        has_facilities=dictionary.has_facilities,
        current_version=GrouperVersionOut.model_validate(current) if current else None,
        version_dictionary=dictionary.version_dictionary,
        version_lookup_title=version_lookup,
    )


@router.get(
    "/{slug}/versions",
    response_model=GrouperVersionPage,
    summary="Version lookup of a dictionary",
    description=(
        "Versions a versioned dictionary's entries are kept by, for its **Version** field lookup: the "
        "grouper versions, or the entries of its version dictionary (e.g. HCPCS/CPT Version, APC Version), "
        "newest first in the Mnemonic order. Bounded catalog: every match is returned (`next_cursor` null); "
        "unversioned dictionaries return no rows."
    ),
    response_description="Matching versions.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_dictionary_versions(
    slug: str = SlugPath,
    db: Session = DbSession,
    search: str = Query(default="", max_length=40, description="Prefix of the mnemonic (or name when sort=name); empty lists every version."),
    sort: Literal["identifier", "mnemonic", "name"] = Query(
        default="mnemonic", description="Sort / search key: `identifier`, `mnemonic` (default, newest first) or `name`."
    ),
) -> GrouperVersionPage:
    dictionary = svc.get_dictionary(db, slug)
    rows = svc.dictionary_versions(db, dictionary, search.strip(), sort)
    return GrouperVersionPage(items=[GrouperVersionOut.model_validate(r) for r in rows], next_cursor=None)


@router.get(
    "/{slug}/entries",
    response_model=EntryPage,
    summary="Entry lookup",
    description=(
        "One keyset page of a dictionary's entries for its **… Lookup** dialog. Search is a prefix "
        "match on the sort key's normalized (upper-case) column — never a substring scan. "
        "`any_word` matches the prefix against any word of the name through a word index. "
        "Pass `next_cursor` back as `cursor` for the next page."
    ),
    response_description="A page of entries and the next cursor.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_entries(
    slug: str = SlugPath,
    db: Session = DbSession,
    version: str | None = VersionQuery,
    search: str = Query(default="", max_length=80, description="Prefix to match; empty lists every entry."),
    sort: Literal["identifier", "mnemonic", "name", "any_word", "category"] = Query(
        default="mnemonic",
        description=(
            "Sort / search key: `identifier` (entry id), `mnemonic` (default), `name`, `any_word` (any word of "
            "the name, ordered by name), or `category` (the entry's category, e.g. Claim Data Set Type, then mnemonic)."
        ),
    ),
    entry_status: Literal["active", "inactive", "both"] = Query(
        default="both", alias="status", description="Active filter: `active`, `inactive` or `both` (default)."
    ),
    cursor: str | None = Query(default=None, max_length=400, description="Opaque `next_cursor` of the previous page; omit for the first page."),
    limit: int = Query(default=20, ge=1, le=100, description="Page size (default 20, max 100)."),
    category: str | None = Query(
        default=None,
        max_length=16,
        description="Only entries of this lookup partition (HCPCS level `I` / `II`, code-edit code type `DX` / `HCPCS`); omit for every entry.",
    ),
    attrs: str = Query(
        default="",
        max_length=120,
        description="Comma-separated attribute keys to return in each item's `extra` (lookup columns such as `payer`, `effective_date`, `code_set`); empty returns none.",
    ),
) -> EntryPage:
    dictionary = svc.get_dictionary(db, slug)
    resolved = svc.resolve_version(db, dictionary, version)
    rows, next_cursor = svc.lookup_entries(
        db, dictionary, resolved, search, sort, entry_status, cursor, limit, category or None
    )
    keys = [k.strip() for k in attrs.split(",") if k.strip()][:6]
    items = [
        EntrySummary(
            id=e.id,
            mnemonic=e.mnemonic,
            name=e.name,
            active=e.active,
            category=e.category,
            source=e.source,
            extra={k: _text(e.attributes.get(k)) for k in keys},
        )
        for e in rows
    ]
    return EntryPage(items=items, next_cursor=next_cursor)


def _text(value: object) -> str | None:
    if value is None or isinstance(value, (list, dict)):
        return None
    return str(value)


@router.get(
    "/{slug}/entries/{mnemonic}",
    response_model=EntryDetail,
    summary="Dictionary entry",
    description="All fields of one entry (record view): standard columns, dictionary-specific `attributes` and facility rows.",
    response_description="The entry.",
    responses={404: _NOT_FOUND},
)
def get_entry(slug: str = SlugPath, mnemonic: str = MnemonicPath, version: str | None = VersionQuery, db: Session = DbSession) -> EntryDetail:
    dictionary = svc.get_dictionary(db, slug)
    entry = svc.get_entry(db, dictionary, svc.resolve_version(db, dictionary, version), mnemonic)
    return EntryDetail.model_validate(svc.entry_detail(dictionary, entry))


@router.get(
    "/{slug}/entries/{mnemonic}/effective-dates",
    response_model=EffectiveDatePage,
    summary="Effective Date lookup",
    description=(
        "Effective dates of an entry's dated values, newest first: the **Effective Date for ABS "
        "Financial Class of …** lookup (DRG Cost Weight and LOS, `qualifier` = ABS financial class "
        "mnemonic, required) and the **DRG Reimbursement Rate Lookup**. Bounded per entry; every "
        "date is returned (`next_cursor` null)."
    ),
    response_description="Effective dates.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_effective_dates(
    slug: str = SlugPath,
    mnemonic: str = MnemonicPath,
    version: str | None = VersionQuery,
    qualifier: str | None = Query(
        default=None,
        max_length=40,
        description="ABS financial class mnemonic whose dates are listed (required by DRG Cost Weight and LOS; ignored otherwise).",
    ),
    db: Session = DbSession,
) -> EffectiveDatePage:
    dictionary = svc.get_dictionary(db, slug)
    entry = svc.get_entry(db, dictionary, svc.resolve_version(db, dictionary, version), mnemonic)
    dates = dated.effective_dates(entry, dictionary.slug, qualifier)
    return EffectiveDatePage(items=[EffectiveDateOut(effective_date=d) for d in dates], next_cursor=None)


@router.put(
    "/{slug}/entries/{mnemonic}",
    response_model=EntryDetail,
    summary="Save an entry (Edit mode)",
    description=(
        "Edit-mode **Save**. Changes the given fields and writes a Dictionary History row "
        "(`edit`, signed-on user, user's device, changed values) in the same transaction. "
        "A save that changes nothing writes no history. Standard code-set dictionaries are read-only (409)."
    ),
    response_description="The saved entry.",
    responses={404: _NOT_FOUND, 409: _CONFLICT, 422: _INVALID},
)
def update_entry(
    body: EntryUpdate,
    slug: str = SlugPath,
    mnemonic: str = MnemonicPath,
    version: str | None = VersionQuery,
    db: Session = DbSession,
) -> EntryDetail:
    dictionary = svc.get_dictionary(db, slug)
    entry = svc.get_entry(db, dictionary, svc.resolve_version(db, dictionary, version), mnemonic)
    entry = svc.update_entry(db, dictionary, entry, body.active, body.name, body.attributes)
    entry = svc.get_entry(db, dictionary, entry.version, entry.mnemonic)
    return EntryDetail.model_validate(svc.entry_detail(dictionary, entry))


@router.get(
    "/{slug}/entries/{mnemonic}/history",
    response_model=HistoryPage,
    summary="Dictionary History of an entry",
    description="Transactions of one entry, newest first (Activity tab). Keyset-paged on (when, id).",
    response_description="A page of history rows.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_history(
    slug: str = SlugPath,
    mnemonic: str = MnemonicPath,
    version: str | None = VersionQuery,
    record: str | None = Query(default=None, max_length=40, description="Record section to show (e.g. `Main`); omit for every section."),
    cursor: str | None = Query(default=None, max_length=400, description="Opaque `next_cursor` of the previous page."),
    limit: int = Query(default=50, ge=1, le=200, description="Page size (default 50, max 200)."),
    db: Session = DbSession,
) -> HistoryPage:
    dictionary = svc.get_dictionary(db, slug)
    entry = svc.get_entry(db, dictionary, svc.resolve_version(db, dictionary, version), mnemonic)
    rows, next_cursor = svc.entry_history(db, entry, record, cursor, limit)
    items = [
        HistoryRow(
            id=h.id,
            occurred_at=h.occurred_at,
            action="new" if h.action == "new" else "edit",
            record=h.record,
            user_name=h.user.name,
            client=h.client,
            changed_fields=h.changed_fields,
        )
        for h in rows
    ]
    return HistoryPage(items=items, next_cursor=next_cursor)


@router.get(
    "/{slug}/entries/{mnemonic}/system-status",
    response_model=SystemStatus,
    summary="CMS System Status of an entry",
    description="Dictionary transaction queues, pending transactions and custom flags of the entry, and the dictionary's edit controls.",
    response_description="The CMS System Status.",
    responses={404: _NOT_FOUND},
)
def get_system_status(
    slug: str = SlugPath, mnemonic: str = MnemonicPath, version: str | None = VersionQuery, db: Session = DbSession
) -> SystemStatus:
    dictionary = svc.get_dictionary(db, slug)
    svc.get_entry(db, dictionary, svc.resolve_version(db, dictionary, version), mnemonic)
    return SystemStatus.model_validate(svc.system_status(db, dictionary))


@router.post(
    "/{slug}/reports",
    response_model=ReportRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Run a dictionary report",
    description=(
        "Report screen **OK** → Print Destination **OK**. Validates the criteria (Range requires "
        "From and Thru Mnemonic: 422 `{message, fields}`), records the run and returns its document "
        "header. Only the `Preview` destination produces a document; others return 422."
    ),
    response_description="The recorded report run.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def create_report(body: ReportRunCreate, slug: str = SlugPath, db: Session = DbSession) -> ReportRunOut:
    dictionary = svc.get_dictionary(db, slug)
    run = reports.create_run(db, dictionary, body)
    return ReportRunOut.model_validate(reports.run_out(db, dictionary, run))


@router.get(
    "/{slug}/reports/{run_id}",
    response_model=ReportRunOut,
    summary="Report document header",
    description="Title, site, run date and user of a report run (printed at the top of every preview page).",
    response_description="The report run.",
    responses={404: _NOT_FOUND},
)
def get_report(slug: str = SlugPath, run_id: int = Path(ge=1, description="Report run id."), db: Session = DbSession) -> ReportRunOut:
    dictionary = svc.get_dictionary(db, slug)
    return ReportRunOut.model_validate(reports.run_out(db, dictionary, reports.get_run(db, dictionary, run_id)))


@router.get(
    "/{slug}/reports/{run_id}/rows",
    response_model=ReportRowPage,
    summary="Report rows",
    description=(
        "Entries printed by a report run, in mnemonic order, one keyset page at a time (the preview "
        "loads further pages as the reader scrolls). Detail format of facility-scoped dictionaries "
        "includes each entry's facility names."
    ),
    response_description="A page of report rows.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_report_rows(
    slug: str = SlugPath,
    run_id: int = Path(ge=1, description="Report run id."),
    cursor: str | None = Query(default=None, max_length=400, description="Opaque `next_cursor` of the previous page."),
    limit: int = Query(default=50, ge=1, le=200, description="Rows per page (default 50, max 200)."),
    db: Session = DbSession,
) -> ReportRowPage:
    dictionary = svc.get_dictionary(db, slug)
    run = reports.get_run(db, dictionary, run_id)
    rows, next_cursor = reports.report_rows(db, dictionary, run, cursor, limit)
    return ReportRowPage.model_validate({"items": rows, "next_cursor": next_cursor})
