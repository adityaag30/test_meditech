"""Generic dictionary entries: lookup paging, record detail, Edit-mode save, history, status."""

from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import Any, Literal

from fastapi import HTTPException, status
from sqlalchemy import Select, delete, literal, select, tuple_
from sqlalchemy.orm import Session, selectinload

from app.models import (
    Dictionary,
    DictionaryEntry,
    DictionaryEntryFacility,
    DictionaryEntryHistory,
    DictionaryEntryWord,
    DictionaryQueueStatus,
)
from app.services.keyset import decode_cursor, encode_cursor, normalize, prefix_upper_bound
from app.services.reference_service import (
    LookupSort,
    current_grouper_version,
    current_user,
    grouper_version_by_mnemonic,
    lookup_grouper_versions,
)

EntrySort = Literal["identifier", "mnemonic", "name", "any_word", "category"]
EntryStatus = Literal["active", "inactive", "both"]

_WORD_RE = re.compile(r"[A-Z0-9]+")


def utcnow() -> datetime:
    """Naive UTC timestamp (the DB stores UTC)."""
    return datetime.now(UTC).replace(tzinfo=None)


def get_dictionary(db: Session, slug: str) -> Dictionary:
    dictionary = db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
    if dictionary is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Dictionary {slug} not found")
    return dictionary


def resolve_version(db: Session, dictionary: Dictionary, version: str | None) -> str:
    """Stored version key: "" for unversioned dictionaries, else the requested or current version."""
    if not dictionary.versioned:
        return ""
    if dictionary.version_dictionary:
        return _resolve_dictionary_version(db, dictionary.version_dictionary, version)
    if version:
        return grouper_version_by_mnemonic(db, version).mnemonic
    current = current_grouper_version(db)
    if current is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No grouper version is in effect")
    return current.mnemonic


def _version_entries(slug: str) -> Select[tuple[DictionaryEntry]]:
    return (
        select(DictionaryEntry)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug, DictionaryEntry.version == "")
    )


def _resolve_dictionary_version(db: Session, version_slug: str, version: str | None) -> str:
    """A version that is an entry of the version dictionary; by default the latest one in effect."""
    if version:
        found = db.scalars(
            _version_entries(version_slug).where(DictionaryEntry.search_mnemonic == normalize(version))
        ).first()
        if found is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"Version {version} not found")
        return found.mnemonic
    today = datetime.now().date().isoformat()
    in_effect = [
        v for v in db.scalars(_version_entries(version_slug)) if str(v.attributes.get("effective_date") or "") <= today
    ]
    if not in_effect:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No version is in effect")
    return max(in_effect, key=lambda v: str(v.attributes.get("effective_date"))).mnemonic


def dictionary_versions(db: Session, dictionary: Dictionary, search: str, sort: LookupSort) -> list[dict[str, Any]]:
    """Rows of a dictionary's Version lookup (bounded: one row per code-set release)."""
    if not dictionary.versioned:
        return []
    if not dictionary.version_dictionary:
        return [
            {"id": v.id, "mnemonic": v.mnemonic, "name": v.name, "code_set": v.code_set, "effective_date": v.effective_date}
            for v in lookup_grouper_versions(db, search, sort)
        ]
    stmt = _version_entries(dictionary.version_dictionary)
    needle = normalize(search)
    if needle:
        col = DictionaryEntry.search_name if sort == "name" else DictionaryEntry.search_mnemonic
        stmt = stmt.where(col >= needle, col < prefix_upper_bound(needle))
    order = {"identifier": DictionaryEntry.id, "name": DictionaryEntry.search_name}.get(sort, DictionaryEntry.sort_mnemonic)
    rows = db.scalars(stmt.order_by(order, DictionaryEntry.id))
    return [
        {
            "id": e.id,
            "mnemonic": e.mnemonic,
            "name": e.name,
            "code_set": str(e.attributes.get("code_set") or ""),
            "effective_date": e.attributes.get("effective_date"),
        }
        for e in rows
    ]


def index_words(db: Session, entry: DictionaryEntry) -> None:
    """(Re)build the Any Word index rows of one entry."""
    db.execute(delete(DictionaryEntryWord).where(DictionaryEntryWord.entry_id == entry.id))
    for word in sorted(set(_WORD_RE.findall(entry.name.upper()))):
        db.add(
            DictionaryEntryWord(
                entry_id=entry.id, word=word[:60], dictionary_id=entry.dictionary_id, version=entry.version
            )
        )


def lookup_entries(
    db: Session,
    dictionary: Dictionary,
    version: str,
    search: str,
    sort: EntrySort,
    entry_status: EntryStatus,
    cursor: str | None,
    limit: int,
    category: str | None = None,
) -> tuple[list[DictionaryEntry], str | None]:
    """One keyset page of entries. Every predicate is an equality or an indexed prefix range."""
    stmt: Select[tuple[DictionaryEntry]] = select(DictionaryEntry).where(
        DictionaryEntry.dictionary_id == dictionary.id, DictionaryEntry.version == version
    )
    if category:
        stmt = stmt.where(DictionaryEntry.category == category)
    if entry_status != "both":
        stmt = stmt.where(DictionaryEntry.active.is_(entry_status == "active"))
    needle = normalize(search)
    if sort == "any_word":
        words = select(DictionaryEntryWord.entry_id).where(
            DictionaryEntryWord.dictionary_id == dictionary.id, DictionaryEntryWord.version == version
        )
        if needle:
            first = needle.split()[0]
            words = words.where(
                DictionaryEntryWord.word >= first, DictionaryEntryWord.word < prefix_upper_bound(first)
            )
            stmt = stmt.where(DictionaryEntry.id.in_(words))
        sort_col = DictionaryEntry.search_name
    elif sort == "name":
        sort_col = DictionaryEntry.search_name
    else:
        sort_col = DictionaryEntry.sort_mnemonic
    if needle and sort in ("mnemonic", "name", "identifier"):
        col = DictionaryEntry.search_name if sort == "name" else DictionaryEntry.search_mnemonic
        stmt = stmt.where(col >= needle, col < prefix_upper_bound(needle))
    typed = search.strip()
    if typed and sort == "category":
        # Categories keep their stored case ("List"), so the typed prefix is matched as entered.
        stmt = stmt.where(DictionaryEntry.category >= typed, DictionaryEntry.category < prefix_upper_bound(typed))

    if sort == "category":
        # Rides ix_dictionary_entries_category_key (category, sort_mnemonic, id).
        after = decode_cursor(cursor, 3)
        if after:
            stmt = stmt.where(
                tuple_(DictionaryEntry.category, DictionaryEntry.sort_mnemonic, DictionaryEntry.id)
                > tuple_(after[0], after[1], after[2])
            )
        stmt = stmt.order_by(DictionaryEntry.category, DictionaryEntry.sort_mnemonic, DictionaryEntry.id)
    elif sort == "identifier":
        after = decode_cursor(cursor, 1)
        if after:
            stmt = stmt.where(DictionaryEntry.id > after[0])
        stmt = stmt.order_by(DictionaryEntry.id)
    else:
        after = decode_cursor(cursor, 2)
        if after:
            stmt = stmt.where(tuple_(sort_col, DictionaryEntry.id) > tuple_(after[0], after[1]))
        stmt = stmt.order_by(sort_col, DictionaryEntry.id)

    rows = list(db.scalars(stmt.limit(limit + 1)))
    has_more = len(rows) > limit
    rows = rows[:limit]
    if not (has_more and rows):
        return rows, None
    last = rows[-1]
    if sort == "identifier":
        return rows, encode_cursor([last.id])
    if sort == "category":
        return rows, encode_cursor([last.category, last.sort_mnemonic, last.id])
    key = last.sort_mnemonic if sort_col is DictionaryEntry.sort_mnemonic else last.search_name
    return rows, encode_cursor([key, last.id])


def get_entry(db: Session, dictionary: Dictionary, version: str, mnemonic: str) -> DictionaryEntry:
    stmt = (
        select(DictionaryEntry)
        .where(
            DictionaryEntry.dictionary_id == dictionary.id,
            DictionaryEntry.version == version,
            DictionaryEntry.search_mnemonic == normalize(mnemonic),
        )
        .options(selectinload(DictionaryEntry.facilities).selectinload(DictionaryEntryFacility.facility))
    )
    entry = db.scalars(stmt).first()
    if entry is None:
        label = f"{mnemonic} (version {version})" if version else mnemonic
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{dictionary.key_label} {label} not found")
    return entry


def entry_detail(dictionary: Dictionary, entry: DictionaryEntry) -> dict[str, Any]:
    return {
        "id": entry.id,
        "dictionary": dictionary.slug,
        "version": entry.version or None,
        "mnemonic": entry.mnemonic,
        "active": entry.active,
        "name": entry.name,
        "category": entry.category,
        "source": entry.source,
        "attributes": entry.attributes,
        "facilities": [{"mnemonic": f.facility.mnemonic, "name": f.facility.name} for f in entry.facilities],
        "last_edited_at": entry.last_edited_at,
    }


def update_entry(
    db: Session,
    dictionary: Dictionary,
    entry: DictionaryEntry,
    active: bool | None,
    name: str | None,
    attributes: dict[str, Any] | None,
) -> DictionaryEntry:
    """Edit-mode save: the entry change and its history row commit as one transaction."""
    if not dictionary.editable:
        raise HTTPException(status.HTTP_409_CONFLICT, f"{dictionary.title} entries cannot be edited")
    changed: dict[str, Any] = {}
    if active is not None and active != entry.active:
        entry.active = active
        changed["active"] = active
    if name is not None and name.strip() and name.strip() != entry.name:
        entry.name = name.strip()
        entry.search_name = normalize(entry.name)
        changed["name"] = entry.name
    if attributes:
        merged = dict(entry.attributes)
        for key, value in attributes.items():
            if merged.get(key) != value:
                merged[key] = value
                changed[key] = value
        entry.attributes = merged
    if not changed:
        return entry
    # A customer edit of a vendor-supplied (Standard) entry marks it Modified.
    if entry.source == "Standard":
        entry.source = "Modified"
        changed["source"] = "Modified"
    user = current_user(db)
    now = utcnow()
    try:
        entry.last_edited_at = now
        entry.updated_at = now
        if "name" in changed:
            db.flush()
            index_words(db, entry)
        db.add(
            DictionaryEntryHistory(
                entry_id=entry.id,
                occurred_at=now,
                action="edit",
                record="Main",
                user_id=user.id,
                client=user.default_device,
                changed_fields=changed,
            )
        )
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(entry)
    return entry


def entry_history(
    db: Session, entry: DictionaryEntry, record: str | None, cursor: str | None, limit: int
) -> tuple[list[DictionaryEntryHistory], str | None]:
    """History rows of one entry, newest first, keyset-paged on (occurred_at, id)."""
    stmt = (
        select(DictionaryEntryHistory)
        .where(DictionaryEntryHistory.entry_id == entry.id)
        .options(selectinload(DictionaryEntryHistory.user))
    )
    if record:
        stmt = stmt.where(DictionaryEntryHistory.record == record)
    after = decode_cursor(cursor, 2)
    if after:
        stmt = stmt.where(
            tuple_(DictionaryEntryHistory.occurred_at, DictionaryEntryHistory.id)
            < tuple_(literal(datetime.fromisoformat(after[0])), literal(after[1]))
        )
    stmt = stmt.order_by(DictionaryEntryHistory.occurred_at.desc(), DictionaryEntryHistory.id.desc())
    rows = list(db.scalars(stmt.limit(limit + 1)))
    has_more = len(rows) > limit
    rows = rows[:limit]
    if not (has_more and rows):
        return rows, None
    return rows, encode_cursor([rows[-1].occurred_at.isoformat(), rows[-1].id])


def system_status(db: Session, dictionary: Dictionary) -> dict[str, Any]:
    queues = db.scalars(select(DictionaryQueueStatus).order_by(DictionaryQueueStatus.position))
    return {
        "queues": [
            {
                "queue": q.queue,
                "pending_transactions": q.pending_transactions,
                "last_sequence": q.last_sequence,
                "last_dictionary": q.last_dictionary,
                "last_mnemonic": q.last_mnemonic,
            }
            for q in queues
        ],
        "pending_transactions": [],
        "custom_flags": [],
        "edit_controls": dictionary.edit_controls,
    }
