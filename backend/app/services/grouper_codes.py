"""Batched reads of grouper code-set entries (ICD diagnoses / procedures, DRGs, MDCs) of one
grouper version, shared by the grouper inquiries and the test patient grouper."""

from __future__ import annotations

from collections.abc import Iterable

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import CcDiagnosis, CcExclusion, Dictionary, DictionaryEntry
from app.services.keyset import normalize
from app.services.reference_service import GrouperVersion


def entries_by_code(db: Session, slug: str, version: str, codes: Iterable[str]) -> dict[str, DictionaryEntry]:
    """Entries of a dictionary version keyed by their normalized mnemonic (one query)."""
    wanted = {normalize(c) for c in codes if c}
    if not wanted:
        return {}
    stmt = (
        select(DictionaryEntry)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug, DictionaryEntry.version == version, DictionaryEntry.search_mnemonic.in_(wanted))
    )
    return {e.search_mnemonic: e for e in db.scalars(stmt)}


def cc_by_code(db: Session, version: GrouperVersion, codes: Iterable[str]) -> dict[str, CcDiagnosis]:
    wanted = {normalize(c) for c in codes if c}
    if not wanted:
        return {}
    stmt = select(CcDiagnosis).where(CcDiagnosis.grouper_version_id == version.id, CcDiagnosis.code.in_(wanted))
    return {c.code: c for c in db.scalars(stmt)}


def excluded_codes(db: Session, version: GrouperVersion, pdx_group: int, codes: Iterable[str]) -> set[str]:
    """Which of `codes` are excluded as a CC for principal diagnoses of `pdx_group`."""
    wanted = {normalize(c) for c in codes if c}
    if not wanted:
        return set()
    stmt = select(CcExclusion.code).where(
        CcExclusion.grouper_version_id == version.id, CcExclusion.pdx_group == pdx_group, CcExclusion.code.in_(wanted)
    )
    return set(db.scalars(stmt))
