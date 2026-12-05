"""dictionary numeric mnemonic sort

Revision ID: a3c91d0e5b27
Revises: 7ce4346b717e
Create Date: 2026-12-05 21:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a3c91d0e5b27'
down_revision: Union[str, None] = '7ce4346b717e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('dictionaries', schema=None) as batch_op:
        batch_op.add_column(sa.Column('numeric_keys', sa.Boolean(), nullable=False, server_default=sa.false()))
    with op.batch_alter_table('dictionary_entries', schema=None) as batch_op:
        batch_op.add_column(sa.Column('sort_mnemonic', sa.String(length=40), nullable=False, server_default=''))
    op.execute("UPDATE dictionary_entries SET sort_mnemonic = search_mnemonic")
    with op.batch_alter_table('dictionary_entries', schema=None) as batch_op:
        batch_op.create_index(
            'ix_dictionary_entries_sort_key', ['dictionary_id', 'version', 'sort_mnemonic', 'id'], unique=False
        )


def downgrade() -> None:
    with op.batch_alter_table('dictionary_entries', schema=None) as batch_op:
        batch_op.drop_index('ix_dictionary_entries_sort_key')
        batch_op.drop_column('sort_mnemonic')
    with op.batch_alter_table('dictionaries', schema=None) as batch_op:
        batch_op.drop_column('numeric_keys')
