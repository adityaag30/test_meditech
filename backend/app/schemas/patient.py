"""Schemas for patients, accounts (Account Lookup, patient banner, Reg Info) and the Coder Desktop
worklist tree."""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

AccountLookupKey = Literal["name", "account_num", "med_rec_num", "emr_num", "birthdate", "accessed"]


class AccountLookupRow(BaseModel):
    """One Account Lookup row plus the detail grid shown under the list for the highlighted row."""

    account_number: str = Field(description="Account number.", examples=["V00000001635"], max_length=16)
    name: str = Field(description="Patient name as LAST,FIRST.", examples=["Arden,Zion"], max_length=82)
    birthdate: date = Field(description="Patient birthdate.", examples=["2000-07-08"])
    reg_date: datetime = Field(description="Registration (admit) date/time, UTC (the Date column).", examples=["2026-07-07T17:46:00"])
    mrn: str = Field(description="Medical record number (Med Rec Num).", examples=["B000000813"], max_length=16)
    abs_status: str = Field(description="Abstract status.", examples=["None"], max_length=12)
    reg_type: str = Field(description="Registration type.", examples=["REF"], max_length=8)
    age: int = Field(description="Age in years today.", examples=[26], ge=0, le=130)
    birth_sex: str = Field(description="Birth sex (M / F / U).", examples=["F"], max_length=1)
    other_names: str = Field(description="Other names on file (blank when none).", examples=[""], max_length=80)
    patient_class: str = Field(description="Patient Class dictionary name.", examples=["Client"], max_length=40)
    financial_class: str = Field(description="Financial class.", examples=["SELF PAY"], max_length=40)
    registered_date: datetime = Field(description="Registered date/time, UTC.", examples=["2026-07-07T17:46:00"])
    discharge_disposition: str = Field(
        description="Discharge disposition (Dis Disposition).", examples=["Home or Self"], max_length=40
    )
    length_of_stay: int | None = Field(
        description="Length of stay in days (null while the patient is still in house).", examples=[1], ge=0
    )
    current_location: str = Field(description="Current location name.", examples=["LABORATORY"], max_length=40)
    room_bed: str = Field(description="Room/bed (blank for outpatients).", examples=[""], max_length=16)
    initial_location: str = Field(description="Initial location name.", examples=[""], max_length=40)
    other_loc: str = Field(description="Other location (blank when none).", examples=[""], max_length=40)
    client: str = Field(description="Client account billed for the visit.", examples=["BAYVIEW EMPLOYEE HEALTH"])
    total_amount: float | None = Field(description="Total charges ($); null when none posted.", examples=[None])


class AccountLookupPage(BaseModel):
    """Keyset page of the Account Lookup."""

    items: list[AccountLookupRow] = Field(description="Accounts on this page, in the lookup key's order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; null on the last page.", examples=[None]
    )


class AccountDetail(BaseModel):
    """An account with its patient: the coder desktop's patient banner and Reg Info screens."""

    account_number: str = Field(description="Account number.", examples=["V00000001651"], max_length=16)
    facility: str = Field(description="Facility mnemonic.", examples=["MCBV"], max_length=16)
    facility_name: str = Field(description="Facility name.", examples=["Marlowe Coast Bayview Hospital"])
    reg_type: str = Field(description="Registration type.", examples=["REF"], max_length=8)
    status: str = Field(description="Registration status (ADM / DIS / DEP / PRE).", examples=["DEP"], max_length=8)
    location: str = Field(description="Location mnemonic.", examples=["V.LAB"], max_length=16)
    location_name: str = Field(description="Location name.", examples=["LABORATORY"], max_length=40)
    patient_class: str = Field(description="Patient Class mnemonic.", examples=["CLIENT"], max_length=16)
    patient_class_name: str = Field(description="Patient Class name.", examples=["Client"], max_length=40)
    admit_at: datetime = Field(description="Admit / service start, UTC.", examples=["2026-07-07T17:46:00"])
    discharge_at: datetime | None = Field(
        description="Discharge / departure, UTC; null while in house.", examples=["2026-07-07T17:47:00"]
    )
    length_of_stay: int | None = Field(description="Length of stay in days.", examples=[1], ge=0)
    age_at_reg: int = Field(description="Age at registration in years.", examples=[35], ge=0, le=130)
    abs_status: str = Field(description="Abstract status.", examples=["None"], max_length=12)
    financial_class: str = Field(description="Financial class.", examples=["SELF PAY"], max_length=40)
    primary_insurance: str = Field(description="Primary insurance.", examples=["SYSTEM ASSIGNED CODE"])
    client: str = Field(description="Client account.", examples=["BAYVIEW EMPLOYEE HEALTH"])
    discharge_disposition: str = Field(description="Discharge disposition.", examples=["Home or Self"])
    mrn: str = Field(description="Medical record number.", examples=["B000000815"], max_length=16)
    emr_num: str = Field(description="EMR (enterprise) number.", examples=["M00000817"], max_length=16)
    last_name: str = Field(description="Last name.", examples=["Arden"], max_length=40)
    first_name: str = Field(description="First name.", examples=["Zion"], max_length=40)
    middle_name: str = Field(description="Middle name.", examples=[""], max_length=40)
    prefix: str = Field(description="Name prefix.", examples=[""], max_length=10)
    suffix: str = Field(description="Name suffix.", examples=[""], max_length=10)
    pronouns: str = Field(description="Pronouns.", examples=[""], max_length=20)
    birthdate: date = Field(description="Birthdate.", examples=["1990-07-08"])
    age: int = Field(description="Age in years today.", examples=[36], ge=0, le=130)
    birth_sex: str = Field(description="Birth sex (M / F / U).", examples=["M"], max_length=1)
    legal_sex: str = Field(description="Legal sex.", examples=["Male"], max_length=10)
    mothers_name: str = Field(description="Mother's name.", examples=[""], max_length=80)
    vip: str = Field(description="VIP flag.", examples=[""], max_length=10)
    vip_comment: str = Field(description="VIP comment.", examples=[""], max_length=80)
    address: str = Field(description="Street address.", examples=["418 Gull Point Rd"], max_length=80)
    city: str = Field(description="City.", examples=["Marlowe Bay"], max_length=40)
    state: str = Field(description="State.", examples=["FL"], max_length=2)
    zip: str = Field(description="ZIP code.", examples=["33180"], max_length=10)
    county: str = Field(description="County.", examples=["Seaview"], max_length=40)
    country: str = Field(description="Country.", examples=["USA"], max_length=40)
    email: str = Field(description="Email address.", examples=["z.arden@marlowecoast.invalid"], max_length=80)
    phone: str = Field(description="Phone number.", examples=["(305)555-0142"], max_length=20)
    phone_type: str = Field(description="Phone type.", examples=["Home"], max_length=20)
    last_accessed_at: datetime | None = Field(
        description="When the account was last opened on a coder desktop, UTC.", examples=[None]
    )


class AccountAccessed(BaseModel):
    """Result of recording that an account was opened."""

    account_number: str = Field(description="Account number.", examples=["V00000001651"], max_length=16)
    last_accessed_at: datetime = Field(description="Access time, UTC.", examples=["2026-08-01T12:30:00"])


class WorklistOut(BaseModel):
    """A worklist in the Coder Desktop home tree."""

    mnemonic: str = Field(description="ABS Worklist mnemonic.", examples=[".MAN LIST"], max_length=40)
    name: str = Field(description="Worklist name.", examples=["Manual List"], max_length=80)


class WorklistGroupOut(BaseModel):
    """A worklist group (tree node) with its worklists in tree order."""

    mnemonic: str = Field(description="ABS Worklist Group mnemonic.", examples=[".GENERAL"], max_length=40)
    name: str = Field(description="Group name.", examples=["General Worklists"], max_length=80)
    worklists: list[WorklistOut] = Field(description="Worklists of the group, in the group's order.")


class WorklistTree(BaseModel):
    """The Coder Desktop home view's worklist tree."""

    groups: list[WorklistGroupOut] = Field(description="Worklist groups in tree order.")
