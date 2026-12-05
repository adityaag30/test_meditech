"""Seed the Main Menu: HIM departments and the signed-on user's launch history (Recent / Frequent).

Idempotent: departments upsert by mnemonic; the launch history is written only when the user has
no launches yet (launches made through the app are never touched)."""

from __future__ import annotations

import random
from datetime import timedelta

from app.config import settings
from app.models import HimDepartment, MenuLaunch, StaffUser
from app.services.dictionary_service import utcnow
from sqlalchemy import func, select
from sqlalchemy.orm import Session

HIM_DEPARTMENTS = [
    ("SEFHIM", "South East FL Acute HIM Dept", True),
    ("ZSEFHIM", "Z.LEGACY South East FL HIM Dept", False),
]

# Menu item keys (frontend/lib/mainMenu.ts) with relative launch weights: a coder / HIM analyst
# who maintains the abstracting dictionaries most days and runs the desktops and reports less often.
LAUNCH_WEIGHTS: list[tuple[str, int]] = [
    ("abstracting-coder-desktop", 30),
    ("coding-icd-diagnosis", 22),
    ("gvu-icd-diagnosis", 9),
    ("coding-icd-procedure", 14),
    ("coding-hcpcs-cpt", 12),
    ("coding-drg-cost-weight-los", 10),
    ("gvu-drg-cost-weight-los", 6),
    ("coding-abstracting-code-edit", 8),
    ("coding-mdc", 7),
    ("dict-hold-reason", 9),
    ("dict-patient-class", 8),
    ("dict-coder-capacity", 7),
    ("dict-worklist", 7),
    ("dict-worklist-group", 5),
    ("dict-access", 5),
    ("dict-check", 4),
    ("dict-readmission", 4),
    ("dict-file-format", 3),
    ("dict-apgar-score", 2),
    ("dict-product-line", 3),
    ("abs-parameters", 4),
    ("abs-toolbox-parameters", 2),
    ("submission-management-desktop", 9),
    ("statistical-desktop", 8),
    ("abs-conversion-desktop", 3),
    ("gvu-grouper-load-status", 3),
    ("gvu-view-cc-exclusion", 3),
    ("coding-grouper-version", 2),
    ("coding-hcpcs-cpt-modifier", 3),
    ("risk-hcc", 2),
    ("him-record-locator-desktop", 11),
    ("mrm-chart-document-error-report", 2),
    ("mrm-activity-log", 2),
    ("mrm-list-parameters", 1),
]

_LAUNCH_COUNT = 260
_DAYS = 120
# The routine the user opened last: the menu reopens on Dictionaries with it highlighted.
_LAST_ITEM = "dict-hold-reason"


def seed_main_menu(db: Session) -> int:
    """Returns the number of launches created."""
    for mnemonic, name, active in HIM_DEPARTMENTS:
        row = db.scalars(select(HimDepartment).where(HimDepartment.mnemonic == mnemonic)).first()
        if row is None:
            db.add(HimDepartment(mnemonic=mnemonic, name=name, active=active))
        else:
            row.name, row.active = name, active
    db.flush()

    user_id = int(settings.current_user_id)
    if db.get(StaffUser, user_id) is None:
        return 0
    existing = db.scalar(
        select(func.count()).select_from(MenuLaunch).where(MenuLaunch.user_id == user_id)
    )
    if existing:
        return 0

    rng = random.Random(4417)
    keys = [k for k, _ in LAUNCH_WEIGHTS]
    weights = [w for _, w in LAUNCH_WEIGHTS]
    now = utcnow().replace(second=0, microsecond=0)
    stamps = []
    while len(stamps) < _LAUNCH_COUNT:
        day = now - timedelta(days=rng.randint(2, _DAYS))
        if day.weekday() >= 5:
            continue
        # 07:00–17:59 Eastern working hours, stored as UTC.
        stamps.append(day.replace(hour=rng.randint(11, 21), minute=rng.randint(0, 59)))
    stamps.sort()
    for when in stamps:
        db.add(
            MenuLaunch(user_id=user_id, item_key=rng.choices(keys, weights)[0], launched_at=when)
        )
    db.add(MenuLaunch(user_id=user_id, item_key=_LAST_ITEM, launched_at=now - timedelta(hours=2)))
    db.flush()
    return _LAUNCH_COUNT + 1
