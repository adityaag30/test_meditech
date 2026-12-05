"""An account's abstract: read every section, save the sections a screen changed (codes are validated
against the dictionaries, names resolved), and log each change as an ABS inquiry transaction."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.models.abstract import AbsInquiryTransaction, AbstractCode, AccountAbstract
from app.models.dictionary import Dictionary, DictionaryEntry
from app.models.patient import Account
from app.models.reference import StaffUser
from app.schemas.abstract import (
    AbstractOut,
    AbstractUpdate,
    CodedName,
    DiagnosisIn,
    DiagnosisOut,
    HcpcsIn,
    HcpcsOut,
    ProjectIn,
    ProjectOut,
    ProviderRef,
    ProvidersIn,
    ProvidersOut,
    ReasonForVisitDxIn,
    ReasonForVisitDxOut,
)
from app.services.dictionary_service import utcnow

SOURCE_SCREENS = {"rfv": "Enter/Edit Diagnoses", "dx": "Enter/Edit Diagnoses", "hcpcs": "Enter/Edit HCPCS/CPTs"}
PROCEDURE = "ABS.PAT.edit"


@dataclass
class Entry:
    mnemonic: str
    name: str
    category: str
    attributes: dict[str, Any]


def current_user_id() -> int:
    return int(settings.current_user_id)


def get_account(db: Session, account_number: str) -> Account:
    acct = db.scalars(
        select(Account).options(joinedload(Account.patient)).where(Account.account_number == account_number.upper())
    ).first()
    if acct is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Account not found")
    return acct


def entries(db: Session, slug: str, mnemonics: set[str], version: str = "") -> dict[str, Entry]:
    """Dictionary entries by mnemonic (one indexed IN query)."""
    if not mnemonics:
        return {}
    rows = db.execute(
        select(DictionaryEntry.mnemonic, DictionaryEntry.name, DictionaryEntry.category, DictionaryEntry.attributes)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug, DictionaryEntry.version == version, DictionaryEntry.mnemonic.in_(mnemonics))
    )
    return {m: Entry(m, n, c, a or {}) for m, n, c, a in rows}


def _require(db: Session, slug: str, label: str, mnemonics: set[str], version: str = "") -> dict[str, Entry]:
    found = entries(db, slug, mnemonics, version)
    missing = sorted(mnemonics - found.keys())
    if missing:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{label} not found: {', '.join(missing)}")
    return found


def _user_names(db: Session, ids: set[int]) -> dict[int, str]:
    if not ids:
        return {}
    return {i: n for i, n in db.execute(select(StaffUser.id, StaffUser.name).where(StaffUser.id.in_(ids)))}


def _abstract(db: Session, acct: Account) -> AccountAbstract | None:
    return db.scalars(select(AccountAbstract).where(AccountAbstract.account_id == acct.id)).first()


def _codes(db: Session, acct: Account) -> list[AbstractCode]:
    # Bounded per account (AbstractUpdate caps each kind at MAX_CODES rows).
    return list(
        db.scalars(
            select(AbstractCode).where(AbstractCode.account_id == acct.id).order_by(AbstractCode.kind, AbstractCode.seq)
        )
    )


def _provider_ref(e: Entry | None) -> ProviderRef | None:
    if e is None:
        return None
    return ProviderRef(
        mnemonic=e.mnemonic,
        name=e.name,
        specialty=str(e.attributes.get("specialty", "")),
        provider_type=str(e.attributes.get("type", "")),
    )


def _named(found: dict[str, Entry], mnemonics: list[str]) -> list[CodedName]:
    return [CodedName(mnemonic=m, name=found[m].name if m in found else "") for m in mnemonics]


def read_abstract(db: Session, account_number: str) -> AbstractOut:
    acct = get_account(db, account_number)
    ab = _abstract(db, acct)
    codes = _codes(db, acct)
    drg_version = ab.drg_version if ab else "43.1"
    hcpcs_version = ab.hcpcs_version if ab else "20260101"
    rfv = [c for c in codes if c.kind == "rfv"]
    dx = sorted((c for c in codes if c.kind == "dx"), key=lambda c: (c.code_date or date.min, c.seq))
    hcpcs = [c for c in codes if c.kind == "hcpcs"]

    providers_needed: set[str] = set()
    for c in hcpcs:
        providers_needed.update(c.surgeons, c.anesthetists)
    if ab:
        providers_needed.update(
            m
            for m in [ab.primary_care_provider, ab.attending_provider, ab.family_provider, ab.referring_provider]
            if m
        )
        providers_needed.update(ab.other_providers)
    provs = entries(db, "mis-provider", providers_needed)
    mods = entries(db, "hcpcs-cpt-modifier", {m for c in hcpcs for m in c.modifiers})
    cats = entries(db, "charge-category", {c.subcategory for c in hcpcs if c.subcategory})
    anes = entries(db, "anesthesia-type", {m for c in hcpcs for m in c.anesthesia})
    levels = entries(db, "hcpcs-cpt", {c.code for c in hcpcs}, hcpcs_version)
    projects = entries(db, "project", {p["mnemonic"] for p in ab.projects} if ab else set())
    studies = entries(db, "special-study", set(ab.special_studies) if ab else set())
    user_ids = {i for i in [ab.last_user_id, ab.studies_edited_by_id] if i} if ab else set()
    if ab:
        for p in ab.projects:
            user_ids.update(i for i in [p.get("assigned_by_id"), p.get("last_edited_by_id")] if i)
    users = _user_names(db, user_ids)

    def project_out(p: dict[str, Any]) -> ProjectOut:
        e = projects.get(p["mnemonic"])
        edited = p.get("last_edit_at")
        return ProjectOut(
            mnemonic=p["mnemonic"],
            name=e.name if e else p["mnemonic"],
            assigned_by=users.get(p.get("assigned_by_id") or 0, ""),
            last_edited_by=users.get(p.get("last_edited_by_id") or 0, ""),
            last_edit_at=datetime.fromisoformat(edited) if edited else None,
            comments=list(p.get("comments", [])),
        )

    return AbstractOut(
        account_number=acct.account_number,
        reason_for_visit=ab.reason_for_visit if ab else "",
        drg_version=drg_version,
        code_set="ICD10",
        hcpcs_version=hcpcs_version,
        reason_for_visit_dx=[
            ReasonForVisitDxOut(
                num=i + 1, code=c.code, name=c.name, alt=c.alt, admit=c.admit, visit=c.visit, add=c.add,
                effective_date=c.code_date, source=c.source,
            )
            for i, c in enumerate(rfv)
        ],
        diagnoses=[
            DiagnosisOut(num=i + 1, code=c.code, name=c.name, effective_date=c.code_date or acct.admit_at.date(), alt=c.alt)
            for i, c in enumerate(dx)
        ],
        hcpcs=[
            HcpcsOut(
                num=i + 1,
                service_date=c.code_date or acct.admit_at.date(),
                code=c.code,
                name=c.name,
                level=levels[c.code].category if c.code in levels else "",
                quantity=c.quantity or 1,
                subcategory=CodedName(mnemonic=c.subcategory, name=cats[c.subcategory].name if c.subcategory in cats else "")
                if c.subcategory
                else None,
                asa_code=c.asa_code,
                asc_group=str(levels[c.code].attributes.get("asc_group", "")) if c.code in levels else "",
                modifiers=_named(mods, c.modifiers),
                surgeons=_named(provs, c.surgeons),
                anesthesia=_named(anes, c.anesthesia),
                anesthetists=_named(provs, c.anesthetists),
                source=c.source,
            )
            for i, c in enumerate(hcpcs)
        ],
        providers=ProvidersOut(
            primary_care=_provider_ref(provs.get(ab.primary_care_provider)) if ab else None,
            attending=_provider_ref(provs.get(ab.attending_provider)) if ab else None,
            family=_provider_ref(provs.get(ab.family_provider)) if ab else None,
            referring=_provider_ref(provs.get(ab.referring_provider)) if ab else None,
            other=[r for r in (_provider_ref(provs.get(m)) for m in (ab.other_providers if ab else [])) if r],
        ),
        projects=[project_out(p) for p in ab.projects] if ab else [],
        special_studies=_named(studies, ab.special_studies) if ab else [],
        studies_edited_at=ab.studies_edited_at if ab else None,
        studies_edited_by=users.get(ab.studies_edited_by_id or 0, "") if ab else "",
        last_edit_at=ab.last_edit_at if ab else None,
        last_user=users.get(ab.last_user_id or 0, "") if ab else "",
    )


# --- Saving ----------------------------------------------------------------------------------------


class _Log:
    """Collects the transactions of one save."""

    def __init__(self, acct: Account, user_id: int, now: datetime):
        self.acct, self.user_id, self.now = acct, user_id, now
        self.rows: list[AbsInquiryTransaction] = []

    def add(self, field: str, old: str, new: str, source: str) -> None:
        if old == new:
            return
        self.rows.append(
            AbsInquiryTransaction(
                account_id=self.acct.id, txn_at=self.now, txn_type="Edit", field=field[:60],
                from_value=old[:255], to_value=new[:255], user_id=self.user_id, source=source, procedure=PROCEDURE,
            )
        )


def _summary(c: AbstractCode) -> str:
    if c.kind == "hcpcs":
        mods = "-".join(c.modifiers)
        return f"{c.code}{'-' + mods if mods else ''} x{c.quantity or 1}"
    return c.code


def _replace(
    db: Session, acct: Account, kind: str, label: str, old: list[AbstractCode], new: list[AbstractCode], log: _Log
) -> None:
    for i in range(max(len(old), len(new))):
        before = _summary(old[i]) if i < len(old) else ""
        after = _summary(new[i]) if i < len(new) else ""
        log.add(f"{label} {i + 1}", before, after, SOURCE_SCREENS[kind])
    for c in old:
        db.delete(c)
    db.flush()
    for c in new:
        db.add(c)


def _code(acct: Account, kind: str, seq: int, now: datetime, **values: Any) -> AbstractCode:
    return AbstractCode(account_id=acct.id, kind=kind, seq=seq, created_at=now, updated_at=now, **values)


def _rfv_rows(db: Session, acct: Account, ab: AccountAbstract, rows: list[ReasonForVisitDxIn], now: datetime) -> list[AbstractCode]:
    found = _require(db, "icd-diagnosis", "ICD Diagnosis", {r.code.upper() for r in rows}, ab.drg_version)
    return [
        _code(
            acct, "rfv", i + 1, now, code=r.code.upper(), name=found[r.code.upper()].name, code_date=acct.admit_at.date(),
            alt=r.alt, admit=r.admit, visit=r.visit, add=r.add,
        )
        for i, r in enumerate(rows)
    ]


def _dx_rows(db: Session, acct: Account, ab: AccountAbstract, rows: list[DiagnosisIn], now: datetime) -> list[AbstractCode]:
    found = _require(db, "icd-diagnosis", "ICD Diagnosis", {r.code.upper() for r in rows}, ab.drg_version)
    return [
        _code(acct, "dx", i + 1, now, code=r.code.upper(), name=found[r.code.upper()].name, code_date=r.effective_date, alt=r.alt)
        for i, r in enumerate(rows)
    ]


def _hcpcs_rows(db: Session, acct: Account, ab: AccountAbstract, rows: list[HcpcsIn], now: datetime) -> list[AbstractCode]:
    codes = _require(db, "hcpcs-cpt", "HCPCS/CPT", {r.code.upper() for r in rows}, ab.hcpcs_version)
    _require(db, "hcpcs-cpt-modifier", "HCPCS/CPT Modifier", {m.upper() for r in rows for m in r.modifiers})
    _require(db, "charge-category", "Charge Category", {r.subcategory for r in rows if r.subcategory})
    _require(db, "anesthesia-type", "Anesthesia Type", {m for r in rows for m in r.anesthesia})
    _require(db, "mis-provider", "MIS Provider", {m for r in rows for m in [*r.surgeons, *r.anesthetists]})
    return [
        _code(
            acct, "hcpcs", i + 1, now, code=r.code.upper(), name=codes[r.code.upper()].name, code_date=r.service_date,
            quantity=r.quantity, subcategory=r.subcategory, asa_code=r.asa_code,
            modifiers=[m.upper() for m in r.modifiers], surgeons=r.surgeons, anesthesia=r.anesthesia,
            anesthetists=r.anesthetists,
        )
        for i, r in enumerate(rows)
    ]


def _save_providers(db: Session, ab: AccountAbstract, p: ProvidersIn, log: _Log) -> None:
    fields = {
        "primary_care_provider": ("Primary Care Provider", p.primary_care),
        "attending_provider": ("Attending Provider", p.attending),
        "family_provider": ("Family Provider", p.family),
        "referring_provider": ("Referring Provider", p.referring),
    }
    _require(db, "mis-provider", "MIS Provider", {v for _, v in fields.values() if v} | set(p.other))
    for attr, (label, value) in fields.items():
        log.add(label, getattr(ab, attr), value, "Edit Abstract")
        setattr(ab, attr, value)
    log.add("Other Providers", ", ".join(ab.other_providers), ", ".join(p.other), "Edit Abstract")
    ab.other_providers = list(p.other)


def _save_projects(db: Session, ab: AccountAbstract, projects: list[ProjectIn], log: _Log) -> None:
    _require(db, "project", "Project", {p.mnemonic for p in projects})
    old = {p["mnemonic"]: p for p in ab.projects}
    saved: list[dict[str, Any]] = []
    for p in projects:
        prev = old.get(p.mnemonic)
        comments = [c[:80] for c in p.comments]
        row: dict[str, Any] = dict(prev) if prev else {"mnemonic": p.mnemonic, "assigned_by_id": log.user_id, "comments": []}
        if prev is None:
            log.add("Project", "", p.mnemonic, "Projects")
        if comments != row.get("comments", []):
            row.update(comments=comments, last_edited_by_id=log.user_id, last_edit_at=log.now.isoformat())
            log.add(f"Project {p.mnemonic} Comments", " ".join(row.get("comments", []) if prev else []), " ".join(comments), "Projects")
        saved.append(row)
    for m in old.keys() - {p.mnemonic for p in projects}:
        log.add("Project", m, "", "Projects")
    ab.projects = saved


def save_abstract(db: Session, account_number: str, body: AbstractUpdate) -> AbstractOut:
    acct = get_account(db, account_number)
    now = utcnow()
    user_id = current_user_id()
    log = _Log(acct, user_id, now)
    ab = _abstract(db, acct)
    if ab is None:
        ab = AccountAbstract(
            account_id=acct.id, reason_for_visit="", drg_version="43.1", hcpcs_version="20260101",
            primary_care_provider="", attending_provider="", family_provider="", referring_provider="",
            other_providers=[], projects=[], special_studies=[], created_at=now, updated_at=now,
        )
        db.add(ab)
        db.flush()
    try:
        existing = _codes(db, acct)
        by_kind = {k: [c for c in existing if c.kind == k] for k in ("rfv", "dx", "hcpcs")}
        if body.reason_for_visit is not None:
            text = body.reason_for_visit.strip().upper()
            log.add("Reason For Visit", ab.reason_for_visit, text, SOURCE_SCREENS["rfv"])
            ab.reason_for_visit = text
        if body.reason_for_visit_dx is not None:
            new = _rfv_rows(db, acct, ab, body.reason_for_visit_dx, now)
            _replace(db, acct, "rfv", "Reason For Visit Dx", by_kind["rfv"], new, log)
        if body.diagnoses is not None:
            new = _dx_rows(db, acct, ab, body.diagnoses, now)
            _replace(db, acct, "dx", "Diagnosis", by_kind["dx"], new, log)
        if body.hcpcs is not None:
            new = _hcpcs_rows(db, acct, ab, body.hcpcs, now)
            _replace(db, acct, "hcpcs", "HCPCS/CPT", by_kind["hcpcs"], new, log)
        if body.providers is not None:
            _save_providers(db, ab, body.providers, log)
        if body.projects is not None:
            _save_projects(db, ab, body.projects, log)
        if body.special_studies is not None:
            _require(db, "special-study", "Special Study", set(body.special_studies))
            log.add("Special Studies", ", ".join(ab.special_studies), ", ".join(body.special_studies), "Special Studies")
            if body.special_studies != ab.special_studies:
                ab.special_studies = list(body.special_studies)
                ab.studies_edited_at, ab.studies_edited_by_id = now, user_id
        ab.last_edit_at, ab.last_user_id, ab.updated_at = now, user_id, now
        db.add_all(log.rows)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return read_abstract(db, account_number)
