"""drop grouper_versions: the Grouper Version Dictionary entries are the one record of each version

Revision ID: e7b3c9d1f5a2
Revises: d2a6f0c4e8b1
Create Date: 2026-12-06 10:10:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e7b3c9d1f5a2'
down_revision: Union[str, None] = 'd2a6f0c4e8b1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_VERSION_ENTRIES = """
    FROM dictionary_entries e
    JOIN dictionaries d ON d.id = e.dictionary_id AND d.slug = 'grouper-version'
    WHERE e.version = ''
"""


def upgrade() -> None:
    conn = op.get_bind()
    referencing = conn.execute(
        sa.text("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE '%REFERENCES grouper_versions%'")
    ).scalars().all()
    if referencing:
        raise RuntimeError(f'grouper_versions is still referenced by {", ".join(referencing)}')
    # Every row must already be a Grouper Version Dictionary entry, so nothing is lost.
    missing = conn.execute(
        sa.text(f'SELECT mnemonic FROM grouper_versions WHERE mnemonic NOT IN (SELECT e.mnemonic {_VERSION_ENTRIES})')
    ).scalars().all()
    if missing:
        raise RuntimeError(f'Grouper versions without a Grouper Version Dictionary entry: {", ".join(missing)}')
    with op.batch_alter_table('grouper_versions', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_grouper_versions_effective_date'))
    op.drop_table('grouper_versions')


def downgrade() -> None:
    op.create_table(
        'grouper_versions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('mnemonic', sa.String(length=8), nullable=False),
        sa.Column('name', sa.String(length=40), nullable=False),
        sa.Column('code_set', sa.String(length=8), nullable=False),
        sa.Column('effective_date', sa.Date(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('mnemonic'),
    )
    with op.batch_alter_table('grouper_versions', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_grouper_versions_effective_date'), ['effective_date'], unique=False)
    op.get_bind().execute(
        sa.text(
            'INSERT INTO grouper_versions (mnemonic, name, code_set, effective_date) '
            "SELECT e.mnemonic, e.name, json_extract(e.attributes, '$.code_set'), "
            f"json_extract(e.attributes, '$.effective_date') {_VERSION_ENTRIES}"
        )
    )
