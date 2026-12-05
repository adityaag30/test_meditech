"""Lookups over the bounded reference catalogs (small: returned whole, never paged)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from typing import Literal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Dictionary, DictionaryEntry, Facility, StaffUser

LookupSort = Literal["identifier", "mnemonic", "name"]

# The Grouper Version Dictionary: the one record of each grouper / code-set version. Grouper data
# (CC lists, GEMs, loads, test cases) references its entries by id.
GROUPER_VERSION_DICTIONARY = "grouper-version"


@dataclass(frozen=True)
class GrouperVersion:
    """A Grouper Version Dictionary entry, with its typed fields."""

    id: int
    mnemonic: str
    name: str
    code_set: str
    effective_date: date
    # Product Mnemonic order: newest year first, each base version before its ".1" update.
    sort_mnemonic: str

    @classmethod
    def from_entry(cls, entry: DictionaryEntry) -> GrouperVersion:
        attrs = entry.attributes
        return cls(
            id=entry.id,
            mnemonic=entry.mnemonic,
            name=entry.name,
            code_set=str(attrs.get("code_set") or ""),
            effective_date=date.fromisoformat(str(attrs["effective_date"])),
            sort_mnemonic=entry.sort_mnemonic,
        )


def grouper_versions(db: Session) -> list[GrouperVersion]:
    """Every grouper version, oldest effective date first (bounded: one per code-set release)."""
    stmt = (
        select(DictionaryEntry)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == GROUPER_VERSION_DICTIONARY, DictionaryEntry.version == "")
    )
    rows = [GrouperVersion.from_entry(e) for e in db.scalars(stmt) if e.attributes.get("effective_date")]
    return sorted(rows, key=lambda v: (v.effective_date, v.id))


def grouper_version_by_id(db: Session, version_id: int) -> GrouperVersion | None:
    return next((v for v in grouper_versions(db) if v.id == version_id), None)


def grouper_version_on(db: Session, day: date) -> GrouperVersion | None:
    """Version with the latest effective date that is not after the day."""
    in_effect = [v for v in grouper_versions(db) if v.effective_date <= day]
    return in_effect[-1] if in_effect else None


def current_user(db: Session) -> StaffUser:
    """The signed-on user (`current_user_id` in config)."""
    user = db.get(StaffUser, int(settings.current_user_id))
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Signed-on user not found")
    return user


def today() -> date:
    return datetime.now().date()


def current_grouper_version(db: Session) -> GrouperVersion | None:
    """Version with the latest effective date that is not after today."""
    return grouper_version_on(db, today())


def find_grouper_version(db: Session, mnemonic: str) -> GrouperVersion | None:
    return next((v for v in grouper_versions(db) if v.mnemonic == mnemonic), None)


def grouper_version_by_mnemonic(db: Session, mnemonic: str) -> GrouperVersion:
    version = find_grouper_version(db, mnemonic)
    if version is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Version {mnemonic} not found")
    return version


def _version_key(v: GrouperVersion, sort: LookupSort) -> tuple[object, ...]:
    if sort == "identifier":
        return (v.id,)
    if sort == "name":
        return (v.name,)
    return (v.sort_mnemonic, v.id)


def lookup_grouper_versions(db: Session, search: str, sort: LookupSort) -> list[GrouperVersion]:
    rows = grouper_versions(db)
    if search:
        needle = search.upper()
        rows = [v for v in rows if (v.name if sort == "name" else v.mnemonic).upper().startswith(needle)]
    return sorted(rows, key=lambda v: _version_key(v, sort))


def lookup_facilities(db: Session, search: str, sort: LookupSort) -> list[Facility]:
    rows = list(db.scalars(select(Facility)))
    if search:
        needle = search.upper()
        rows = [f for f in rows if (f.name if sort == "name" else f.mnemonic).upper().startswith(needle)]
    key = {"identifier": lambda f: (f.id,), "mnemonic": lambda f: (f.mnemonic,), "name": lambda f: (f.name,)}[sort]
    return sorted(rows, key=key)


def lookup_staff(db: Session, search: str, sort: LookupSort, providers_only: bool) -> list[StaffUser]:
    """Person Lookup over the bounded staff catalog (prefix match on the sort key)."""
    stmt = select(StaffUser)
    if providers_only:
        stmt = stmt.where(StaffUser.is_provider.is_(True))
    rows = list(db.scalars(stmt))
    if search:
        needle = search.upper()
        rows = [u for u in rows if (u.name if sort == "name" else u.mnemonic).upper().startswith(needle)]
    key = {"identifier": lambda u: (u.id,), "mnemonic": lambda u: (u.mnemonic,), "name": lambda u: (u.name.upper(),)}
    return sorted(rows, key=key.get(sort, key["name"]))
