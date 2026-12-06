"""Readmission, Referral Source, Special Study, Submission Schedule, ABS User Preferences, ABS Worklist
Group, ABS Worklist and Custom Output dictionaries."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from app.models import StaffUser
from sqlalchemy import select

from .desktop_setup_data import (
    EMPTY_DICTIONARIES,
    REFERRAL_SOURCES,
    STANDARD_LOAD,
    USER_DEFINED_CREATED,
    USER_PREFERENCES,
    WORKLIST_GROUPS,
    WORKLISTS,
)
from .patient_data import EXTRA_STAFF

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

# The HCPCS Discrepancy worklist was reloaded with the 2026 HCPCS update (a second "new" transaction).
HCPCS_DISCR_RELOAD = ("04/28/26 16:11", "MCWPRAS03EFL2")


def seed_desktop_setup(s: _EntrySeeder) -> None:
    for slug in EMPTY_DICTIONARIES:
        s.dictionary(slug)
    _seed_referral_sources(s)
    _seed_worklists(s)
    _seed_worklist_groups(s)
    _seed_user_preferences(s)


def _seed_referral_sources(s: _EntrySeeder) -> None:
    d = s.dictionary("referral-source")
    for mnemonic, name, active, created in REFERRAL_SOURCES:
        history: list[tuple[Any, ...]] = [
            (created, "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": name}),
        ]
        if not active:
            history.append(("05/19/26 13:12", "edit", "Main", "Thibault,Marisol", {"active": False}))
        s.entry(d, mnemonic, name, active=active, source="Customer", history=history)


def _staff(s: _EntrySeeder, name: str) -> StaffUser:
    """A staff member by name; Person Lookup staff (EXTRA_STAFF) are created here when not yet seeded."""
    user = s.users.get(name)
    if user is None:
        user = s.db.scalars(select(StaffUser).where(StaffUser.name == name)).first()
    if user is None:
        mnemonic, _, initials, is_provider, device = next(row for row in EXTRA_STAFF if row[1] == name)
        user = StaffUser(mnemonic=mnemonic, name=name, initials=initials, is_provider=is_provider, default_device=device)
        s.db.add(user)
        s.db.flush()
    s.users[name] = user
    return user


def _seed_worklists(s: _EntrySeeder) -> None:
    d = s.dictionary("worklist")
    for mnemonic, name, source, criteria, auto, file_number, coder, sub_file in WORKLISTS:
        attrs: dict[str, Any] = {
            "criteria_type": criteria,
            "auto_compile": auto,
            "generate_file_number": file_number if source == "User-Defined" else None,
            "suppress_viewed_worked": None,
            "copy_from": "",
            "desktop_coder": coder,
            "desktop_sub_file": sub_file,
        }
        main = {
            "mnemonic": mnemonic, "active": True, "name": name, "source": source,
            "criteria_type": criteria, "auto_compile": auto,
        }
        created, user = USER_DEFINED_CREATED.get(mnemonic, (STANDARD_LOAD, "Mt,Meditech"))
        history: list[tuple[Any, ...]] = [(created, "new", "Main", user, main)]
        if mnemonic == ".HCPCS DISCR":
            stamp, device = HCPCS_DISCR_RELOAD
            history.append((stamp, "new", "Main", "Mt,Meditech", main, device))
        s.entry(d, mnemonic, name, source=source, attributes=attrs, history=history)


def _seed_worklist_groups(s: _EntrySeeder) -> None:
    d = s.dictionary("worklist-group")
    for mnemonic, name, stamp, worklists in WORKLIST_GROUPS:
        s.entry(
            d, mnemonic, name, source="Standard", attributes={"worklists": worklists},
            history=[(stamp, "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": name})],
        )


def _seed_user_preferences(s: _EntrySeeder) -> None:
    d = s.dictionary("user-preferences")
    for name, created in USER_PREFERENCES:
        user = _staff(s, name)
        s.entry(
            d, user.mnemonic, user.name, source="Customer",
            history=[(created, "new", "Main", "Okafor,Renata", {"mnemonic": user.mnemonic, "active": True, "name": user.name})],
        )
