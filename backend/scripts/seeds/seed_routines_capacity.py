"""Recalculate Capacity history: past recalculations of the coders' capacity, computed from their
seeded weekly capacities and overrides exactly as the routine computes them."""

from __future__ import annotations

from datetime import date, datetime

from app.models import CapacityRecalculation, StaffUser
from app.services.coder_capacity_service import capacity_days
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

# (run at, begin, end, coders, run by)
RUNS: list[tuple[datetime, date, date, list[str], str]] = [
    (datetime(2026, 7, 6, 15, 12), date(2026, 6, 1), date(2026, 6, 30), ["HBR4417", "ROK3391", "MTH5520"], "HBR4417"),
    (datetime(2026, 7, 13, 9, 40), date(2026, 7, 1), date(2026, 7, 10), ["DPE6604", "CVA1187"], "ROK3391"),
    (datetime(2026, 7, 27, 16, 5), date(2026, 7, 13), date(2026, 7, 24), ["HBR4417", "CVA1187", "DPE6604", "MTH5520"], "HBR4417"),
    (datetime(2026, 8, 3, 11, 18), date(2026, 7, 22), date(2026, 7, 31), ["ROK3391"], "MTH5520"),
    (datetime(2026, 9, 8, 14, 50), date(2026, 8, 31), date(2026, 9, 6), ["HBR4417", "ROK3391"], "HBR4417"),
]


def seed_routines_capacity(db: Session) -> int:
    """Idempotent: a run is skipped when its rows (run time + coder) already exist. Returns rows created."""
    mnemonics = {m for run in RUNS for m in run[3]} | {run[4] for run in RUNS}
    users = {u.mnemonic: u for u in db.scalars(select(StaffUser).where(StaffUser.mnemonic.in_(mnemonics)))}
    created = 0
    for run_at, begin, end, coders, run_by in RUNS:
        if run_by not in users:
            continue
        for mnemonic in coders:
            coder = users.get(mnemonic)
            if coder is None:
                continue
            exists = db.scalars(
                select(CapacityRecalculation.id).where(
                    CapacityRecalculation.coder_id == coder.id, CapacityRecalculation.run_at == run_at
                )
            ).first()
            if exists is not None:
                continue
            try:
                days = capacity_days(db, mnemonic, begin, end)
            except HTTPException:
                # The coder has no capacity record in this database.
                continue
            db.add(
                CapacityRecalculation(
                    coder_id=coder.id,
                    begin_date=begin,
                    end_date=end,
                    days=len(days),
                    total_capacity=sum(
                        d["override_capacity"] if d["override_capacity"] is not None else d["current_capacity"] or 0
                        for d in days
                    ),
                    override_days=sum(1 for d in days if d["override_capacity"] is not None),
                    run_at=run_at,
                    run_by_id=users[run_by].id,
                )
            )
            created += 1
    db.flush()
    return created
