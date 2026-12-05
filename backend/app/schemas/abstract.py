"""Schemas for an account's abstract (Summary, Enter/Edit Diagnoses, Enter/Edit HCPCS/CPTs, Edit Abstract,
Check Abstract, Projects, Special Studies) and ABS Inquiries (Transactions, Task History)."""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

Mnemonic = str
TxnType = Literal["Edit", "Late", "Ignored", "Status"]

MAX_CODES = 50
"""Most rows of one kind on an abstract (a domain bound: an abstract is coded by hand)."""


# --- Codes ---------------------------------------------------------------------------------------


class ReasonForVisitDxIn(BaseModel):
    """One Patient's Reason for Visit Diagnosis row as entered."""

    code: str = Field(description="ICD-10-CM code (ICD Diagnosis mnemonic).", examples=["A00.0"], min_length=1, max_length=16)
    alt: bool = Field(default=False, description="Alternate code set (Alt column).", examples=[False])
    admit: bool = Field(default=False, description="Admit diagnosis check box.", examples=[False])
    visit: bool = Field(default=True, description="Visit diagnosis check box.", examples=[True])
    add: bool = Field(default=False, description="Add to the Diagnosis list check box.", examples=[False])


class ReasonForVisitDxOut(ReasonForVisitDxIn):
    """A saved Patient's Reason for Visit Diagnosis row."""

    num: int = Field(description="Row number (1 = first reason for visit).", examples=[1], ge=1)
    name: str = Field(description="ICD Diagnosis name.", examples=["Cholera due to Vibrio cholerae 01, biovar cholerae"])
    effective_date: date | None = Field(description="Effective date (the account's admit date).", examples=["2026-07-07"])
    source: str = Field(description="Where the code came from (ABS = abstracting).", examples=["ABS"], max_length=8)


class DiagnosisIn(BaseModel):
    """One Diagnosis Data row as entered."""

    code: str = Field(description="ICD-10-CM code.", examples=["A01.09"], min_length=1, max_length=16)
    effective_date: date = Field(description="Effective Date the code list belongs to.", examples=["2026-07-07"])
    alt: bool = Field(default=False, description="Alternate code set (Alt field).", examples=[False])


class DiagnosisOut(DiagnosisIn):
    """A saved Diagnosis Data row."""

    num: int = Field(description="Row number within the abstract (1 = principal diagnosis).", examples=[1], ge=1)
    name: str = Field(description="ICD Diagnosis name.", examples=["Typhoid fever with other complications"])


class HcpcsIn(BaseModel):
    """One HCPCS/CPT line as entered on Enter/Edit HCPCS/CPTs."""

    service_date: date = Field(description="Date of service (* Date).", examples=["2026-07-07"])
    code: str = Field(description="HCPCS/CPT code.", examples=["00100"], min_length=1, max_length=16)
    quantity: int = Field(default=1, description="Units (Quantity).", examples=[1], ge=1, le=999)
    subcategory: str = Field(default="", description="Charge Category (revenue code) mnemonic.", examples=["0270"], max_length=8)
    asa_code: str = Field(default="", description="ASA code.", examples=[""], max_length=16)
    modifiers: list[Mnemonic] = Field(
        default_factory=list, description="HCPCS/CPT Modifier mnemonics, in order.", examples=[["AE"]], max_length=4
    )
    surgeons: list[Mnemonic] = Field(
        default_factory=list,
        description="MIS Provider mnemonics; the first is the principal surgeon.",
        examples=[["PIQ2680"]],
        max_length=6,
    )
    anesthesia: list[Mnemonic] = Field(
        default_factory=list, description="Anesthesia Type mnemonics.", examples=[["SPIMAC"]], max_length=6
    )
    anesthetists: list[Mnemonic] = Field(
        default_factory=list, description="MIS Provider mnemonics of the anesthetists.", examples=[[]], max_length=6
    )


class CodedName(BaseModel):
    """A looked-up mnemonic and its dictionary name."""

    mnemonic: str = Field(description="Dictionary mnemonic.", examples=["AE"], max_length=16)
    name: str = Field(description="Dictionary name.", examples=["REGISTERED DIETICIAN"])


class HcpcsOut(BaseModel):
    """A saved HCPCS/CPT line."""

    num: int = Field(description="Row number (Num).", examples=[1], ge=1)
    service_date: date = Field(description="Date of service.", examples=["2026-07-07"])
    code: str = Field(description="HCPCS/CPT code.", examples=["00100"])
    name: str = Field(description="HCPCS/CPT name.", examples=["ANESTH SALIVARY GLAND"])
    level: str = Field(description="HCPCS level (I = CPT, II = HCPCS).", examples=["I"], max_length=4)
    quantity: int = Field(description="Units.", examples=[1], ge=1)
    subcategory: CodedName | None = Field(description="Charge Category (Subcategory) and its name.", examples=[None])
    asa_code: str = Field(description="ASA code.", examples=[""])
    asc_group: str = Field(description="ASC group of the code (blank when none).", examples=[""])
    modifiers: list[CodedName] = Field(description="Modifiers with names.")
    surgeons: list[CodedName] = Field(description="Surgeons; the first is the principal surgeon.")
    anesthesia: list[CodedName] = Field(description="Anesthesia types.")
    anesthetists: list[CodedName] = Field(description="Anesthetists.")
    source: str = Field(description="Src column (ABS = abstracting).", examples=["ABS"])


# --- Providers, projects, studies ------------------------------------------------------------------


class ProviderRef(BaseModel):
    """An MIS provider with the Specialty / Type lines shown under the provider field."""

    mnemonic: str = Field(description="MIS Provider mnemonic.", examples=["PIQ2680"], max_length=16)
    name: str = Field(description="Provider name LAST,FIRST.", examples=["Abbas,Fakhar"])
    specialty: str = Field(description="Specialty.", examples=["Internal Medicine"])
    provider_type: str = Field(description="Provider type.", examples=["Medical Resident"])


class ProvidersIn(BaseModel):
    """Provider tab fields (MIS Provider mnemonics; empty string clears a field)."""

    primary_care: str = Field(default="", description="Primary Care Provider.", examples=[""], max_length=16)
    attending: str = Field(default="", description="Attending Provider.", examples=["PIQ2680"], max_length=16)
    family: str = Field(default="", description="Family Provider.", examples=[""], max_length=16)
    referring: str = Field(default="", description="Referring Provider.", examples=[""], max_length=16)
    other: list[Mnemonic] = Field(default_factory=list, description="Other Providers.", examples=[[]], max_length=10)


class ProvidersOut(BaseModel):
    """Provider tab values with names."""

    primary_care: ProviderRef | None = Field(description="Primary Care Provider.")
    attending: ProviderRef | None = Field(description="Attending Provider.")
    family: ProviderRef | None = Field(description="Family Provider.")
    referring: ProviderRef | None = Field(description="Referring Provider.")
    other: list[ProviderRef] = Field(description="Other Providers.")


class ProjectIn(BaseModel):
    """A project on the account and its comment lines."""

    mnemonic: str = Field(description="Project dictionary mnemonic.", examples=["COD.COMM"], min_length=1, max_length=16)
    comments: list[str] = Field(
        default_factory=list, description="Comment lines (up to 6).", examples=[["Query sent to attending"]], max_length=6
    )


class ProjectOut(BaseModel):
    """A saved project row (Project Description | Assigned By | Last Edited By | Last Edit Dt/Tm)."""

    mnemonic: str = Field(description="Project mnemonic.", examples=["COD.COMM"])
    name: str = Field(description="Project Description.", examples=["Coding Comments"])
    assigned_by: str = Field(description="User who added the project.", examples=["Bramwell,Hollis"])
    last_edited_by: str = Field(description="User who last changed its comments (blank until edited).", examples=[""])
    last_edit_at: datetime | None = Field(description="When its comments were last changed (UTC).", examples=[None])
    comments: list[str] = Field(description="Comment lines.", examples=[[]])


class AbstractOut(BaseModel):
    """An account's abstract: every section the coder desktop's abstract screens show."""

    account_number: str = Field(description="Account number.", examples=["V00000001651"])
    reason_for_visit: str = Field(description="Reason for Visit text.", examples=["VALIDATION"])
    drg_version: str = Field(description="DRG (grouper) version the ICD codes are read from.", examples=["43.1"])
    code_set: str = Field(description="Diagnosis code set.", examples=["ICD10"])
    hcpcs_version: str = Field(description="HCPCS/CPT Version.", examples=["20260101"])
    reason_for_visit_dx: list[ReasonForVisitDxOut] = Field(description="Patient's Reason for Visit Diagnosis rows.")
    diagnoses: list[DiagnosisOut] = Field(description="Diagnosis Data rows, by effective date then number.")
    hcpcs: list[HcpcsOut] = Field(description="HCPCS/CPT lines.")
    providers: ProvidersOut = Field(description="Provider tab.")
    projects: list[ProjectOut] = Field(description="Projects (Total Projects).")
    special_studies: list[CodedName] = Field(description="Special Studies.")
    studies_edited_at: datetime | None = Field(description="Special Studies Last Edit Dt/Tm (UTC).", examples=[None])
    studies_edited_by: str = Field(description="Special Studies Last User.", examples=[""])
    last_edit_at: datetime | None = Field(description="When the abstract was last saved (UTC).", examples=[None])
    last_user: str = Field(description="Who last saved the abstract.", examples=[""])


class AbstractUpdate(BaseModel):
    """Sections to save; an omitted section is left as it is, a given list replaces the saved one."""

    reason_for_visit: str | None = Field(default=None, description="Reason for Visit text.", examples=["VALIDATION"], max_length=80)
    reason_for_visit_dx: list[ReasonForVisitDxIn] | None = Field(
        default=None, description="Patient's Reason for Visit Diagnosis rows, in order.", max_length=MAX_CODES
    )
    diagnoses: list[DiagnosisIn] | None = Field(default=None, description="Diagnosis Data rows, in order.", max_length=MAX_CODES)
    hcpcs: list[HcpcsIn] | None = Field(default=None, description="HCPCS/CPT lines, in order.", max_length=MAX_CODES)
    providers: ProvidersIn | None = Field(default=None, description="Provider tab.")
    projects: list[ProjectIn] | None = Field(default=None, description="Projects, in order.", max_length=20)
    special_studies: list[Mnemonic] | None = Field(
        default=None, description="Special Study mnemonics, in order.", examples=[[]], max_length=20
    )


# --- Check Abstract ------------------------------------------------------------------------------


class CheckRow(BaseModel):
    """One Warning/Rejection List row."""

    screen: str = Field(description="Abstract screen the check belongs to.", examples=["Diagnoses"])
    check_type: str = Field(description="Type column.", examples=["Check"])
    action: Literal["Reject", "Warning"] = Field(description="Reject blocks finalizing; Warning can be overridden.", examples=["Reject"])
    level: Literal["Field", "Final"] = Field(description="When the check runs.", examples=["Final"])
    description: str = Field(description="What is missing or wrong.", examples=["Primary Diagnosis is missing"])


class CheckList(BaseModel):
    """Warning/Rejection List of the abstract, grouped by screen in screen order."""

    items: list[CheckRow] = Field(description="Failed checks.")


# --- ABS Inquiries -------------------------------------------------------------------------------


class InquiryTransaction(BaseModel):
    """One Transactions row."""

    id: int = Field(description="Transaction id.", examples=[1], ge=1)
    txn_at: datetime = Field(description="Txn Date (UTC).", examples=["2026-07-07T18:02:00"])
    txn_type: TxnType = Field(description="Type.", examples=["Edit"])
    field: str = Field(description="Field changed.", examples=["Diagnosis 1"])
    from_value: str = Field(description="Value before.", examples=[""])
    to_value: str = Field(description="Value after.", examples=["A01.09"])
    user: str = Field(description="User who made the change.", examples=["Bramwell,Hollis"])
    source: str = Field(description="Source of the change (detail field).", examples=["Enter/Edit Diagnoses"])
    procedure: str = Field(description="Procedure that wrote it (detail field).", examples=["ABS.PAT.edit"])


class InquiryTransactionPage(BaseModel):
    """Keyset page of transactions, oldest first."""

    items: list[InquiryTransaction] = Field(description="Transactions on this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


class CodingTaskRow(BaseModel):
    """One Coding Tasks row."""

    id: int = Field(description="Task id.", examples=[1], ge=1)
    task_at: datetime = Field(description="Date (UTC).", examples=["2026-07-29T14:10:00"])
    task_type: str = Field(description="Type.", examples=["Coding Query"])
    to: str = Field(description="Recipient.", examples=["Delacroix,Rafe"])
    assigned: str = Field(description="Assigned user (blank when unassigned).", examples=[""])
    subject: str = Field(description="Subject.", examples=["Clarify principal diagnosis"])
    status: str = Field(description="Status.", examples=["Open"])


class CodingTaskPage(BaseModel):
    """Keyset page of coding tasks, oldest first."""

    items: list[CodingTaskRow] = Field(description="Tasks on this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])
