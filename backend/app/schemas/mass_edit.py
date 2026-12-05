"""Schemas of the ABS Dictionary Mass Edit Routine (one edit applied to many Patient Classes)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Selection = Literal["all", "select"]
ExistingScreens = Literal["keep", "add_missing", "add_and_update", "overwrite"]
SendMessage = Literal["Yes - Always Send", "No"]


class RehabScreenMassEdit(BaseModel):
    """Add Inpatient Rehab Dxs Screen to the chosen Patient Class dictionary entries."""

    patient_class_selection: Selection = Field(
        description="`all`: every patient class except `patient_classes`; `select`: only `patient_classes`.",
        examples=["all"],
    )
    patient_classes: list[str] = Field(
        default_factory=list,
        description="Patient class mnemonics excluded (`all`) or included (`select`).",
        examples=[["AMB", "CLIENT"]],
        max_length=200,
    )
    facility_selection: Selection = Field(
        description="`all`: classes active at any facility except `facilities`; `select`: at any of `facilities`.",
        examples=["all"],
    )
    facilities: list[str] = Field(
        default_factory=list,
        description="Facility mnemonics excluded (`all`) or included (`select`).",
        examples=[["MCCH"]],
        max_length=200,
    )
    hot_key: str = Field(default="", description="Hot Key of the body button (one letter or digit).", examples=["A"], max_length=1)
    label: str = Field(description="Label of the body button.", examples=["Rehab Dxs"], min_length=1, max_length=30)
    customer_defined_screen: str = Field(
        default="", description="Customer-Defined Screen mnemonic (empty for none).", examples=["1CWSORDERS"], max_length=40
    )
    send_message: SendMessage = Field(
        default="Yes - Always Send", description="Send Message When Edits Are Saved.", examples=["Yes - Always Send"]
    )
    workload_recipient_group: str = Field(
        default="",
        description="Workload Recipient Group mnemonic; required unless `send_message` is `No`.",
        examples=["IRFPPSCMHL"],
        max_length=40,
    )
    email_notification: bool | None = Field(default=None, description="Email Notification.", examples=[None])
    existing_screens: ExistingScreens = Field(
        default="keep",
        description=(
            "For classes that already have the screen: `keep` existing settings, `add_missing` "
            "settings only, `add_and_update` existing settings, or `overwrite` all settings."
        ),
        examples=["add_and_update"],
    )


class MassEditEntry(BaseModel):
    """A patient class the routine looked at."""

    mnemonic: str = Field(description="Patient class mnemonic.", examples=["IN"], max_length=40)
    name: str = Field(description="Patient class name.", examples=["Inpatients"], max_length=120)


class MassEditResult(BaseModel):
    """Which patient classes changed (each with a Dictionary History row) and which did not."""

    updated: list[MassEditEntry] = Field(description="Classes whose screen settings changed.")
    unchanged: list[MassEditEntry] = Field(description="Classes in scope that needed no change.")
