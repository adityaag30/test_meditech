"""coder capacity overrides

Revision ID: c7e19a4d2b58
Revises: b4d2e7f81c36
Create Date: 2026-12-05 23:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c7e19a4d2b58'
down_revision: Union[str, None] = 'b4d2e7f81c36'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'coder_capacity_overrides',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('coder_id', sa.Integer(), nullable=False),
        sa.Column('day', sa.Date(), nullable=False),
        sa.Column('override_capacity', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['coder_id'], ['staff_users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('coder_id', 'day', name='uq_coder_capacity_overrides_coder_day'),
    )
    with op.batch_alter_table('coder_capacity_overrides', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_coder_capacity_overrides_coder_id'), ['coder_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_coder_capacity_overrides_day'), ['day'], unique=False)


def downgrade() -> None:
    with op.batch_alter_table('coder_capacity_overrides', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_coder_capacity_overrides_day'))
        batch_op.drop_index(batch_op.f('ix_coder_capacity_overrides_coder_id'))
    op.drop_table('coder_capacity_overrides')
