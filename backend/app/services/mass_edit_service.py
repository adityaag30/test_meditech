"""ABS Dictionary Mass Edit Routine: add the Inpatient Rehab Dxs screen to many Patient Classes.

Each changed Patient Class entry gets a Dictionary History row (record "Main"), exactly as an
Edit-mode save would; every entry and history row commits in one transaction.
"""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import DictionaryEntry, DictionaryEntryFacility, DictionaryEntryHistory, Facility
from app.schemas.mass_edit import RehabScreenMassEdit
from app.services.dictionary_service import get_dictionary, utcnow
from app.services.keyset import normalize
from app.services.reference_service import current_user

SLUG = "patient-class"
SCREEN_DICTIONARY = "customer-defined-screen"
RECIPIENT_DICTIONARY = "message-task-recipient-group"
BODY_BUTTON = "Inpatient Rehab Diagnosis Data"
# Patient Classes are a bounded catalog (a handful per site).
MAX_CLASSES = 500


def _require_entry(db: Session, slug: str, mnemonic: str, label: str) -> None:
    dictionary = get_dictionary(db, slug)
    found = db.scalars(
        select(DictionaryEntry.id).where(
            DictionaryEntry.dictionary_id == dictionary.id,
            DictionaryEntry.version == "",
            DictionaryEntry.search_mnemonic == normalize(mnemonic),
        )
    ).first()
    if found is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{label} {mnemonic} not found")


def _validate(db: Session, body: RehabScreenMassEdit) -> None:
    if body.send_message != "No" and not body.workload_recipient_group.strip():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Workload Recipient Group needs to be filled in")
    if body.patient_class_selection == "select" and not body.patient_classes:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Patient Classes needs to be filled in")
    if body.facility_selection == "select" and not body.facilities:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Facilities needs to be filled in")
    if body.hot_key and not body.hot_key.isalnum():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Hot Key must be a letter or digit")
    if body.customer_defined_screen:
        _require_entry(db, SCREEN_DICTIONARY, body.customer_defined_screen, "Customer-Defined Screen")
    if body.workload_recipient_group:
        _require_entry(db, RECIPIENT_DICTIONARY, body.workload_recipient_group, "Workload Recipient Group")
    known = {f.upper() for f in db.scalars(select(Facility.mnemonic).where(Facility.mnemonic.in_([f.upper() for f in body.facilities])))}
    missing = [f for f in body.facilities if f.upper() not in known]
    if missing:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Facility {missing[0]} not found")


def _in_scope(entry: DictionaryEntry, body: RehabScreenMassEdit) -> bool:
    classes = {normalize(c) for c in body.patient_classes}
    picked = entry.search_mnemonic in classes
    if picked != (body.patient_class_selection == "select"):
        return False
    facilities = {f.upper() for f in body.facilities}
    active_at = {f.facility.mnemonic for f in entry.facilities}
    if body.facility_selection == "select":
        return bool(active_at & facilities)
    return not active_at or bool(active_at - facilities)


def _apply(entry: DictionaryEntry, body: RehabScreenMassEdit) -> dict[str, Any]:
    """New body_buttons / rehab_dxs_screen values for the entry (empty dict = no change)."""
    attrs = entry.attributes
    rows: list[list[str]] = [list(r) for r in attrs.get("body_buttons") or []]
    settings: dict[str, Any] = dict(attrs.get("rehab_dxs_screen") or {})
    wanted_row = [BODY_BUTTON, body.hot_key.upper(), body.label.strip()]
    wanted = {
        "customer_defined_screen": body.customer_defined_screen.strip().upper(),
        "send_message": body.send_message,
        "workload_recipient_group": body.workload_recipient_group.strip().upper(),
        "email_notification": body.email_notification,
    }
    index = next((i for i, r in enumerate(rows) if r and r[0] == BODY_BUTTON), None)
    if index is None:
        rows.append(wanted_row)
        settings = wanted
    elif body.existing_screens == "keep":
        return {}
    elif body.existing_screens == "overwrite":
        rows[index] = wanted_row
        settings = wanted
    else:
        row = (rows[index] + ["", "", ""])[:3]
        fill_only = body.existing_screens == "add_missing"
        for i in (1, 2):
            if wanted_row[i] and (not fill_only or not row[i]):
                row[i] = wanted_row[i]
        rows[index] = row
        for key, value in wanted.items():
            if value in ("", None):
                continue
            if not fill_only or settings.get(key) in ("", None):
                settings[key] = value
    changed: dict[str, Any] = {}
    if rows != attrs.get("body_buttons"):
        changed["body_buttons"] = rows
    if settings != (attrs.get("rehab_dxs_screen") or {}):
        changed["rehab_dxs_screen"] = settings
    return changed


def add_rehab_screen(db: Session, body: RehabScreenMassEdit) -> dict[str, list[dict[str, str]]]:
    _validate(db, body)
    dictionary = get_dictionary(db, SLUG)
    entries = list(
        db.scalars(
            select(DictionaryEntry)
            .where(DictionaryEntry.dictionary_id == dictionary.id, DictionaryEntry.version == "")
            .order_by(DictionaryEntry.search_name)
            .options(selectinload(DictionaryEntry.facilities).selectinload(DictionaryEntryFacility.facility))
            .limit(MAX_CLASSES)
        )
    )
    known = {e.search_mnemonic for e in entries}
    missing = [c for c in body.patient_classes if normalize(c) not in known]
    if missing:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Patient Class {missing[0]} not found")
    user = current_user(db)
    now = utcnow()
    updated: list[dict[str, str]] = []
    unchanged: list[dict[str, str]] = []
    try:
        for entry in entries:
            if not _in_scope(entry, body):
                continue
            changed = _apply(entry, body)
            item = {"mnemonic": entry.mnemonic, "name": entry.name}
            if not changed:
                unchanged.append(item)
                continue
            entry.attributes = {**entry.attributes, **changed}
            entry.last_edited_at = now
            entry.updated_at = now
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
            updated.append(item)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return {"updated": updated, "unchanged": unchanged}
