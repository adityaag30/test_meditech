"""ABS conversion volumes: legacy abstract files of the Marlowe Coast Health hospitals loaded into
ABS during the cut-over (most loaded, a few rolled back, the newest saved but not read yet)."""

from __future__ import annotations

import random
from datetime import datetime, timedelta

from app.models import ConversionRun, StaffUser
from sqlalchemy import select
from sqlalchemy.orm import Session

# (mnemonic, short name used in descriptions and file names)
HOSPITALS = [
    ("MCBV", "Bayview"),
    ("MCCH", "Cypress Hollow"),
    ("MCHL", "Harborline"),
    ("MCNG", "Northgate"),
    ("MCLU", "Lakeshore University"),
    ("MCWB", "Westbrook"),
    ("MCOM", "Oakmere"),
]
CLASSES = [
    ("IN", "inpatient"),
    ("OUT", "outpatient"),
    ("ER", "emergency"),
    ("SDC", "surgical day care"),
    ("INO", "observation"),
    ("RCR", "recurring"),
]
LOADERS = ["HBR4417", "ROK3391", "MTH5520", "DPE6604", "CVA1187"]
COMMENTS = [
    "",
    "Legacy system cut-over",
    "Reload after provider map correction",
    "Pre-load run first; errors reviewed with HIM",
    "Late charges excluded",
    "",
    "Split from the full-year file to stay under the job limit",
]
VOLUME_COUNT = 64


def seed_conversion(db: Session) -> int:
    """Idempotent: volumes already present (by number) are left alone. Returns rows created."""
    users = {u.mnemonic: u for u in db.scalars(select(StaffUser).where(StaffUser.mnemonic.in_(LOADERS)))}
    if not users:
        return 0
    existing = set(db.scalars(select(ConversionRun.volume)))
    rng = random.Random(4417)
    created = 0
    start = datetime(2025, 3, 3, 13, 0)
    for volume in range(1, VOLUME_COUNT + 1):
        fac, place = HOSPITALS[(volume - 1) % len(HOSPITALS)]
        cls, kind = CLASSES[(volume * 5) % len(CLASSES)]
        year = 2019 + (volume - 1) // 14
        quarter = 1 + (volume - 1) % 4
        loaded_at = start + timedelta(days=volume * 7 + rng.randint(0, 4), hours=rng.randint(0, 7), minutes=rng.randint(0, 59))
        accounts = rng.randint(380, 9200) if cls != "RCR" else rng.randint(120, 900)
        records = accounts * rng.randint(9, 17)
        errors = rng.choice([0, 0, 2, 5, 11, 17, 26, 43])
        newest = volume > VOLUME_COUNT - 2
        initialized = volume in (9, 23, 41, 52)
        if volume in existing:
            continue
        loader = users.get(LOADERS[volume % len(LOADERS)]) or next(iter(users.values()))
        created_at = loaded_at - timedelta(days=rng.randint(1, 3), hours=rng.randint(1, 5))
        run = ConversionRun(
            volume=volume,
            active=not initialized,
            description=f"{place} {year} Q{quarter} {kind} abstracts",
            file_path=f"/conv/abs/{fac.lower()}/{year}",
            file_name=f"{fac}_{cls}_{year}Q{quarter}.DAT",
            file_header=f"ABSCONV {fac} {year}Q{quarter}",
            file_creation_date=(created_at - timedelta(days=rng.randint(2, 9))).date(),
            accounts_in_file=accounts,
            save_as_external_file=volume % 6 == 0 or None,
            comment=COMMENTS[volume % len(COMMENTS)],
            pre_load_errors_only=None,
            disable_mutexes=False,
            process_errors_as_warnings=True if volume % 9 == 0 else None,
            error_logging="Detailed" if volume % 11 == 0 else "Standard",
            suppress_error_logging=False,
            load_client="",
            allow_multi_processing=True if accounts > 6000 else None,
            multi_process_max_jobs=4 if accounts > 6000 else None,
            multi_process_group="ABSCONV" if accounts > 6000 else "",
            start_time=None if newest else loaded_at,
            end_time=None if newest else loaded_at + timedelta(minutes=accounts // 90 + rng.randint(3, 25)),
            accounts_read=None if newest else accounts,
            records_read=None if newest else records,
            abs_objects=None if newest else accounts - min(errors, accounts),
            error_count=0 if newest else errors,
            discrepancy_count=0 if newest else rng.choice([0, 0, 1, 3, 8]),
            status="Saved" if newest else ("Initialized" if initialized else "Loaded"),
            initialized_at=loaded_at + timedelta(days=rng.randint(2, 6)) if initialized else None,
            initialized_by_id=loader.id if initialized else None,
            created_by_id=loader.id,
            created_at=created_at,
            updated_at=loaded_at + timedelta(days=6) if initialized else (created_at if newest else loaded_at),
        )
        db.add(run)
        created += 1
    db.flush()
    return created

