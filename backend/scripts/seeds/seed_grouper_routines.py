"""Seed the grouper routines: WEB grouper versions, extra MS-DRG cost weights, CC designations and
exclusions, GEMs, grouper loads, abstracting system jobs and test patients. Idempotent: each part
skips rows that already exist."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any

from app.models import (
    AbsSystemJob,
    CcDiagnosis,
    CcExclusion,
    Dictionary,
    DictionaryEntry,
    Facility,
    GemMapping,
    GrouperLoad,
    GrouperWebVersion,
    StaffUser,
    TestPatient,
)
from app.services import test_patient_service
from app.services.grouper_routines_service import dictionary_progress
from app.services.reference_service import grouper_versions
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .grouper_routines_data import (
    GEMS,
    GROUPER_DRGS,
    MCC_CODES,
    MDC18_PREFIXES,
    NON_CC_PREFIXES,
    PCS_SHUNTS,
    PDX_GROUPS,
    WEB_VERSIONS,
)
from .seed_dictionaries import _EntrySeeder
from .seed_drg_dictionaries import _cost_rows

# Product dates are shown in EDT; the DB stores naive UTC.
_EDT = timedelta(hours=4)
_STATUS_DAY = date(2026, 8, 1)
_DEVICE = "MCWQBGC02EFL2"
_HOSPITALS = ["MCBV", "MCCH", "MCHL", "MCNG", "MCLU", "MCOM", "MCWB"]
_MIDNIGHT_JOBS = ["SCA Coding Index Maintenance", "RCR Review Flag", "Encoder History Purge"]
_DAILY_STEPS = ["Coding Stats: Finalized", "Coding Stats: Unfinalized", "Coding Stats: Other", "Productivity: Other"]


def _utc(day: date, hour: int, minute: int) -> datetime:
    return datetime(day.year, day.month, day.day, hour, minute) + _EDT


def seed_grouper_routines(db: Session, ctx: dict[str, Any]) -> None:
    _seed_web_versions(db)
    _seed_drgs(db, ctx)
    _seed_cc(db)
    _seed_gems(db)
    db.flush()
    _seed_loads(db)
    _seed_system_jobs(db)
    db.flush()
    _seed_test_patients(db)
    print("    Grouper routines: WEB versions, CC/GEMs, loads, system jobs, test patients seeded")


def _web_effective(mnemonic: str) -> tuple[date, str]:
    base = mnemonic.removesuffix("icd10")
    major, _, minor = base.partition(".")
    year = 2008 + int(major) - 26
    effective = date(year + 1, 4, 1) if minor else date(year, 10, 1)
    code_set = "ICD10" if int(major) >= 33 or mnemonic.endswith("icd10") else "ICD9"
    return effective, code_set


def _seed_web_versions(db: Session) -> None:
    for pos, mnemonic in enumerate(WEB_VERSIONS):
        if db.scalar(select(GrouperWebVersion.id).where(GrouperWebVersion.mnemonic == mnemonic)) is None:
            effective, code_set = _web_effective(mnemonic)
            db.add(GrouperWebVersion(mnemonic=mnemonic, position=pos, code_set=code_set, effective_date=effective))


def _seed_drgs(db: Session, ctx: dict[str, Any]) -> None:
    s = _EntrySeeder(db, ctx)
    cw = s.dictionary("drg-cost-weight-los")
    for version in [v.mnemonic for v in grouper_versions(db)]:
        for code, name, weight, alos, glos in GROUPER_DRGS:
            s.entry(
                cw, code, name, version=version, attributes={"data": _cost_rows(code, weight, alos, glos)},
                history=[("12/10/25 15:20", "new", "Main", "Mt,Meditech", {"mnemonic": code, "active": True}, "MCWQBGC01EFL2")],
            )


def _cc_attributes(code: str) -> tuple[str, str, int]:
    mdc = "18" if code.startswith(MDC18_PREFIXES) else "6"
    level = "MCC" if code in MCC_CODES else "" if code.startswith(NON_CC_PREFIXES) else "CC"
    return mdc, level, PDX_GROUPS.get(code[:3], 99)


def _seed_cc(db: Session) -> None:
    dx_id = db.scalar(select(Dictionary.id).where(Dictionary.slug == "icd-diagnosis"))
    for version in grouper_versions(db):
        if db.scalar(select(func.count()).where(CcDiagnosis.grouper_version_id == version.id)):
            continue
        codes = [
            e.mnemonic
            for e in db.scalars(
                select(DictionaryEntry).where(DictionaryEntry.dictionary_id == dx_id, DictionaryEntry.version == version.mnemonic)
            )
            if not e.attributes.get("descriptor_only")
        ]
        for code in codes:
            mdc, level, group = _cc_attributes(code)
            db.add(CcDiagnosis(grouper_version_id=version.id, code=code, mdc=mdc, cc_level=level, pdx_group=group))
        # A principal diagnosis's group excludes the CCs of its own category.
        for code in codes:
            mdc, level, group = _cc_attributes(code)
            if level:
                db.add(CcExclusion(grouper_version_id=version.id, pdx_group=group, code=code))


def _seed_gems(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(GemMapping)):
        return
    versions = {v.mnemonic: v for v in grouper_versions(db)}
    frm, to = versions["42"], versions["43"]
    for file_type, source, target, icd9_name, approximate in GEMS:
        db.add(GemMapping(
            file_type=file_type, from_version_id=frm.id, to_version_id=to.id, source_code=source, target_code=target,
            icd9_name=icd9_name, approximate=approximate, no_map=False, combination=False, scenario=0, choice_list=0,
            active=True, override=False,
        ))
    px_id = db.scalar(select(Dictionary.id).where(Dictionary.slug == "icd-procedure"))
    pcs = [
        e.mnemonic
        for e in db.scalars(
            select(DictionaryEntry).where(DictionaryEntry.dictionary_id == px_id, DictionaryEntry.version == "43")
        )
        if e.mnemonic.startswith("00160") and e.mnemonic[6] in PCS_SHUNTS
    ]
    for code in pcs:
        icd9, title = PCS_SHUNTS[code[6]]
        for file_type, source, target in (("pcs_10_9", code, icd9), ("pcs_9_10", icd9, code)):
            db.add(GemMapping(
                file_type=file_type, from_version_id=frm.id, to_version_id=to.id, source_code=source, target_code=target,
                icd9_name=title, approximate=True, no_map=False, combination=False, scenario=0, choice_list=0,
                active=True, override=False,
            ))


# (version, local start 'MM/DD/YY HH:MM', duration seconds, user, load programs, load GEMs)
_LOADS = [
    ("39", "09/16/21 06:02", 412, "Okafor,Renata", True, False),
    ("39.1", "03/24/22 05:48", 388, "Okafor,Renata", True, False),
    ("40", "09/15/22 06:10", 436, "Lowell,Juniper", True, False),
    ("40.1", "03/23/23 05:55", 397, "Lowell,Juniper", True, False),
    ("41", "09/14/23 06:04", 451, "Okafor,Renata", True, False),
    ("41.1", "03/21/24 06:11", 403, "Lowell,Juniper", True, False),
    ("42.1", "03/20/25 05:58", 18, "Okafor,Renata", False, False),
    ("42.1", "03/20/25 06:07", 419, "Okafor,Renata", True, False),
    ("43", "09/18/25 06:03", 466, "Bramwell,Hollis", True, True),
    ("43.1", "03/26/26 06:00", 428, "Bramwell,Hollis", True, False),
]


def _seed_loads(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(GrouperLoad)):
        return
    versions = {v.mnemonic: v for v in grouper_versions(db)}
    users = {u.name: u for u in db.scalars(select(StaffUser))}
    for mnemonic, local, seconds, user, load_programs, gems in _LOADS:
        version = versions[mnemonic]
        started = datetime.strptime(local, "%m/%d/%y %H:%M") + _EDT
        load = GrouperLoad(
            grouper_version_id=version.id, user_id=users[user].id, started_at=started,
            ended_at=started + timedelta(seconds=seconds), status="Complete" if load_programs else "Downloaded",
            download_programs=True, load_programs=load_programs, download_instructions=True, load_gems=gems,
            created_at=started,
        )
        rows = dictionary_progress(db, version, load_programs)
        for pos, row in enumerate(rows):
            row.position = pos
            load.dictionaries.append(row)
        db.add(load)


def _job(fac: Facility | None, panel: str, **kw: Any) -> AbsSystemJob:
    end = kw.get("ended_at")
    return AbsSystemJob(
        facility_id=fac.id if fac else None, panel=panel, client=kw.pop("client", _DEVICE),
        last_updated_at=kw.pop("last_updated_at", end), **kw,
    )


def _seed_system_jobs(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(AbsSystemJob)):
        return
    facilities = {f.mnemonic: f for f in db.scalars(select(Facility))}
    for idx, mnemonic in enumerate(_HOSPITALS):
        fac = facilities[mnemonic]
        _seed_facility_jobs(db, fac, idx)
    for n in range(61):
        day = _STATUS_DAY - timedelta(days=61 - n)
        run = day + timedelta(days=1)
        start = _utc(run, 0, 2 + n % 3)
        db.add(_job(None, "capacity_stats", stats_date=day, status="Completed", started_at=start,
                    ended_at=start + timedelta(minutes=n % 2), job_description="Daily Capacity Statistics"))


def _seed_facility_jobs(db: Session, fac: Facility, idx: int) -> None:
    # Midnight runs: one per night for the last 61 nights, three jobs each.
    for n in range(61):
        night = _STATUS_DAY - timedelta(days=60 - n)
        start = _utc(night, 0, 15)
        parent = _job(fac, "midnight_run", stats_date=night, status="Completed", started_at=start, ended_at=start,
                      job_description="Midnight Run")
        db.add(parent)
        db.flush()
        for pos, name in enumerate(_MIDNIGHT_JOBS):
            db.add(_job(fac, "midnight_run", parent_id=parent.id, position=pos, stats_date=night, status="Completed",
                        started_at=start, ended_at=start, job_description=name))
    # Daily charge compiles stopped after 12/15/25 (charges posted through 12/14/25).
    for n in range(76):
        day = date(2025, 10, 1) + timedelta(days=n)
        start = _utc(day, 12, 40 + (n + idx) % 15)
        db.add(_job(fac, "daily_charge", stats_date=day, status="Completed", started_at=start, ended_at=start,
                    posted_through=day - timedelta(days=1), job_description="Daily Charge Txn Compile"))
    db.add(_job(fac, "submission", status="Not Started", job_description="Submission Files", client="",
                last_updated_at=None))
    # Daily statistics for 06/01/26 – 07/31/26: the compile and its four steps.
    for n in range(61):
        day = _STATUS_DAY - timedelta(days=61 - n)
        run = day + timedelta(days=1)
        long = (n + idx) % 4 == 0
        group = _job(fac, "daily_stats", stats_date=day, status="Completed", started_at=_utc(run, 0, 0),
                     ended_at=_utc(run, 0, 3 + (1 if long else 0)), job_description="Daily Statistics")
        db.add(group)
        db.flush()
        times = [(0, 0), (0, 0), (0, 2 if long else 1), (2, 2)]
        for pos, (name, (a, b)) in enumerate(zip(_DAILY_STEPS, times, strict=True)):
            db.add(_job(fac, "daily_stats", parent_id=group.id, position=pos, stats_date=day, status="Completed",
                        started_at=_utc(run, 0, a), ended_at=_utc(run, 0, b), job_description=name))
    # Monthly statistics: a calendar and a fiscal (JANDEC) compile per month, Aug 2025 – Jul 2026.
    for m in range(12):
        first = date(2025 + (7 + m) // 12, (7 + m) % 12 + 1, 1)
        last = (first.replace(day=28) + timedelta(days=4)).replace(day=1) - timedelta(days=1)
        run = last + timedelta(days=1)
        recent = m >= 9
        for fiscal, minute in (("JANDEC", 4 if recent else 1), ("", 4 if recent else 2)):
            start = _utc(run, 0, minute)
            db.add(_job(fac, "monthly_stats", stats_date=last, fiscal_calendar=fiscal, status="Completed",
                        started_at=start, ended_at=start + timedelta(minutes=1 if recent and fiscal else 0),
                        client=_DEVICE if recent else "", job_description="Monthly Statistics"))
    db.add(_job(fac, "yearly_stats", status="Not Started", job_description="Yearly Statistics", client="",
                last_updated_at=None))
    db.add(_job(fac, "stats_purge", stats_date=date(2026, 2, 1), status="Completed",
                started_at=_utc(date(2026, 2, 1), 1, 10), ended_at=_utc(date(2026, 2, 1), 1, 14),
                job_description="Statistics Purge"))


# (user, facility, reg type, class, patient class, admit, discharge, disposition, override, sex, age,
#  diagnoses [(code, poa)], procedures, local calculated 'MM/DD/YY HH:MM')
_TEST_CASES: list[tuple[Any, ...]] = [
    ("Lowell,Juniper", "MCHL", "IN", "01", "IN", date(2026, 6, 2), date(2026, 6, 9), "01", None, "M", 67,
     [("A02.1", "Y"), ("A01.02", "Y")], [], "06/11/26 09:42"),
    ("Okafor,Renata", "MCLU", "IN", "01", "IN", date(2026, 7, 6), date(2026, 7, 10), "06", None, "F", 54,
     [("A00.0", "Y"), ("A04.72", "N")], [], "07/14/26 14:05"),
    ("Bramwell,Hollis", "MCCH", "NB", "05", "IN", date(2026, 8, 12), date(2026, 8, 29), "01", "41", "F", 0,
     [("A00.1", "W")], ["0016078", "00160J4"], "08/01/26 18:58"),
]


def _seed_test_patients(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(TestPatient)):
        return
    users = {u.name: u for u in db.scalars(select(StaffUser))}
    facilities = {f.mnemonic: f for f in db.scalars(select(Facility))}
    versions = {v.mnemonic: v for v in grouper_versions(db)}
    for (user, fac, reg, fin, pclass, admit, disch, dispo, override, sex, age, dx, px, local) in _TEST_CASES:
        stamp = datetime.strptime(local, "%m/%d/%y %H:%M") + _EDT
        patient = TestPatient(
            user_id=users[user].id, facility_id=facilities[fac].id, reg_type=reg, financial_class=fin,
            patient_class=pclass, admit_date=admit, discharge_date=disch, disch_disposition=dispo,
            override_version_id=versions[override].id if override else None, birth_sex=sex, age=age,
            created_at=stamp - timedelta(minutes=6), updated_at=stamp,
        )
        db.add(patient)
        db.flush()
        test_patient_service.calculate(db, patient.id, [{"code": c, "poa": p} for c, p in dx], px)
        patient.calculated_at = stamp
        patient.updated_at = stamp
        db.flush()
