"""Schemas of Enter/Edit Test Patient Data."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

RegType = Literal["IN", "NB"]
BirthSex = Literal["F", "M", "U"]
Poa = Literal["Y", "N", "U", "W", "1", ""]


class RegistrationTypeOut(BaseModel):
    """A row of the Registration Type Lookup."""

    code: RegType = Field(description="Registration type mnemonic.", examples=["NB"])
    name: str = Field(description="Registration type name.", examples=["Newborn"])


class RegistrationTypePage(BaseModel):
    """Registration Type Lookup (two fixed rows; `next_cursor` always null)."""

    items: list[RegistrationTypeOut] = Field(description="Registration types in mnemonic order.")
    next_cursor: str | None = Field(description="Always null.", examples=[None])


class TestPatientIn(BaseModel):
    """Patient tab values (OK)."""

    facility: str = Field(description="Facility mnemonic.", examples=["MCCH"], min_length=1, max_length=16)
    reg_type: RegType = Field(description="Registration Type.", examples=["NB"])
    financial_class: str = Field(description="ABS Financial Class mnemonic.", examples=["05"], min_length=1, max_length=8)
    patient_class: str = Field(description="Patient Class mnemonic.", examples=["IN"], min_length=1, max_length=16)
    admit_date: dt.date = Field(description="Admit Date.", examples=["2026-08-12"])
    discharge_date: dt.date = Field(description="Discharge Date (not before Admit Date).", examples=["2026-08-29"])
    disch_disposition: str = Field(description="Discharge disposition code (UB-04).", examples=["01"], min_length=1, max_length=2)
    override_version: str | None = Field(
        default=None, description="Override Grouper Version; null groups with the Calculated Grouper Version.", examples=["41"], max_length=8
    )
    birth_sex: BirthSex = Field(description="Birth Sex (F, M, U).", examples=["F"])
    age: int = Field(description="Age in years.", examples=[0], ge=0, le=124)


class NamedRef(BaseModel):
    mnemonic: str = Field(description="Mnemonic.", examples=["MCCH"])
    name: str = Field(description="Name.", examples=["Marlowe Coast Cypress Hollow Hospital"])


class RegTypeRef(BaseModel):
    code: RegType = Field(description="Registration type.", examples=["NB"])
    name: str = Field(description="Name.", examples=["Newborn"])


class VersionRef(BaseModel):
    mnemonic: str = Field(description="Grouper version.", examples=["43.1"])
    code_set: str = Field(description="Code Set.", examples=["ICD10"])


class DiagnosisIn(BaseModel):
    code: str = Field(description="ICD-10-CM code.", examples=["A00.1"], min_length=1, max_length=16)
    poa: Poa = Field(default="", description="Present on admission.", examples=["W"])


class CalculateIn(BaseModel):
    """Test Case codes (Calculate DRG): principal diagnosis first."""

    diagnoses: list[DiagnosisIn] = Field(description="Diagnoses in sequence, principal first.", min_length=1, max_length=25)
    procedures: list[str] = Field(description="ICD-10-PCS procedure codes in sequence.", examples=[["0016078", "00160J4"]], max_length=25)


class DiagnosisOut(BaseModel):
    seq: int = Field(description="Num.", examples=[1], ge=1)
    code: str = Field(description="Code.", examples=["A00.1"])
    name: str = Field(description="Name.", examples=["Cholera due to Vibrio cholerae 01, biovar eltor"])
    complic_comorb: Literal["CC", "MCC", ""] = Field(description="Complic/Comorb of a secondary diagnosis.", examples=[""])
    hac: Literal["Yes", "No", ""] = Field(description="Hospital-acquired condition (after Calculate DRG).", examples=["No"])
    poa: Poa = Field(description="POA.", examples=["W"])


class ProcedureOut(BaseModel):
    seq: int = Field(description="Num.", examples=[1], ge=1)
    code: str = Field(description="Procedure.", examples=["0016078"])
    name: str = Field(description="Name.", examples=["Bypass Cerebral Ventricle to Bone Marrow with Autologous Tissue Substitute, Open Approach"])


class DrgResultOut(BaseModel):
    seq: int = Field(description="Num.", examples=[1], ge=1)
    grouper_name: str = Field(description="Grouper Name.", examples=["Medicare Claim DRG"])
    drg: str = Field(description="Code (DRG).", examples=["983"])
    cost_weight: float = Field(description="Cost Wt.", examples=[1.6681], ge=0)
    est_reimb: float = Field(description="Est Reimb.", examples=[0.0], ge=0)
    mdc: str = Field(description="MDC (3 digits).", examples=["006"])
    source: str = Field(description="Source.", examples=["Meditech"])


class DrgDetailOut(BaseModel):
    drg: str = Field(description="DRG.", examples=["983"])
    drg_name: str = Field(description="DRG Name.", examples=["EXTENSIVE O.R. PROCEDURES UNRELATED TO PRINCIPAL DIAGNOSIS WITHOUT CC/MCC"])
    mdc_name: str = Field(description="MDC Name.", examples=["DISEASES & DISORDERS OF THE DIGESTIVE SYSTEM"])
    arithmetic_los: str = Field(description="Arithmetic LOS.", examples=["2.7"])
    geometric_los: str = Field(description="Geometric LOS.", examples=["2.0"])
    short_stay_outlier_threshold: str = Field(description="Short Stay Outlier Threshold.", examples=[""])
    ipps_comparable_threshold: str = Field(description="IPPS Comparable Threshold.", examples=[""])


class TestPatientOut(BaseModel):
    """A test case with its codes and grouping results."""

    id: int = Field(description="Test case id.", examples=[7])
    facility: NamedRef = Field(description="Facility.")
    reg_type: RegTypeRef = Field(description="Registration Type.")
    financial_class: NamedRef = Field(description="ABS Financial Class.")
    patient_class: NamedRef = Field(description="Patient Class.")
    admit_date: dt.date = Field(description="Admit Date.", examples=["2026-08-12"])
    discharge_date: dt.date = Field(description="Discharge Date.", examples=["2026-08-29"])
    disch_disposition: str = Field(description="Disch Disposition.", examples=["01"])
    calculated_version: VersionRef | None = Field(description="Calculated Grouper Version (in effect on the Discharge Date).")
    override_version: VersionRef | None = Field(description="Override Grouper Version.")
    birth_sex: BirthSex = Field(description="Birth Sex.", examples=["F"])
    age: int = Field(description="Age.", examples=[0], ge=0)
    drg_version: str | None = Field(description="DRG Version the case groups with.", examples=["41"])
    diagnoses: list[DiagnosisOut] = Field(description="Diagnosis Data.")
    procedures: list[ProcedureOut] = Field(description="Procedure Data.")
    results: list[DrgResultOut] = Field(description="Grouper results of the last Calculate DRG.")
    drg_detail: DrgDetailOut | None = Field(description="DRG table of the first grouper result.")
    calculated_at: dt.datetime | None = Field(description="Last Calculate DRG (UTC).", examples=["2026-08-01T22:58:30"])
    updated_at: dt.datetime = Field(description="Last change (UTC).", examples=["2026-08-01T22:58:30"])
