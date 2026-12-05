"""Patients and their registered accounts (visits). Shared by the Abstracting Coder Desktop,
Record Locator, Registration Management, Submission Management and the abstracting reports."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.reference import Facility


class Patient(Base):
    """One person known to the health system (growing). `mrn` is the medical record number."""

    __tablename__ = "patients"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mrn: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    emr_num: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    last_name: Mapped[str] = mapped_column(String(40), nullable=False)
    first_name: Mapped[str] = mapped_column(String(40), nullable=False)
    middle_name: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    prefix: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    suffix: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    pronouns: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    # "LAST,FIRST" upper-cased: the Name lookup key (prefix range scans).
    name_key: Mapped[str] = mapped_column(String(82), nullable=False, index=True)
    birthdate: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    birth_sex: Mapped[str] = mapped_column(String(1), nullable=False)
    legal_sex: Mapped[str] = mapped_column(String(10), nullable=False)
    mothers_name: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    vip: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    vip_comment: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    address: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    city: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    state: Mapped[str] = mapped_column(String(2), nullable=False, default="")
    zip: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    county: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    country: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    email: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    phone: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    phone_type: Mapped[str] = mapped_column(String(20), nullable=False, default="")

    accounts: Mapped[list[Account]] = relationship(back_populates="patient")


class Account(Base):
    """One registration (visit) of a patient at a facility (growing). Abstracts hang off it."""

    __tablename__ = "accounts"
    __table_args__ = (Index("ix_accounts_patient_account", "patient_id", "account_number"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_number: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    facility_id: Mapped[int] = mapped_column(ForeignKey("facilities.id"), nullable=False, index=True)
    # REF, ER, IN, SDC, RCR, CLI
    reg_type: Mapped[str] = mapped_column(String(8), nullable=False, index=True)
    # Patient Class dictionary mnemonic (CLIENT, ER, IN, …).
    patient_class: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    # Registration status: ADM, DIS, DEP, PRE.
    status: Mapped[str] = mapped_column(String(8), nullable=False)
    location: Mapped[str] = mapped_column(String(16), nullable=False)
    location_name: Mapped[str] = mapped_column(String(40), nullable=False)
    room_bed: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    initial_location: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    admit_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    discharge_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, index=True)
    discharge_disposition: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    # ABS (abstract) status: None, Ready, Final.
    abs_status: Mapped[str] = mapped_column(String(12), nullable=False, index=True)
    financial_class: Mapped[str] = mapped_column(String(40), nullable=False)
    primary_insurance: Mapped[str] = mapped_column(String(60), nullable=False)
    client: Mapped[str] = mapped_column(String(60), nullable=False, default="")
    total_amount: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    # Referral facility / source of the account (selection-file data fields "Acct Ref Facility" /
    # "Acct Ref Source"); null when the account was not referred.
    ref_facility: Mapped[str | None] = mapped_column(String(16), nullable=True)
    referral_source: Mapped[str | None] = mapped_column(String(16), nullable=True)
    last_accessed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    patient: Mapped[Patient] = relationship(back_populates="accounts")
    facility: Mapped[Facility] = relationship()
