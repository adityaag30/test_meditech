"""Test patients of Enter/Edit Test Patient Data: a test case's demographics, codes and the
DRG each grouper assigned. Kept apart from real patients and accounts (growing)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TestPatient(Base):
    """One test case entered for DRG grouping (growing: one per New Test)."""

    __tablename__ = "test_patients"
    __table_args__ = (Index("ix_test_patients_user_updated", "user_id", "updated_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    facility_id: Mapped[int] = mapped_column(ForeignKey("facilities.id"), nullable=False, index=True)
    # IN (Inpatient), NB (Newborn)
    reg_type: Mapped[str] = mapped_column(String(4), nullable=False)
    # ABS Financial Class dictionary mnemonic (01 … 99).
    financial_class: Mapped[str] = mapped_column(String(8), nullable=False)
    # Patient Class dictionary mnemonic (IN, ER, …).
    patient_class: Mapped[str] = mapped_column(String(16), nullable=False)
    admit_date: Mapped[date] = mapped_column(Date, nullable=False)
    discharge_date: Mapped[date] = mapped_column(Date, nullable=False)
    disch_disposition: Mapped[str] = mapped_column(String(4), nullable=False)
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    override_version_id: Mapped[int | None] = mapped_column(
        ForeignKey("dictionary_entries.id"), nullable=True, index=True
    )
    # F, M, U
    birth_sex: Mapped[str] = mapped_column(String(1), nullable=False)
    age: Mapped[int] = mapped_column(Integer, nullable=False)
    calculated_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    codes: Mapped[list["TestPatientCode"]] = relationship(
        back_populates="patient", cascade="all, delete-orphan", order_by="(TestPatientCode.kind, TestPatientCode.seq)"
    )
    results: Mapped[list["TestPatientDrgResult"]] = relationship(
        back_populates="patient", cascade="all, delete-orphan", order_by="TestPatientDrgResult.seq"
    )


class TestPatientCode(Base):
    """A diagnosis (`dx`) or procedure (`px`) of a test case, in entry order."""

    __tablename__ = "test_patient_codes"
    __table_args__ = (Index("ix_test_patient_codes_patient_kind_seq", "test_patient_id", "kind", "seq"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    test_patient_id: Mapped[int] = mapped_column(
        ForeignKey("test_patients.id", ondelete="CASCADE"), nullable=False, index=True
    )
    kind: Mapped[str] = mapped_column(String(2), nullable=False)
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
    code: Mapped[str] = mapped_column(String(16), nullable=False)
    # Present on admission (Y, N, U, W, 1); diagnoses only.
    poa: Mapped[str] = mapped_column(String(1), nullable=False, default="")

    patient: Mapped[TestPatient] = relationship(back_populates="codes")


class TestPatientDrgResult(Base):
    """The DRG one grouper assigned at the last Calculate DRG."""

    __tablename__ = "test_patient_drg_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    test_patient_id: Mapped[int] = mapped_column(
        ForeignKey("test_patients.id", ondelete="CASCADE"), nullable=False, index=True
    )
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
    grouper_name: Mapped[str] = mapped_column(String(60), nullable=False)
    drg_version: Mapped[str] = mapped_column(String(8), nullable=False)
    drg: Mapped[str] = mapped_column(String(8), nullable=False)
    cost_weight: Mapped[float] = mapped_column(Numeric(9, 4, asdecimal=False), nullable=False)
    est_reimb: Mapped[float] = mapped_column(Numeric(12, 2, asdecimal=False), nullable=False)
    mdc: Mapped[str] = mapped_column(String(4), nullable=False)
    source: Mapped[str] = mapped_column(String(16), nullable=False)

    patient: Mapped[TestPatient] = relationship(back_populates="results")
