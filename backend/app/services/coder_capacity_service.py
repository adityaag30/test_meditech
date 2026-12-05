"""ABS Coder Capacity: a coder's weekly capacities per effective date and per-day overrides.

Weekly capacities are the `capacities` rows of the coder's `coder-capacity` dictionary entry,
`[YYYYMMDD, Sunday, Monday, … Saturday]` (values are digit strings, "" = not set). Overrides
are rows of `coder_capacity_overrides` (one per coder and day). The capacity routines
(Recalculate Capacity, Other Productivity Statistics) read and write through this module.
"""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    CapacityRecalculation,
    CoderCapacityOverride,
    DictionaryEntry,
    DictionaryEntryHistory,
    StaffUser,
)
from app.services.dictionary_service import get_dictionary, get_entry, index_words, utcnow
from app.services.keyset import decode_cursor, encode_cursor, mnemonic_sort_key, normalize
from app.services.reference_service import current_user

SLUG = "coder-capacity"
# Longest From / Thru range listed or saved at once (one year, leap day included).
MAX_RANGE_DAYS = 366
WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]


def get_coder(db: Session, mnemonic: str) -> StaffUser:
    """The staff member a capacity record belongs to (404 when no such user)."""
    coder = db.scalars(select(StaffUser).where(StaffUser.mnemonic == mnemonic.strip().upper())).first()
    if coder is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Coder {mnemonic} not found")
    return coder


def coder_entry(db: Session, mnemonic: str) -> DictionaryEntry:
    """The coder's ABS Coder Capacity dictionary entry (404 when the coder has none yet)."""
    return get_entry(db, get_dictionary(db, SLUG), "", mnemonic)


def _weekly_rows(entry: DictionaryEntry | None) -> list[tuple[date, list[int | None]]]:
    """Weekly capacity rows of an entry, oldest effective date first."""
    if entry is None:
        return []
    rows: list[tuple[date, list[int | None]]] = []
    for row in entry.attributes.get("capacities") or []:
        if not row or not str(row[0]).isdigit() or len(str(row[0])) != 8:
            continue
        raw = str(row[0])
        effective = date(int(raw[:4]), int(raw[4:6]), int(raw[6:]))
        values = [int(v) if str(v).isdigit() else None for v in list(row[1:8]) + [""] * (8 - len(row))]
        rows.append((effective, values[:7]))
    return sorted(rows, key=lambda r: r[0])


def weekly_capacity_on(rows: list[tuple[date, list[int | None]]], day: date) -> int | None:
    """Capacity of a weekday from the latest effective date on or before `day`."""
    current: list[int | None] | None = None
    for effective, values in rows:
        if effective > day:
            break
        current = values
    if current is None:
        return None
    # Python weekday(): Monday = 0; the product's week starts on Sunday.
    return current[(day.weekday() + 1) % 7]


def _check_range(from_date: date, thru_date: date) -> None:
    if thru_date < from_date:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Thru Date must be on or after From Date")
    if (thru_date - from_date).days + 1 > MAX_RANGE_DAYS:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY, f"A date range can cover at most {MAX_RANGE_DAYS} days"
        )


def capacity_days(db: Session, mnemonic: str, from_date: date, thru_date: date) -> list[dict[str, Any]]:
    """One row per day of the range: weekday, current (weekly) capacity and override capacity."""
    _check_range(from_date, thru_date)
    coder = get_coder(db, mnemonic)
    weekly = _weekly_rows(coder_entry(db, mnemonic))
    overrides = {
        o.day: o.override_capacity
        for o in db.scalars(
            select(CoderCapacityOverride).where(
                CoderCapacityOverride.coder_id == coder.id,
                CoderCapacityOverride.day >= from_date,
                CoderCapacityOverride.day <= thru_date,
            )
        )
    }
    days = []
    for offset in range((thru_date - from_date).days + 1):
        day = from_date + timedelta(days=offset)
        days.append(
            {
                "date": day,
                "weekday": WEEKDAYS[(day.weekday() + 1) % 7],
                "current_capacity": weekly_capacity_on(weekly, day),
                "override_capacity": overrides.get(day),
            }
        )
    return days


def save_overrides(
    db: Session, mnemonic: str, from_date: date, thru_date: date, days: list[tuple[date, int | None]]
) -> list[dict[str, Any]]:
    """Set (or clear, with None) the Override Capacity of days in the range, in one transaction.

    Writes one Dictionary History row (record "Override") listing the changed days.
    """
    _check_range(from_date, thru_date)
    coder = get_coder(db, mnemonic)
    entry = coder_entry(db, mnemonic)
    for day, _ in days:
        if not from_date <= day <= thru_date:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY, f"{day.isoformat()} is outside the From / Thru Date range"
            )
    existing = {
        o.day: o
        for o in db.scalars(
            select(CoderCapacityOverride).where(
                CoderCapacityOverride.coder_id == coder.id,
                CoderCapacityOverride.day.in_([d for d, _ in days]),
            )
        )
    }
    now = utcnow()
    changed: list[list[str]] = []
    try:
        for day, value in days:
            row = existing.get(day)
            if value is None:
                if row is not None:
                    db.delete(row)
                    changed.append([day.strftime("%Y%m%d"), ""])
            elif row is None:
                db.add(
                    CoderCapacityOverride(
                        coder_id=coder.id, day=day, override_capacity=value, created_at=now, updated_at=now
                    )
                )
                changed.append([day.strftime("%Y%m%d"), str(value)])
            elif row.override_capacity != value:
                row.override_capacity = value
                row.updated_at = now
                changed.append([day.strftime("%Y%m%d"), str(value)])
        if changed:
            user = current_user(db)
            entry.last_edited_at = now
            entry.updated_at = now
            db.add(
                DictionaryEntryHistory(
                    entry_id=entry.id,
                    occurred_at=now,
                    action="edit",
                    record="Override",
                    user_id=user.id,
                    client=user.default_device,
                    changed_fields={"overrides": changed},
                )
            )
        db.commit()
    except Exception:
        db.rollback()
        raise
    return capacity_days(db, mnemonic, from_date, thru_date)


def create_coder(db: Session, mnemonic: str) -> DictionaryEntry:
    """New Coder? Yes: add the coder's ABS Coder Capacity entry (name and active from the staff user).

    409 when the coder already has one; 404 when no staff user has the mnemonic.
    """
    dictionary = get_dictionary(db, SLUG)
    coder = get_coder(db, mnemonic)
    taken = db.scalars(
        select(DictionaryEntry.id).where(
            DictionaryEntry.dictionary_id == dictionary.id,
            DictionaryEntry.version == "",
            DictionaryEntry.search_mnemonic == normalize(coder.mnemonic),
        )
    ).first()
    if taken is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Coder {coder.mnemonic} already has a capacity record")
    user = current_user(db)
    now = utcnow()
    entry = DictionaryEntry(
        dictionary_id=dictionary.id,
        version="",
        mnemonic=coder.mnemonic,
        search_mnemonic=normalize(coder.mnemonic),
        sort_mnemonic=mnemonic_sort_key(coder.mnemonic, False),
        active=True,
        category="",
        name=coder.name,
        search_name=normalize(coder.name),
        source="Customer",
        attributes={"capacities": []},
        last_edited_at=now,
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(entry)
        db.flush()
        index_words(db, entry)
        db.add(
            DictionaryEntryHistory(
                entry_id=entry.id,
                occurred_at=now,
                action="new",
                record="Main",
                user_id=user.id,
                client=user.default_device,
                changed_fields={"mnemonic": coder.mnemonic, "active": True, "name": coder.name},
            )
        )
        db.commit()
    except Exception:
        db.rollback()
        raise
    return get_entry(db, dictionary, "", coder.mnemonic)


def _recalculation_out(row: CapacityRecalculation, names: dict[int, tuple[str, str]]) -> dict[str, Any]:
    coder_mnemonic, coder_name = names[row.coder_id]
    return {
        "id": row.id,
        "coder": coder_mnemonic,
        "coder_name": coder_name,
        "begin_date": row.begin_date,
        "end_date": row.end_date,
        "days": row.days,
        "total_capacity": row.total_capacity,
        "override_days": row.override_days,
        "run_at": row.run_at,
        "run_by": names[row.run_by_id][1],
    }


def _staff_names(db: Session, ids: set[int]) -> dict[int, tuple[str, str]]:
    return {u.id: (u.mnemonic, u.name) for u in db.scalars(select(StaffUser).where(StaffUser.id.in_(ids)))}


def recalculate(db: Session, begin: date, end: date, mnemonics: list[str]) -> list[dict[str, Any]]:
    """Recalculate Capacity: each coder's total capacity over the range (override, else weekly),
    stored as one row per coder in a single transaction."""
    _check_range(begin, end)
    user = current_user(db)
    now = utcnow()
    rows: list[CapacityRecalculation] = []
    seen: set[str] = set()
    try:
        for mnemonic in mnemonics:
            key = mnemonic.strip().upper()
            if key in seen:
                continue
            seen.add(key)
            days = capacity_days(db, key, begin, end)
            coder = get_coder(db, key)
            total = sum(
                (d["override_capacity"] if d["override_capacity"] is not None else d["current_capacity"] or 0)
                for d in days
            )
            row = CapacityRecalculation(
                coder_id=coder.id,
                begin_date=begin,
                end_date=end,
                days=len(days),
                total_capacity=total,
                override_days=sum(1 for d in days if d["override_capacity"] is not None),
                run_at=now,
                run_by_id=user.id,
            )
            db.add(row)
            rows.append(row)
        db.commit()
    except Exception:
        db.rollback()
        raise
    names = _staff_names(db, {r.coder_id for r in rows} | {user.id})
    return [_recalculation_out(r, names) for r in rows]


def list_recalculations(
    db: Session, coder: str | None, cursor: str | None, limit: int
) -> tuple[list[dict[str, Any]], str | None]:
    """Stored recalculations, newest first, optionally of one coder (keyset on run_at, id)."""
    stmt = select(CapacityRecalculation).order_by(
        CapacityRecalculation.run_at.desc(), CapacityRecalculation.id.desc()
    ).limit(limit + 1)
    if coder:
        stmt = stmt.where(CapacityRecalculation.coder_id == get_coder(db, coder).id)
    after = decode_cursor(cursor, 2)
    if after is not None:
        stamp = datetime.fromisoformat(str(after[0]))
        stmt = stmt.where(
            (CapacityRecalculation.run_at < stamp)
            | ((CapacityRecalculation.run_at == stamp) & (CapacityRecalculation.id < int(after[1])))
        )
    rows = list(db.scalars(stmt))
    more = len(rows) > limit
    rows = rows[:limit]
    names = _staff_names(db, {r.coder_id for r in rows} | {r.run_by_id for r in rows})
    next_cursor = encode_cursor([rows[-1].run_at.isoformat(), rows[-1].id]) if more and rows else None
    return [_recalculation_out(r, names) for r in rows], next_cursor
