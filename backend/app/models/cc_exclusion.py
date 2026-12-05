"""Complication/comorbidity designations and exclusions of each grouper version (MS-DRG CC
Exclusion List): per diagnosis its CC level and principal-diagnosis exclusion group, and per
group the secondary diagnoses that do not count as a CC with that principal diagnosis."""

from __future__ import annotations

from sqlalchemy import ForeignKey, Index, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CcDiagnosis(Base):
    """Grouper attributes of one ICD-10-CM code in a grouper version: MDC as principal diagnosis,
    CC level as secondary diagnosis, exclusion group (grows with code sets)."""

    __tablename__ = "cc_diagnoses"
    __table_args__ = (UniqueConstraint("grouper_version_id", "code", name="uq_cc_diagnoses_version_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    grouper_version_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    code: Mapped[str] = mapped_column(String(16), nullable=False)
    # Major Diagnostic Category the code groups to as principal diagnosis ("6", "18").
    mdc: Mapped[str] = mapped_column(String(4), nullable=False)
    # "" (not a CC), CC, MCC
    cc_level: Mapped[str] = mapped_column(String(4), nullable=False, default="")
    # Exclusion group the code belongs to as a principal diagnosis.
    pdx_group: Mapped[int] = mapped_column(Integer, nullable=False)


class CcExclusion(Base):
    """A secondary diagnosis excluded as a CC for principal diagnoses of one exclusion group."""

    __tablename__ = "cc_exclusions"
    __table_args__ = (
        UniqueConstraint("grouper_version_id", "pdx_group", "code", name="uq_cc_exclusions_key"),
        Index("ix_cc_exclusions_version_code", "grouper_version_id", "code"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    grouper_version_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    pdx_group: Mapped[int] = mapped_column(Integer, nullable=False)
    code: Mapped[str] = mapped_column(String(16), nullable=False)
