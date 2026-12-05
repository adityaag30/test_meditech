"""selection files (criteria, facilities, compiled accounts), statistics criteria, account referral fields

Revision ID: c5d1e7a3b9f2
Revises: b4e6d2a8c3f1
Create Date: 2026-12-06 09:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c5d1e7a3b9f2'
down_revision: Union[str, None] = 'b4e6d2a8c3f1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _index(table: str, *cols: str, unique: bool = False) -> None:
    with op.batch_alter_table(table, schema=None) as batch_op:
        for col in cols:
            batch_op.create_index(batch_op.f(f'ix_{table}_{col}'), [col], unique=unique)


def upgrade() -> None:
    with op.batch_alter_table('accounts', schema=None) as batch_op:
        batch_op.add_column(sa.Column('ref_facility', sa.String(length=16), nullable=True))
        batch_op.add_column(sa.Column('referral_source', sa.String(length=16), nullable=True))

    op.create_table(
        'selection_files',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('kind', sa.String(length=16), nullable=False),
        sa.Column('file_number', sa.Integer(), nullable=True),
        sa.Column('title', sa.String(length=80), nullable=False),
        sa.Column('compile_type', sa.String(length=16), nullable=False),
        sa.Column('limit_type', sa.String(length=32), nullable=False),
        sa.Column('limit_within', sa.String(length=16), nullable=False),
        sa.Column('limit_count', sa.Integer(), nullable=True),
        sa.Column('copy_from_file_number', sa.Integer(), nullable=True),
        sa.Column('from_reg_date', sa.Date(), nullable=True),
        sa.Column('thru_reg_date', sa.Date(), nullable=True),
        sa.Column('from_discharge_date', sa.Date(), nullable=True),
        sa.Column('thru_discharge_date', sa.Date(), nullable=True),
        sa.Column('compile_status', sa.String(length=16), nullable=False),
        sa.Column('compiled_by_id', sa.Integer(), nullable=True),
        sa.Column('compile_device', sa.String(length=24), nullable=False),
        sa.Column('compile_started_at', sa.DateTime(), nullable=True),
        sa.Column('compile_completed_at', sa.DateTime(), nullable=True),
        sa.Column('total_count', sa.Integer(), nullable=True),
        sa.Column('accessible_count', sa.Integer(), nullable=True),
        sa.Column('last_accessed_at', sa.DateTime(), nullable=True),
        sa.Column('created_by_id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['compiled_by_id'], ['staff_users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['created_by_id'], ['staff_users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('selection_files', 'file_number', unique=True)
    _index('selection_files', 'compiled_by_id', 'created_by_id')
    op.create_index('ix_selection_files_kind_owner', 'selection_files', ['kind', 'created_by_id', 'updated_at'])

    op.create_table(
        'selection_file_facilities',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('selection_file_id', sa.Integer(), nullable=False),
        sa.Column('facility_id', sa.Integer(), nullable=False),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('compiled_count', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['selection_file_id'], ['selection_files.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['facility_id'], ['facilities.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('selection_file_id', 'facility_id', name='uq_selection_file_facility'),
    )
    _index('selection_file_facilities', 'selection_file_id', 'facility_id')

    op.create_table(
        'selection_file_fields',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('selection_file_id', sa.Integer(), nullable=False),
        sa.Column('section', sa.String(length=8), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.Column('field_key', sa.String(length=40), nullable=False),
        sa.Column('operator', sa.String(length=24), nullable=False),
        sa.Column('from_value', sa.String(length=80), nullable=False),
        sa.Column('thru_value', sa.String(length=80), nullable=False),
        sa.Column('thru_exact', sa.Boolean(), nullable=False),
        sa.Column('values', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['selection_file_id'], ['selection_files.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('selection_file_id', 'section', 'seq', name='uq_selection_file_field_seq'),
    )
    _index('selection_file_fields', 'selection_file_id')

    op.create_table(
        'selection_file_accounts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('selection_file_id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['selection_file_id'], ['selection_files.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('selection_file_id', 'seq', name='uq_selection_file_account_seq'),
    )
    _index('selection_file_accounts', 'selection_file_id', 'account_id')
    op.create_index(
        'ix_selection_file_accounts_file_account', 'selection_file_accounts', ['selection_file_id', 'account_id']
    )

    op.create_table(
        'statistics_criteria',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('from_date', sa.Date(), nullable=False),
        sa.Column('thru_date', sa.Date(), nullable=False),
        sa.Column('period', sa.String(length=8), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('statistics_criteria', 'user_id', unique=True)

    # Statistical Desktop grid: unfinalized counts per facility and registration day.
    op.create_index('ix_accounts_abs_status_admit', 'accounts', ['abs_status', 'admit_at', 'facility_id'])


def downgrade() -> None:
    op.drop_index('ix_accounts_abs_status_admit', table_name='accounts')
    op.drop_table('statistics_criteria')
    op.drop_table('selection_file_accounts')
    op.drop_table('selection_file_fields')
    op.drop_table('selection_file_facilities')
    op.drop_table('selection_files')
    with op.batch_alter_table('accounts', schema=None) as batch_op:
        batch_op.drop_column('referral_source')
        batch_op.drop_column('ref_facility')
