"""Lookup dictionaries the ABS Dictionary Mass Edit Routine reads: Customer-Defined Screens and
Message/Task Recipient Groups (Marlowe Coast Health site configuration)."""

from __future__ import annotations

from datetime import datetime

from app.models import Dictionary, DictionaryEntry
from app.services.dictionary_service import index_words
from app.services.keyset import mnemonic_sort_key, normalize
from sqlalchemy import select
from sqlalchemy.orm import Session

CUSTOMER_DEFINED_SCREENS: list[tuple[str, str]] = [
    ("1REGFPOC001A", "Accessibility EOC for Reg"),
    ("MCHSPOCGNEOC00", "Accessibility EOC for Reg"),
    ("AMB.PAT.DATA", "Ambulatory Patient Data"),
    ("BAR.PATINFO", "BAR Patient Additional Info"),
    ("1REGCENTRALA", "Centralized Registration"),
    ("OM.CD", "Clinical Data"),
    ("1CDGNUN00", "Clinical Data Nursing Unit"),
    ("1CDOBUN00", "Clinical Data OB Units."),
    ("1CWSPTDATAA", "CWS Data"),
    ("1CWSEOC0001A", "CWS Equity Of Care"),
    ("1CWSORDERS", "CWS Orders"),
    ("1CWSSCHCALL", "CWS Scheduler Call Log"),
    ("EMR.LEGAL1", "EMR Legal/Indicators"),
    ("MCHSPOCGNFP302", "First Point of Contact"),
    ("AMB.FPOC", "First Point of Contact- MCP"),
    ("MCHSPOCGNINF00", "FPOC Infection Control for Reg"),
    ("1REGSCRIPT", "Go-Live Scripting"),
    ("1CDIMMUN00", "Immunization History"),
    ("MCHSPRCGNCLD00", "MCH Clinical Data"),
    ("AMB.NONMCH", "Non-MCH Facility"),
    ("1PABILLHOLD", "Patient Accounting Bill Hold"),
    ("1REGVALUABL", "Patient Valuables"),
    ("1REGPREADM", "Pre-Admission Testing"),
    ("1CDRHBADM00", "Rehab Admission Data"),
    ("1CDSEPSIS00", "Sepsis Screening"),
    ("1REGSDOH00", "Social Determinants of Health"),
    ("1CDSTROKE00", "Stroke Core Measures"),
    ("1REGTRANSFR", "Transfer Center Intake"),
    ("1CDTRAUMA00", "Trauma Registry Data"),
    ("1CDWOUND00", "Wound Care Data"),
]

RECIPIENT_GROUPS: list[tuple[str, str]] = [
    ("ABSIRFCODE", "ABS IRF-PAI Coders"),
    ("IRFPPSCMBV", "BYVW PPSC Recipient Group"),
    ("HIM", "HIM Recipient Group"),
    ("IRFPPSCMHL", "HRBL PPSC Recipient Group"),
    ("IRFPPSCMOM", "OKMR PPSC Recipient Group"),
    ("ABS.IRFPAI", "PPS Coordinators"),
    ("PQF", "Provider Query Forms"),
]

# slug: (title, key label, lookup title, entries, created)
LOOKUP_DICTIONARIES: dict[str, tuple[str, str, str, list[tuple[str, str]], datetime]] = {
    "customer-defined-screen": (
        "Customer-Defined Screen Dictionary", "Customer-Defined Screen", "Customer-Defined Screen Lookup",
        CUSTOMER_DEFINED_SCREENS, datetime(2024, 9, 18, 14, 20),
    ),
    "message-task-recipient-group": (
        "Message/Task Recipient Group Dictionary", "Recipient Group", "Message/Task Recipient Group Dictionary",
        RECIPIENT_GROUPS, datetime(2025, 2, 11, 10, 5),
    ),
}


def seed_mass_edit(db: Session) -> int:
    """Idempotent: dictionaries and entries are matched by slug / mnemonic. Returns entries created."""
    created = 0
    for slug, (title, key, lookup, rows, stamp) in LOOKUP_DICTIONARIES.items():
        d = db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
        if d is None:
            d = Dictionary(
                slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=False,
                editable=False, has_facilities=False, numeric_keys=False,
            )
            db.add(d)
            db.flush()
        have = set(db.scalars(select(DictionaryEntry.mnemonic).where(DictionaryEntry.dictionary_id == d.id)))
        for i, (mnemonic, name) in enumerate(rows):
            if mnemonic in have:
                continue
            when = stamp.replace(minute=(stamp.minute + i * 3) % 60)
            entry = DictionaryEntry(
                dictionary_id=d.id, version="", mnemonic=mnemonic, search_mnemonic=normalize(mnemonic),
                sort_mnemonic=mnemonic_sort_key(mnemonic, False), active=True, category="", name=name,
                search_name=normalize(name), source="Customer", attributes={},
                last_edited_at=when, created_at=when, updated_at=when,
            )
            db.add(entry)
            db.flush()
            index_words(db, entry)
            created += 1
    return created
