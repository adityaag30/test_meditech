"""Schemas for the bounded reference catalogs (facilities, staff, grouper versions)."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class FacilityOut(BaseModel):
    """One MIS Facility dictionary row."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Internal facility identifier.", examples=[2], ge=1)
    mnemonic: str = Field(description="Facility mnemonic.", examples=["MCBV"], min_length=1, max_length=16)
    name: str = Field(
        description="Facility name.", examples=["Marlowe Coast Bayview Hospital"], min_length=1, max_length=80
    )
    him_dept: str = Field(description="HIM department the facility belongs to.", examples=["SEFHIM"], max_length=16)
    acct_prefix: str = Field(description="Account number prefix of the facility.", examples=["V"], max_length=4)
    active: bool = Field(description="Whether the facility is active.", examples=[True])
    is_hospital: bool = Field(description="Whether the facility is an inpatient hospital.", examples=[True])


class FacilityPage(BaseModel):
    """Keyset page of the MIS Facility Lookup."""

    items: list[FacilityOut] = Field(description="Facilities on this page, in the requested order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; null on the last page.", examples=[None]
    )


class StaffUserOut(BaseModel):
    """A staff member (the signed-on user for `/users/me`)."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Internal user identifier.", examples=[1], ge=1)
    mnemonic: str = Field(description="User mnemonic.", examples=["HBR4417"], max_length=16)
    name: str = Field(description="Name as Last,First.", examples=["Bramwell,Hollis"], max_length=80)
    initials: str = Field(description="Initials shown on the User tile.", examples=["HB"], max_length=4)
    is_provider: bool = Field(description="Whether the user is a provider.", examples=[False])
    default_device: str = Field(
        description="Client device the user signs on from (recorded in dictionary history).",
        examples=["MCWQUAP36EFL2"],
        max_length=24,
    )


class StaffUserPage(BaseModel):
    """Page of the Person Lookup."""

    items: list[StaffUserOut] = Field(description="Staff members on this page, in the requested order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; null on the last page.", examples=[None]
    )


class GrouperVersionOut(BaseModel):
    """A grouper / code-set version."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Internal identifier.", examples=[9], ge=1)
    mnemonic: str = Field(description="Version mnemonic.", examples=["43.1"], max_length=8)
    name: str = Field(description="Version name.", examples=["Version 43.1"], max_length=40)
    code_set: str = Field(description="Diagnosis / procedure code set.", examples=["ICD10"], max_length=8)
    effective_date: date = Field(description="Date the version takes effect.", examples=["2026-04-01"])


class GrouperVersionPage(BaseModel):
    """Keyset page of the Grouper Version Lookup."""

    items: list[GrouperVersionOut] = Field(description="Versions on this page, in the requested order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; null on the last page.", examples=[None]
    )
