"""conversion runs and capacity recalculations

Revision ID: e8b4f2a61c93
Revises: d5a1c3e9f7b2
Create Date: 2026-12-06 03:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e8b4f2a61c93'
down_revision: Union[str, None] = 'd5a1c3e9f7b2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'conversion_runs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('volume', sa.Integer(), nullable=False),
        sa.Column('active', sa.Boolean(), nullable=False),
        sa.Column('description', sa.String(length=80), nullable=False),
        sa.Column('file_path', sa.String(length=160), nullable=False),
        sa.Column('file_name', sa.String(length=80), nullable=False),
        sa.Column('file_header', sa.String(length=80), nullable=False),
        sa.Column('file_creation_date', sa.Date(), nullable=True),
        sa.Column('accounts_in_file', sa.Integer(), nullable=True),
        sa.Column('save_as_external_file', sa.Boolean(), nullable=True),
        sa.Column('comment', sa.String(length=200), nullable=False),
        sa.Column('pre_load_errors_only', sa.Boolean(), nullable=True),
        sa.Column('disable_mutexes', sa.Boolean(), nullable=False),
        sa.Column('process_errors_as_warnings', sa.Boolean(), nullable=True),
        sa.Column('error_logging', sa.String(length=16), nullable=False),
        sa.Column('suppress_error_logging', sa.Boolean(), nullable=False),
        sa.Column('load_client', sa.String(length=40), nullable=False),
        sa.Column('allow_multi_processing', sa.Boolean(), nullable=True),
        sa.Column('multi_process_max_jobs', sa.Integer(), nullable=True),
        sa.Column('multi_process_group', sa.String(length=40), nullable=False),
        sa.Column('start_time', sa.DateTime(), nullable=True),
        sa.Column('end_time', sa.DateTime(), nullable=True),
        sa.Column('accounts_read', sa.Integer(), nullable=True),
        sa.Column('records_read', sa.Integer(), nullable=True),
        sa.Column('abs_objects', sa.Integer(), nullable=True),
        sa.Column('error_count', sa.Integer(), nullable=False),
        sa.Column('discrepancy_count', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=16), nullable=False),
        sa.Column('initialized_at', sa.DateTime(), nullable=True),
        sa.Column('initialized_by_id', sa.Integer(), nullable=True),
        sa.Column('created_by_id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['initialized_by_id'], ['staff_users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['created_by_id'], ['staff_users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('conversion_runs', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_conversion_runs_volume'), ['volume'], unique=True)
        batch_op.create_index('ix_conversion_runs_status_volume', ['status', 'volume'], unique=False)
        batch_op.create_index(batch_op.f('ix_conversion_runs_initialized_by_id'), ['initialized_by_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_conversion_runs_created_by_id'), ['created_by_id'], unique=False)

    op.create_table(
        'capacity_recalculations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('coder_id', sa.Integer(), nullable=False),
        sa.Column('begin_date', sa.Date(), nullable=False),
        sa.Column('end_date', sa.Date(), nullable=False),
        sa.Column('days', sa.Integer(), nullable=False),
        sa.Column('total_capacity', sa.Integer(), nullable=False),
        sa.Column('override_days', sa.Integer(), nullable=False),
        sa.Column('run_at', sa.DateTime(), nullable=False),
        sa.Column('run_by_id', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['coder_id'], ['staff_users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['run_by_id'], ['staff_users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('capacity_recalculations', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_capacity_recalculations_coder_id'), ['coder_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_capacity_recalculations_run_at'), ['run_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_capacity_recalculations_run_by_id'), ['run_by_id'], unique=False)
        batch_op.create_index(
            'ix_capacity_recalculations_coder_run', ['coder_id', 'run_at', 'id'], unique=False
        )


def downgrade() -> None:
    with op.batch_alter_table('capacity_recalculations', schema=None) as batch_op:
        batch_op.drop_index('ix_capacity_recalculations_coder_run')
        batch_op.drop_index(batch_op.f('ix_capacity_recalculations_run_by_id'))
        batch_op.drop_index(batch_op.f('ix_capacity_recalculations_run_at'))
        batch_op.drop_index(batch_op.f('ix_capacity_recalculations_coder_id'))
    op.drop_table('capacity_recalculations')
    with op.batch_alter_table('conversion_runs', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_conversion_runs_created_by_id'))
        batch_op.drop_index(batch_op.f('ix_conversion_runs_initialized_by_id'))
        batch_op.drop_index('ix_conversion_runs_status_volume')
        batch_op.drop_index(batch_op.f('ix_conversion_runs_volume'))
    op.drop_table('conversion_runs')
