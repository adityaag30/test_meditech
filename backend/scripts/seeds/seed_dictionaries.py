"""Seed the dictionary framework: reference catalogs, dictionaries, entries, history.

Idempotent: every row is looked up by its natural key first and only inserted when missing.
Timestamps are UTC (the recordings show US Eastern wall-clock time, EDT or EST by date).
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from app.config import settings
from app.models import (
    Dictionary,
    DictionaryEntry,
    DictionaryEntryFacility,
    DictionaryEntryHistory,
    DictionaryQueueStatus,
    DictionaryReportRun,
    Facility,
    StaffUser,
)
from app.schemas.dictionary import ReportCriteria
from app.services.dictionary_service import index_words
from app.services.keyset import mnemonic_sort_key, normalize
from sqlalchemy import select
from sqlalchemy.orm import Session

from .abstracting_setup_data import ABSTRACTING_SETUP_DICTIONARIES
from .desktop_setup_data import DESKTOP_SETUP_DICTIONARIES
from .dictionary_data import (
    ACUTE_FACILITIES,
    CODE_EDITS,
    DIAGNOSIS_SOURCES,
    DICTIONARIES,
    FACILITIES,
    FILE_FORMATS,
    GROUPER_VERSIONS,
    HOLD_REASONS,
    HOSPITAL_FACILITIES,
    ICD_A00_A09,
    ICD_HEADERS,
    MDCS,
    NUMERIC_KEY_DICTIONARIES,
    STAFF,
    icd_procedures,
)
from .interface_data import FILE_FORMAT_ATTRIBUTES, INTERFACE_DICTIONARIES
from .outpatient_data import OUTPATIENT_DICTIONARIES, VERSION_DICTIONARIES
from .risk_adjustment_data import (
    RISK_ADJUSTMENT_DICTIONARIES,
    RISK_ADJUSTMENT_NUMERIC_KEYS,
    RISK_ADJUSTMENT_VERSION_DICTIONARIES,
    code_edit_attributes,
)
from .seed_abstracting_setup import seed_abstracting_setup
from .seed_access_capacity import seed_access_capacity
from .seed_check_dictionaries import seed_check_dictionaries
from .seed_desktop_setup import seed_desktop_setup
from .seed_drg_dictionaries import seed_drg_dictionaries
from .seed_interface_dictionaries import seed_interface_dictionaries
from .seed_outpatient_dictionaries import seed_outpatient_dictionaries
from .seed_risk_adjustment_dictionaries import seed_risk_adjustment_dictionaries
from .seed_utils import eastern_to_utc

# (local 'MM/DD/YY HH:MM', action, record, user name, changed fields[, client device])
HistoryItem = tuple[Any, ...]


def _utc(local: str) -> datetime:
    """'MM/DD/YY HH:MM' US Eastern as shown in the product → naive UTC."""
    return eastern_to_utc(datetime.strptime(local, "%m/%d/%y %H:%M"))


def seed_reference(db: Session) -> dict[str, Any]:
    users: dict[str, StaffUser] = {}
    for mnemonic, name, initials, is_provider, device in STAFF:
        user = db.scalars(select(StaffUser).where(StaffUser.mnemonic == mnemonic)).first()
        if user is None:
            user = StaffUser(mnemonic=mnemonic, name=name, initials=initials, is_provider=is_provider, default_device=device)
            db.add(user)
        users[name] = user
    facilities: dict[str, Facility] = {}
    for mnemonic, name, dept, prefix in FACILITIES:
        fac = db.scalars(select(Facility).where(Facility.mnemonic == mnemonic)).first()
        if fac is None:
            fac = Facility(mnemonic=mnemonic, name=name, him_dept=dept, acct_prefix=prefix, active=True)
            db.add(fac)
        fac.is_hospital = mnemonic in HOSPITAL_FACILITIES
        facilities[mnemonic] = fac
    for pos, (queue, seq, last_dict, last_mnem) in enumerate(
        [
            ("Main", 176198, "OM Order Set Dict", "S.EDSAHEM01"),
            ("Mass", 200630, "MIS Documentation Sect Dict", ".R3.DV3.02"),
            ("Prio", 2, "OM Order Set Dict", "SP.PIPTZIV100N.X1ED-N24"),
            ("Retr", 1, None, None),
        ]
    ):
        if db.scalars(select(DictionaryQueueStatus).where(DictionaryQueueStatus.queue == queue)).first() is None:
            db.add(
                DictionaryQueueStatus(
                    queue=queue, position=pos, pending_transactions=0, last_sequence=seq,
                    last_dictionary=last_dict, last_mnemonic=last_mnem,
                )
            )
    db.flush()
    return {"users": users, "facilities": facilities}


class _EntrySeeder:
    def __init__(self, db: Session, ctx: dict[str, Any]):
        self.db = db
        self.users: dict[str, StaffUser] = ctx["users"]
        self.facilities: dict[str, Facility] = ctx["facilities"]
        self.created = 0

    def dictionary(self, slug: str) -> Dictionary:
        catalog = {
            **DICTIONARIES, **OUTPATIENT_DICTIONARIES, **RISK_ADJUSTMENT_DICTIONARIES, **ABSTRACTING_SETUP_DICTIONARIES,
            **DESKTOP_SETUP_DICTIONARIES, **INTERFACE_DICTIONARIES,
        }
        title, key, lookup, versioned, editable, has_fac, controls = catalog[slug]
        version_dictionary = {**VERSION_DICTIONARIES, **RISK_ADJUSTMENT_VERSION_DICTIONARIES}.get(slug)
        d = self.db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
        if d is None:
            d = Dictionary(
                slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=versioned,
                editable=editable, has_facilities=has_fac, edit_controls=controls,
                numeric_keys=slug in NUMERIC_KEY_DICTIONARIES | RISK_ADJUSTMENT_NUMERIC_KEYS,
                version_dictionary=version_dictionary,
            )
            self.db.add(d)
            self.db.flush()
        return d

    def entry(
        self,
        d: Dictionary,
        mnemonic: str,
        name: str,
        *,
        version: str = "",
        active: bool = True,
        source: str = "Standard",
        attributes: dict[str, Any] | None = None,
        facilities: list[str] | None = None,
        history: list[HistoryItem] | None = None,
        sort_key: str | None = None,
        category: str = "",
    ) -> DictionaryEntry:
        """history: see HistoryItem (client defaults to the user's device); first row = creation."""
        existing = self.db.scalars(
            select(DictionaryEntry).where(
                DictionaryEntry.dictionary_id == d.id, DictionaryEntry.version == version,
                DictionaryEntry.mnemonic == mnemonic,
            )
        ).first()
        if existing is not None:
            return existing
        stamps = [_utc(h[0]) for h in history or []] or [datetime(2025, 11, 20, 15, 10)]
        entry = DictionaryEntry(
            dictionary_id=d.id, version=version, mnemonic=mnemonic, search_mnemonic=normalize(mnemonic),
            sort_mnemonic=sort_key or mnemonic_sort_key(mnemonic, d.numeric_keys),
            active=active, category=category, name=name, search_name=normalize(name), source=source,
            attributes=attributes or {}, last_edited_at=max(stamps), created_at=min(stamps), updated_at=max(stamps),
        )
        self.db.add(entry)
        self.db.flush()
        index_words(self.db, entry)
        for pos, fac in enumerate(facilities or []):
            self.db.add(DictionaryEntryFacility(entry_id=entry.id, facility_id=self.facilities[fac].id, position=pos))
        for item in history or []:
            when, action, record, user_name, changed = item[:5]
            user = self.users[user_name]
            client = item[5] if len(item) > 5 else user.default_device
            self.db.add(
                DictionaryEntryHistory(
                    entry_id=entry.id, occurred_at=_utc(when), action=action, record=record,
                    user_id=user.id, client=client, changed_fields=changed,
                )
            )
        self.created += 1
        return entry


def _icd_load_stamp(version: str, effective: datetime) -> str:
    # The code-set load runs a few weeks before each version takes effect; 41.1 and 43.1
    # were reloaded on 03/26/26 (the Last Edit the record screen shows).
    if version in ("41.1", "43.1"):
        return "03/26/26 06:18"
    return (effective - timedelta(days=24)).strftime("%m/%d/%y 05:40")


# Birthing facilities, in the Facility grid's (name) order.
APGAR_FACILITIES = ["MCBV", "MCCHAMB", "MCCH", "MCHLAMB", "MCHL", "MCLU", "MCNG", "MCOM", "MCWB"]


def seed_dictionaries(db: Session, ctx: dict[str, Any]) -> int:
    s = _EntrySeeder(db, ctx)

    code_edit = s.dictionary("code-edit")
    for mnemonic, name in CODE_EDITS:
        s.entry(
            code_edit, mnemonic, name, category="DX", attributes=code_edit_attributes(mnemonic),
            history=[("12/13/25 14:40", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name})],
        )

    icd = s.dictionary("icd-diagnosis")
    for version, effective in GROUPER_VERSIONS:
        stamp = _icd_load_stamp(version, datetime.combine(effective, datetime.min.time()))
        for code, name in ICD_A00_A09:
            header = code in ICD_HEADERS
            edits = ["DX UNSPECIFIED"] if ("unspecified" in name.lower() and not header) else []
            s.entry(
                icd, code, name, version=version,
                attributes={"descriptor_only": header, "descriptor": "", "confidential": False, "exempt_from_poa": None, "code_edits": edits},
                history=[(stamp, "new", "Main", "Background Daemon", {"mnemonic": code, "active": True, "name": name, "source": "Standard"})],
            )

    apgar = s.dictionary("apgar-score")
    for score in ["0", "1", "10", "2", "3", "4", "5", "6", "7", "8", "9"]:
        hist: list[HistoryItem] = [
            ("12/13/25 14:40", "new", "Main", "Mt,Meditech", {"mnemonic": score, "active": True, "name": score, "source": "Standard"})
        ]
        if score in ("0", "10"):
            hist.append(("03/17/26 16:59", "edit", "Identifiers", "Lowell,Juniper", {"identifier": f"APGAR{score.zfill(2)}"}))
        hist += [
            ("03/26/26 14:14", "new", "Facilities", "Thibault,Marisol", {"facility": s.facilities[fac].name})
            for fac in APGAR_FACILITIES
        ]
        s.entry(
            apgar, score, score, source="Standard", facilities=APGAR_FACILITIES,
            attributes={"identifier": f"APGAR{score.zfill(2)}"}, history=hist,
        )

    file_format = s.dictionary("file-format")
    for mnemonic, name, active in FILE_FORMATS:
        s.entry(
            file_format, mnemonic, name, active=active, source="Customer", facilities=ACUTE_FACILITIES,
            attributes=FILE_FORMAT_ATTRIBUTES[mnemonic],
            history=[("06/03/25 08:38", "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": active, "name": name})],
        )

    hold = s.dictionary("hold-reason")
    for i, (mnemonic, name, active, facs) in enumerate(HOLD_REASONS):
        created = datetime(2025, 2, 3, 9 + i % 7, (i * 13) % 60) + timedelta(days=11 * i)
        hist = [(created.strftime("%m/%d/%y %H:%M"), "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": name})]
        if not active:
            hist.append(("05/19/26 13:05", "edit", "Main", "Thibault,Marisol", {"active": False}))
        s.entry(hold, mnemonic, name, active=active, source="Customer", facilities=facs or ACUTE_FACILITIES, history=hist)

    seed_access_capacity(s)

    seed_interface_dictionaries(s)

    seed_check_dictionaries(s)
    _seed_icd_procedures(s)
    _seed_mdcs(s)
    s.dictionary("icd-diagnosis-classification")
    source = s.dictionary("diagnosis-source")
    for mnemonic, name in DIAGNOSIS_SOURCES:
        s.entry(
            source, mnemonic, name,
            history=[("11/20/25 13:36", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name, "source": "Standard"})],
        )
    seed_drg_dictionaries(s)
    seed_outpatient_dictionaries(s)
    seed_risk_adjustment_dictionaries(s)
    seed_abstracting_setup(s)
    seed_desktop_setup(s)
    _seed_report_runs(s)
    db.flush()
    return s.created


# Report runs whose previews the recording shows: (slug, format, criteria overrides, run 'MM/DD/YY HH:MM').
_REPORT_RUNS: list[tuple[str, str, dict[str, Any], str]] = [
    ("color-scheme", "Summary", {"active": "all", "include": "all"}, "08/01/26 11:10"),
    ("hold-reason", "Detail", {"active": "yes", "include": "all"}, "08/01/26 10:52"),
]


def _seed_report_runs(s: _EntrySeeder) -> None:
    signed_on = s.db.get(StaffUser, settings.current_user_id)
    if signed_on is None:
        return
    for slug, report_format, overrides, local in _REPORT_RUNS:
        d = s.dictionary(slug)
        exists = s.db.scalars(
            select(DictionaryReportRun.id).where(
                DictionaryReportRun.dictionary_id == d.id, DictionaryReportRun.report_format == report_format
            )
        ).first()
        if exists is None:
            s.db.add(
                DictionaryReportRun(
                    dictionary_id=d.id, version="", criteria=ReportCriteria(**overrides).model_dump(mode="json"),
                    report_format=report_format, destination="Preview", copies=1, run_by_id=signed_on.id,
                    run_at=_utc(local),
                )
            )


def _seed_icd_procedures(s: _EntrySeeder) -> None:
    """ICD-10-PCS codes in every grouper version; history: content load (Main), one VersionData
    instance per version, and the 43.1 long-description load."""
    pcs = s.dictionary("icd-procedure")
    load, daemon = "12/10/25 11:09", "03/25/26 10:00"
    for version, _effective in GROUPER_VERSIONS:
        for code, name in icd_procedures():
            header = len(code) < 7
            location = "" if header else "Operating Room"
            hist: list[HistoryItem] = [("12/10/25 11:09", "new", "Main", "Mt,Meditech", {"mnemonic": code, "name": name})]
            for v, _ in GROUPER_VERSIONS:
                when, user = (daemon, "Background Daemon") if v == "43.1" else (load, "Mt,Meditech")
                hist.append(
                    (when, "new", "VersionData", user,
                     {"instance": [v], "active": True, "name": name, "descriptor_only": header, "location": location})
                )
            hist.append((daemon, "new", "DescriptionLong", "Background Daemon", {"instance": ["43.1"], "long_description": ""}))
            s.entry(
                pcs, code, name, version=version,
                attributes={
                    "snomed_code": "", "snomed_description": "", "descriptor_only": header, "location": location,
                    "other_biliary_tract": "", "confidential": None, "code_edits": [],
                },
                history=hist,
            )


def _seed_mdcs(s: _EntrySeeder) -> None:
    """MS-DRG MDCs in every grouper version; Identifiers rows from the 43.1 load."""
    mdc = s.dictionary("major-diagnostic-category")
    for version, _effective in GROUPER_VERSIONS:
        for number, name in MDCS:
            s.entry(
                mdc, number, name, version=version,
                history=[
                    ("12/10/25 16:11", "new", "Main", "Mt,Meditech", {"mnemonic": number, "active": True, "name": name}, "MCWQBGC01EFL2"),
                    ("03/27/26 02:01", "new", "Identifiers", "Background Daemon", {"instance": ["43.1", "M", number]}),
                    ("03/27/26 02:01", "new", "Identifiers", "Background Daemon", {"instance": ["43.1", "N", name]}),
                ],
            )
