"""Schemas for Registration Management: Account Lookup (all search modes), visit data view,
account FPOC questionnaire and the home worklist tree."""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

RegistrationLookupKey = Literal[
    "account_num", "med_rec_num", "emr_num", "name", "phone", "policy_num", "birthdate", "email", "accessed"
]


class RegistrationLookupRow(BaseModel):
    """One Account Lookup row plus the two-column detail block shown for the highlighted row."""

    account_number: str = Field(description="Account number.", examples=["D00000006670"], max_length=16)
    name: str = Field(description="Patient name as LAST,FIRST (upper case).", examples=["ASHWORTH,EDMUND"], max_length=82)
    birthdate: date = Field(description="Patient birthdate.", examples=["1992-01-21"])
    reg_type: str = Field(description="Registration status and type (Type column).", examples=["REG ER"], max_length=16)
    reg_date: datetime = Field(description="Registration date/time, UTC (Date column).", examples=["2026-08-01T08:07:00"])
    location: str = Field(description="Current / initial location mnemonic.", examples=["D.ED"], max_length=16)
    mrn: str = Field(description="Medical record number.", examples=["B000003708"], max_length=16)
    other_names: str = Field(description="Other names on file.", examples=[""], max_length=80)
    reg_type_name: str = Field(description="Registration Type dictionary name.", examples=["Emergency"], max_length=60)
    age: int = Field(description="Age in years today.", examples=[34], ge=0, le=130)
    birth_sex: str = Field(description="Birth sex (M / F / U).", examples=["M"], max_length=1)
    address: str = Field(description="Street address.", examples=["418 Saltmarsh Ln"], max_length=80)
    city_state_zip: str = Field(description="City, state and ZIP.", examples=["MARLOWE BAY, FL  33180"], max_length=60)
    phone: str = Field(description="Patient phone.", examples=["(305)555-0134"], max_length=20)
    conf_comm_addr: str = Field(description="Confidential communication address on file (Y / N).", examples=["N"], max_length=1)
    restrictions: str = Field(description="Release restrictions.", examples=[""], max_length=40)
    current_location: str = Field(description="Current location name.", examples=["EMERGENCY DEPARTMENT"], max_length=40)
    room_bed: str = Field(description="Room/bed.", examples=[""], max_length=16)
    initial_location: str = Field(description="Initial location name.", examples=[""], max_length=40)
    temp_loc: str = Field(description="Temporary location.", examples=[""], max_length=40)
    other_loc: str = Field(description="Other location.", examples=[""], max_length=40)
    vip: str = Field(description="VIP flag.", examples=[""], max_length=10)
    confidential: str = Field(description="Confidential flag.", examples=[""], max_length=8)
    client: str = Field(description="Client account.", examples=[""], max_length=60)
    acct_status: str = Field(description="Account (billing) status.", examples=["New"], max_length=16)


class RegistrationLookupPage(BaseModel):
    """Keyset page of the Registration Management Account Lookup."""

    items: list[RegistrationLookupRow] = Field(description="Accounts on this page, in the key's order.")
    next_cursor: str | None = Field(description="Opaque cursor of the next page; null on the last page.", examples=[None])


class GuarantorOut(BaseModel):
    """The account's guarantor (Guarantor section of the visit data)."""

    number: str = Field(description="Guarantor number.", examples=["GN00004204"], max_length=16)
    name: str = Field(description="Guarantor name.", examples=["ASHWORTH,EDMUND"], max_length=82)
    address: str = Field(description="Street address.", examples=["418 Saltmarsh Ln"], max_length=80)
    city_state_zip: str = Field(description="City, state and ZIP.", examples=["MARLOWE BAY, FL  33180"], max_length=60)
    home_phone: str = Field(description="Home phone.", examples=["(305)555-0134"], max_length=20)
    email: str = Field(description="Email.", examples=["e.ashworth@marlowecoast.invalid"], max_length=80)
    relationship: str = Field(description="Patient relationship to guarantor.", examples=["SELF/SAME AS PATIENT"], max_length=40)


class InsuranceOut(BaseModel):
    """One insurance of the account, in billing order."""

    seq: int = Field(description="Billing order (1 = primary).", examples=[1], ge=1, le=9)
    insurance: str = Field(description="Insurance name.", examples=["TIDEWATER HEALTH PPO"], max_length=60)
    subscriber: str = Field(description="Subscriber name.", examples=["ASHWORTH,EDMUND"], max_length=82)
    policy_number: str = Field(description="Policy number.", examples=["56790"], max_length=30)


class RegTypeHistoryOut(BaseModel):
    """One row of the Registration Type History."""

    reg_type: str = Field(description="Status and registration type.", examples=["REG ER"], max_length=12)
    reg_at: datetime = Field(description="Registration date/time, UTC.", examples=["2026-08-01T08:07:00"])
    dis_at: datetime | None = Field(description="Discharge date/time, UTC; null while open.", examples=[None])
    location: str = Field(description="Location mnemonic.", examples=["D.ED"], max_length=16)
    attending_provider: str = Field(description="Attending provider name.", examples=["Castellane,Ivo"], max_length=80)


class RegistrationFpoc(BaseModel):
    """FPOC questionnaire answers (Accessibility tab of the account's FPOC section)."""

    accessibility_needs: str = Field(default="", description="Does the patient have accessibility needs.", examples=["No"], max_length=20)
    accessibility_needs_detail: str = Field(default="", description="Accessibility needs.", examples=[""], max_length=120)
    language_services: str = Field(default="", description="Language services.", examples=[""], max_length=60)
    language_services_type: str = Field(default="", description="Language services type.", examples=[""], max_length=120)
    language_waiver_signed: str = Field(default="", description="If language services declined, was waiver signed.", examples=[""], max_length=20)
    other_aux_aids_detail: str = Field(default="", description="Other auxiliary aids detail.", examples=[""], max_length=120)
    additional_language_detail: str = Field(default="", description="Additional language services detail.", examples=[""], max_length=120)
    advance_directive: str = Field(default="", description="Do you have an advance directive.", examples=["No"], max_length=20)
    advance_directive_absent: str = Field(default="", description="In absence of advance directives, patient …", examples=["Does not wish to execute"], max_length=60)
    research_study: str = Field(default="", description="Patient in research study.", examples=[""], max_length=20)


class RegistrationVisitOut(BaseModel):
    """Visit data of one account: Visit Data, Guarantor, Insurance, Registration Type History, FPOC."""

    account_number: str = Field(description="Account number.", examples=["D00000006670"], max_length=16)
    admit_provider: str = Field(description="Admitting provider name.", examples=[""], max_length=80)
    attending_provider: str = Field(description="Attending provider name.", examples=[""], max_length=80)
    emergency_provider: str = Field(description="Emergency provider name.", examples=["Castellane,Ivo"], max_length=80)
    service: str = Field(description="Service.", examples=[""], max_length=40)
    admission_priority: str = Field(description="Admission priority mnemonic.", examples=["EM"], max_length=8)
    admission_source: str = Field(description="Admission source mnemonic.", examples=["CR"], max_length=8)
    critical_access_account: str = Field(description="Critical access account flag.", examples=[""], max_length=8)
    reason_for_visit: str = Field(description="Reason for visit.", examples=["Chest tightness"], max_length=80)
    visit_comment: str = Field(description="Visit comment.", examples=[""], max_length=120)
    special_indicators: str = Field(description="Special indicators shown in the banner.", examples=["None"], max_length=40)
    guarantor: GuarantorOut = Field(description="Guarantor.")
    insurances: list[InsuranceOut] = Field(description="Insurances in billing order (at most a few per account).")
    reg_type_history: list[RegTypeHistoryOut] = Field(description="Registration types held, oldest first.")
    fpoc: RegistrationFpoc = Field(description="FPOC questionnaire answers.")
