"""Seed the coder desktop's abstract data (idempotent):

- lookup-only dictionaries the abstract screens pick from (Charge Category, Anesthesia Type, MIS Provider,
  Reason For Visit), upserted by mnemonic;
- the recorded account's abstract (`V00000001651`: Reason for Visit VALIDATION, A00.0 / A00.1 reason-for-visit
  diagnoses, A01.09 … A01.02 diagnoses on 07/07/26) and abstracts for a deterministic share of the other
  coded accounts, with the transactions that wrote them and some coding tasks.

Accounts that already have an abstract row are left alone, so edits made in the app survive a re-seed.
"""

from __future__ import annotations

import random
from datetime import date, datetime, timedelta
from typing import Any

from app.models.abstract import AbsInquiryTransaction, AbstractCode, AccountAbstract, CodingTask
from app.models.dictionary import Dictionary, DictionaryEntry
from app.models.patient import Account
from app.models.reference import StaffUser
from app.services.dictionary_service import index_words
from app.services.keyset import mnemonic_sort_key, normalize
from sqlalchemy import select
from sqlalchemy.orm import Session

STAMP = datetime(2026, 3, 26, 10, 18)

# slug -> (title, key label, lookup title)
LOOKUP_DICTIONARIES = {
    "charge-category": ("Charge Category Dictionary", "Subcategory", "Charge Category Lookup"),
    "anesthesia-type": ("Anesthesia Type Dictionary", "Mnemonic", "Anesthesia Type Lookup"),
    "mis-provider": ("MIS Provider Dictionary", "Mnemonic", "MIS Provider Lookup"),
    "reason-for-visit": ("Reason For Visit Dictionary", "Mnemonic", "Reason For Visit Lookup"),
}

CHARGE_CATEGORIES = [
    ("0250", "Pharmacy"), ("0251", "Drugs/Generic"), ("0252", "Drugs/Nongeneric"), ("0253", "Drugs/Takehome"),
    ("0254", "Drugs/Incident ODx"), ("0255", "Drugs/Incident Rad"), ("0256", "Drugs/Experimt"),
    ("0257", "Drugs/Nonpscrpt"), ("0258", "IV Solutions"), ("0259", "Drugs/Other"), ("0260", "IV Therapy"),
    ("0261", "IV Ther/Infsn Pump"), ("0262", "IV Ther/Pharm Svc"), ("0263", "IV Ther/Drug/Supply/Del"),
    ("0264", "IV Ther/Supplies"), ("0269", "IV Therapy/Other"), ("0270", "Med-Sur Supplies"),
    ("0271", "Non-Ster Supply"), ("0272", "Sterile Supply"), ("0273", "Takehome Supply"),
    ("0300", "Lab"), ("0301", "Lab/Chemistry"), ("0305", "Lab/Hematology"), ("0320", "DX X-Ray"),
    ("0360", "OR Services"), ("0370", "Anesthesia"), ("0450", "Emerg Room"), ("0510", "Clinic"),
    ("0636", "Drugs/Detail Code"), ("0730", "EKG/ECG"),
]

ANESTHESIA_TYPES = [
    ("GENEPI", "Combined General/Epi"), ("GENREG", "Combined General/Reg"), ("GENSPI", "Combined General/Spinal"),
    ("SPIEPI", "Combined Spinal/Epi"), ("SPIMAC", "Combined Spinal/MAC"), ("SPIREG", "Combined Spinal/Reg"),
    ("EPI", "Epidural"), ("GEN", "General"), ("LOCAL", "Local"), ("MOD", "Moderate Sedation"),
    ("MAC", "Monitored Anesthesia Care"), ("NONE", "None"), ("PER", "Peribulbar"), ("REG", "Regional"),
    ("SPI", "Spinal"),
]

# Reason-for-visit phrases used at registration (free text is allowed too).
REASONS_FOR_VISIT = [
    ("ABDPAIN", "ABDOMINAL PAIN"), ("CHESTPAIN", "CHEST PAIN"), ("FEVER", "FEVER"), ("LABWORK", "LAB WORK"),
    ("SOB", "SHORTNESS OF BREATH"), ("FALL", "FALL"), ("NAUSEA", "NAUSEA AND VOMITING"), ("RX", "RADIOLOGY EXAM"),
    ("FOLLOWUP", "FOLLOW UP VISIT"), ("SURG", "SCHEDULED SURGERY"),
]

_TYPES = [
    ("Licensed Indep Practitioner", "MEDICAL/SURGICAL", ""), ("Medical Resident", "", ""),
    ("Ambulatory Med Staff", "MEDICAL/SURGICAL", "Yes"), ("Active Medical Staff", "MEDICAL/SURGICAL", "Yes"),
    ("Associate/Affiliate Med Staff", "MEDICAL/SURGICAL", "Yes"), ("Registered Nurse", "", ""),
    ("Advanced Practice Professional", "MEDICAL/SURGICAL", "No"), ("Ambulatory Med Staff", "BEHAVIORAL HEALTH", "Yes"),
    ("Privileges without Membership", "MEDICAL/SURGICAL", "Yes"),
]
_SPECIALTIES = [
    "Internal Medicine", "Hospitalist", "Nephrology", "Associate", "Family Medicine", "Emergency Medicine",
    "General Surgery", "Anesthesiology", "Thoracic Surgery", "Orthopedic Surgery", "Cardiology", "Radiology",
]
_PROVIDER_LAST = [
    "Abernathy", "Achebe", "Adeyemi", "Ahlgren", "Albrecht", "Alcott", "Almeida", "Ambrose", "Ancel", "Andersen",
    "Arkwright", "Ashdown", "Aubert", "Avery", "Ballard", "Barrow", "Beaumont", "Bellamy", "Birchall", "Blackwood",
    "Calloway", "Carmody", "Chandra", "Cortland", "Dalgleish", "Desmarais", "Eastwick", "Ellery", "Fairbanks",
    "Galloway", "Hartigan", "Ingleby", "Jessup", "Kearney", "Lachance", "Merriman", "Navarre", "Okonkwo",
    "Pellegrini", "Quennell",
]
_PROVIDER_FIRST = [
    "Imogen", "Tobias", "Femi", "Lars", "Greta", "Silas", "Ines", "Rowan", "Odile", "Nils", "Hattie", "Bram",
    "Celine", "Wren", "Darius", "Linnea", "Matteo", "Ottilie", "Rafferty", "Saoirse", "Thaddeus", "Ulla",
    "Vikram", "Willa", "Xavi", "Yvette", "Zoltan", "Anouk", "Bertrand", "Clio", "Dashiell", "Elodie", "Fintan",
    "Gisela", "Hamish", "Isadora", "Jules", "Keziah", "Leopold", "Mireille",
]


def _providers() -> list[tuple[str, str, dict[str, Any]]]:
    rng = random.Random(4417)
    rows = [("DRFIRST", "**Corp Use Only**,Dr. First", {"type": "Licensed Indep Practitioner", "service": "",
             "on_staff": "", "specialty": "", "npi": "1234567893", "admit_priv": "Yes", "ordering": "Yes"})]
    for i, (last, first) in enumerate(zip(_PROVIDER_LAST, _PROVIDER_FIRST, strict=True)):
        ptype, service, on_staff = _TYPES[i % len(_TYPES)]
        letters = "".join(rng.choice("ABCDEFGHJKLMNOPQRSTUVWXYZ") for _ in range(3))
        npi = f"1{rng.randint(100000000, 999999999)}"
        rows.append((f"{letters}{rng.randint(1000, 9999)}", f"{last},{first}", {
            "type": ptype, "service": service, "on_staff": on_staff, "specialty": _SPECIALTIES[i % len(_SPECIALTIES)],
            "npi": npi, "admit_priv": "Yes" if on_staff == "Yes" else "", "ordering": "Yes",
        }))
    return rows


def _dictionary(db: Session, slug: str) -> Dictionary:
    d = db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
    if d is None:
        title, key, lookup = LOOKUP_DICTIONARIES[slug]
        d = Dictionary(slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=False, editable=False,
                       has_facilities=False, numeric_keys=slug == "charge-category")
        db.add(d)
        db.flush()
    return d


def _entry(db: Session, d: Dictionary, mnemonic: str, name: str, attributes: dict[str, Any] | None = None) -> None:
    exists = db.scalars(
        select(DictionaryEntry.id).where(DictionaryEntry.dictionary_id == d.id, DictionaryEntry.version == "",
                                         DictionaryEntry.mnemonic == mnemonic)
    ).first()
    if exists is not None:
        return
    e = DictionaryEntry(
        dictionary_id=d.id, version="", mnemonic=mnemonic, search_mnemonic=normalize(mnemonic),
        sort_mnemonic=mnemonic_sort_key(mnemonic, d.numeric_keys), active=True, category="", name=name,
        search_name=normalize(name), source="Customer", attributes=attributes or {}, last_edited_at=STAMP,
        created_at=STAMP, updated_at=STAMP,
    )
    db.add(e)
    db.flush()
    index_words(db, e)


def _seed_lookups(db: Session) -> list[str]:
    cc = _dictionary(db, "charge-category")
    for m, n in CHARGE_CATEGORIES:
        _entry(db, cc, m, n)
    at = _dictionary(db, "anesthesia-type")
    for m, n in ANESTHESIA_TYPES:
        _entry(db, at, m, n)
    rfv = _dictionary(db, "reason-for-visit")
    for m, n in REASONS_FOR_VISIT:
        _entry(db, rfv, m, n)
    mp = _dictionary(db, "mis-provider")
    providers = _providers()
    for m, n, attrs in providers:
        _entry(db, mp, m, n, attrs)
    return [m for m, _, _ in providers[1:]]


def _codes(db: Session, slug: str, version: str) -> list[tuple[str, str, str]]:
    rows = db.execute(
        select(DictionaryEntry.mnemonic, DictionaryEntry.name, DictionaryEntry.category)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug, DictionaryEntry.version == version, DictionaryEntry.active.is_(True))
        .order_by(DictionaryEntry.mnemonic)
    )
    return [(m, n, c) for m, n, c in rows]


def _code(acct: Account, kind: str, seq: int, at: datetime, **values: Any) -> AbstractCode:
    return AbstractCode(account_id=acct.id, kind=kind, seq=seq, created_at=at, updated_at=at, **values)


def _txn(acct: Account, at: datetime, field: str, old: str, new: str, user_id: int, source: str,
         txn_type: str = "Edit") -> AbsInquiryTransaction:
    return AbsInquiryTransaction(account_id=acct.id, txn_at=at, txn_type=txn_type, field=field, from_value=old,
                                 to_value=new, user_id=user_id, source=source, procedure="ABS.PAT.edit")


def _recorded(db: Session, acct: Account, coder_id: int, names: dict[str, str]) -> None:
    at = datetime(2026, 8, 1, 21, 51)
    db.add(AccountAbstract(
        account_id=acct.id, reason_for_visit="VALIDATION", drg_version="43.1", hcpcs_version="20260101",
        primary_care_provider="", attending_provider="", family_provider="", referring_provider="", other_providers=[],
        projects=[], special_studies=[], last_edit_at=at, last_user_id=coder_id, created_at=at, updated_at=at,
    ))
    eff = date(2026, 7, 7)
    rows = [_code(acct, "rfv", i + 1, at, code=c, name=names[c], code_date=eff, visit=True)
            for i, c in enumerate(["A00.0", "A00.1"])]
    rows += [_code(acct, "dx", i + 1, at, code=c, name=names[c], code_date=eff)
             for i, c in enumerate(["A01.09", "A01.05", "A01.04", "A01.03", "A01.02"])]
    db.add_all(rows)
    db.add(_txn(acct, at, "Reason For Visit", "", "VALIDATION", coder_id, "Enter/Edit Diagnoses"))
    for r in rows:
        label = "Reason For Visit Dx" if r.kind == "rfv" else "Diagnosis"
        db.add(_txn(acct, at, f"{label} {r.seq}", "", r.code, coder_id, "Enter/Edit Diagnoses"))


def seed_abstracts(db: Session) -> int:
    providers = _seed_lookups(db)
    coders = [u for u, in db.execute(select(StaffUser.id).where(StaffUser.is_provider.is_(False), StaffUser.id > 4))]
    to_users = [u for u, in db.execute(select(StaffUser.id).where(StaffUser.is_provider.is_(True)))] or coders
    coded = set(db.scalars(select(AccountAbstract.account_id)))
    icd = _codes(db, "icd-diagnosis", "43.1")
    icd_codes = [(m, n) for m, n, _ in icd if "." in m]
    names = {m: n for m, n, _ in icd}
    hcpcs = _codes(db, "hcpcs-cpt", "20260101")
    mods = [m for m, _, c in _codes(db, "hcpcs-cpt-modifier", "")]
    created = 0

    recorded = db.scalars(select(Account).where(Account.account_number == "V00000001651")).first()
    if recorded is not None and recorded.id not in coded:
        _recorded(db, recorded, 1, names)
        coded.add(recorded.id)
        created += 1

    if len(coded) > 1:
        # The bulk abstracts are already seeded; rerunning would code a different random subset.
        return created
    rng = random.Random(2608)
    accounts = list(db.scalars(
        select(Account).where(Account.abs_status.in_(["Final", "Ready"]), Account.discharge_at.is_not(None))
        .order_by(Account.id)
    ))
    for acct in accounts:
        # Roughly half of the coded accounts carry their codes on the abstract.
        if acct.id in coded or rng.random() > 0.55 or acct.discharge_at is None:
            continue
        coder = rng.choice(coders)
        at = acct.discharge_at + timedelta(hours=rng.randint(4, 96), minutes=rng.randint(0, 59))
        visit = acct.admit_at.date()
        attending = rng.choice(providers)
        reason = rng.choice(REASONS_FOR_VISIT)[1]
        db.add(AccountAbstract(
            account_id=acct.id, reason_for_visit=reason, drg_version="43.1", hcpcs_version="20260101",
            primary_care_provider=rng.choice(providers) if rng.random() < 0.4 else "", attending_provider=attending,
            family_provider="", referring_provider=rng.choice(providers) if rng.random() < 0.3 else "",
            other_providers=[], projects=[], special_studies=[], last_edit_at=at, last_user_id=coder,
            created_at=at, updated_at=at,
        ))
        txns = [_txn(acct, at, "Reason For Visit", "", reason, coder, "Enter/Edit Diagnoses"),
                _txn(acct, at, "Attending Provider", "", attending, coder, "Edit Abstract")]
        rfv_code, rfv_name = rng.choice(icd_codes)
        rows = [_code(acct, "rfv", 1, at, code=rfv_code, name=rfv_name, code_date=visit, visit=True,
                      admit=acct.reg_type == "IN")]
        for i, (c, n) in enumerate(rng.sample(icd_codes, rng.randint(1, 6 if acct.reg_type == "IN" else 3))):
            rows.append(_code(acct, "dx", i + 1, at, code=c, name=n, code_date=visit,
                              poa=rng.choice(["Y", "Y", "N", "U"]) if acct.reg_type == "IN" else ""))
        if acct.reg_type != "IN":
            for i, (c, n, _) in enumerate(rng.sample(hcpcs, rng.randint(1, 4))):
                anes = c.startswith("00")
                rows.append(_code(
                    acct, "hcpcs", i + 1, at, code=c, name=n, code_date=visit, quantity=rng.choice([1, 1, 1, 2]),
                    modifiers=rng.sample(mods, rng.choice([0, 0, 1, 2])), subcategory=rng.choice(
                        ["0370"] if anes else ["0250", "0270", "0300", "0320", "0450", "0510", "0730"]),
                    surgeons=[rng.choice(providers)] if anes or rng.random() < 0.2 else [],
                    anesthesia=[rng.choice(ANESTHESIA_TYPES)[0]] if anes else [],
                ))
        db.add_all(rows)
        for r in rows:
            label = {"rfv": "Reason For Visit Dx", "dx": "Diagnosis", "hcpcs": "HCPCS/CPT"}[r.kind]
            src = "Enter/Edit HCPCS/CPTs" if r.kind == "hcpcs" else "Enter/Edit Diagnoses"
            txns.append(_txn(acct, at, f"{label} {r.seq}", "", r.code, coder, src))
        if acct.abs_status == "Final":
            txns.append(_txn(acct, at + timedelta(minutes=rng.randint(2, 40)), "ABS Status", "In Process", "Final",
                             coder, "Batch Finalize", "Status"))
        if rng.random() < 0.08:
            txns.append(_txn(acct, at + timedelta(days=rng.randint(31, 60)), "Diagnosis 1", "",
                             rows[1].code, coder, "Enter/Edit Diagnoses", "Late"))
        db.add_all(txns)
        if rng.random() < 0.12:
            task_at = at + timedelta(hours=rng.randint(1, 30))
            db.add(CodingTask(
                account_id=acct.id, task_at=task_at, task_type=rng.choice(["Coding Query", "Documentation Request"]),
                to_user_id=rng.choice(to_users), assigned_user_id=coder if rng.random() < 0.6 else None,
                subject=rng.choice(["Clarify principal diagnosis", "Procedure date needed", "Confirm laterality",
                                    "Signed operative report needed", "Clarify present on admission"]),
                status=rng.choice(["Open", "In Progress", "Done", "Done"]), created_at=task_at, updated_at=task_at,
            ))
        coded.add(acct.id)
        created += 1
    db.flush()
    return created
