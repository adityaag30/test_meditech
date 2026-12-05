"""General Equivalency Mappings (GEMs) between ICD-9-CM and ICD-10 codes, loaded with a
grouper update ("Load GEMs if available")."""

from __future__ import annotations

from sqlalchemy import Boolean, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class GemMapping(Base):
    """One row of a GEMs file: a source code and one of its target codes (growing)."""

    __tablename__ = "gem_mappings"
    __table_args__ = (
        Index("ix_gem_mappings_lookup", "file_type", "from_version_id", "source_code", "id"),
        Index("ix_gem_mappings_versions", "file_type", "from_version_id", "to_version_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # dx_9_10, dx_10_9, pcs_9_10, pcs_10_9
    file_type: Mapped[str] = mapped_column(String(8), nullable=False)
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    from_version_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    to_version_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_code: Mapped[str] = mapped_column(String(16), nullable=False)
    target_code: Mapped[str] = mapped_column(String(16), nullable=False)
    # Title of the ICD-9-CM side (ICD-10 titles come from the ICD dictionaries).
    icd9_name: Mapped[str] = mapped_column(String(160), nullable=False)
    approximate: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    no_map: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    combination: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    scenario: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    choice_list: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    # Entered through GEMs Overrides rather than loaded from the file.
    override: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
