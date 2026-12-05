"""dictionary version dictionary and entry category

Revision ID: b4d2e7f81c36
Revises: a3c91d0e5b27
Create Date: 2026-12-05 22:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b4d2e7f81c36'
down_revision: Union[str, None] = 'a3c91d0e5b27'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('dictionaries', schema=None) as batch_op:
        batch_op.add_column(sa.Column('version_dictionary', sa.String(length=64), nullable=True))
    with op.batch_alter_table('dictionary_entries', schema=None) as batch_op:
        batch_op.add_column(sa.Column('category', sa.String(length=16), nullable=False, server_default=''))
        batch_op.create_index(
            'ix_dictionary_entries_category_key',
            ['dictionary_id', 'version', 'category', 'sort_mnemonic', 'id'],
            unique=False,
        )


def downgrade() -> None:
    with op.batch_alter_table('dictionary_entries', schema=None) as batch_op:
        batch_op.drop_index('ix_dictionary_entries_category_key')
        batch_op.drop_column('category')
    with op.batch_alter_table('dictionaries', schema=None) as batch_op:
        batch_op.drop_column('version_dictionary')
