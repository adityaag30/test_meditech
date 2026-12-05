"""main menu launches, HIM departments and session context

Revision ID: f1a7c2d9e4b6
Revises: e8b4f2a61c93
Create Date: 2026-12-06 04:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f1a7c2d9e4b6'
down_revision: Union[str, None] = 'e8b4f2a61c93'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'him_departments',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('mnemonic', sa.String(length=16), nullable=False),
        sa.Column('name', sa.String(length=80), nullable=False),
        sa.Column('active', sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('mnemonic'),
    )
    with op.batch_alter_table('him_departments', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_him_departments_name'), ['name'], unique=False)

    op.create_table(
        'menu_launches',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('item_key', sa.String(length=80), nullable=False),
        sa.Column('launched_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('menu_launches', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_menu_launches_user_id'), ['user_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_menu_launches_item_key'), ['item_key'], unique=False)
        batch_op.create_index(batch_op.f('ix_menu_launches_launched_at'), ['launched_at'], unique=False)
        batch_op.create_index('ix_menu_launches_user_launched', ['user_id', 'launched_at', 'id'], unique=False)
        batch_op.create_index('ix_menu_launches_user_item', ['user_id', 'item_key', 'launched_at'], unique=False)

    op.create_table(
        'session_contexts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('facility_id', sa.Integer(), nullable=False),
        sa.Column('him_department_id', sa.Integer(), nullable=False),
        sa.Column('time_zone', sa.String(length=40), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['facility_id'], ['facilities.id']),
        sa.ForeignKeyConstraint(['him_department_id'], ['him_departments.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('session_contexts', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_session_contexts_user_id'), ['user_id'], unique=True)
        batch_op.create_index(batch_op.f('ix_session_contexts_facility_id'), ['facility_id'], unique=False)
        batch_op.create_index(
            batch_op.f('ix_session_contexts_him_department_id'), ['him_department_id'], unique=False
        )


def downgrade() -> None:
    with op.batch_alter_table('session_contexts', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_session_contexts_him_department_id'))
        batch_op.drop_index(batch_op.f('ix_session_contexts_facility_id'))
        batch_op.drop_index(batch_op.f('ix_session_contexts_user_id'))
    op.drop_table('session_contexts')
    with op.batch_alter_table('menu_launches', schema=None) as batch_op:
        batch_op.drop_index('ix_menu_launches_user_item')
        batch_op.drop_index('ix_menu_launches_user_launched')
        batch_op.drop_index(batch_op.f('ix_menu_launches_launched_at'))
        batch_op.drop_index(batch_op.f('ix_menu_launches_item_key'))
        batch_op.drop_index(batch_op.f('ix_menu_launches_user_id'))
    op.drop_table('menu_launches')
    with op.batch_alter_table('him_departments', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_him_departments_name'))
    op.drop_table('him_departments')
