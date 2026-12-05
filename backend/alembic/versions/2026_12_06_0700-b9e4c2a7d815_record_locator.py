"""record locator portions, sign-outs and requests

Revision ID: b9e4c2a7d815
Revises: a7d3e5b9c1f4
Create Date: 2026-12-06 07:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b9e4c2a7d815'
down_revision: Union[str, None] = 'a7d3e5b9c1f4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _index(table: str, *cols: str) -> None:
    op.create_index(f'ix_{table}_{cols[0]}', table, list(cols), unique=False)


def upgrade() -> None:
    op.create_table(
        'record_portions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('patient_id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=True),
        sa.Column('portion_type', sa.String(length=30), nullable=False),
        sa.Column('perm_location_id', sa.Integer(), nullable=True),
        sa.Column('perm_from_date', sa.Date(), nullable=True),
        sa.Column('perm_comment', sa.String(length=80), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['patient_id'], ['patients.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['perm_location_id'], ['dictionary_entries.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    for col in ('patient_id', 'account_id', 'perm_location_id'):
        _index('record_portions', col)
    op.create_index('ix_record_portions_patient_id_id', 'record_portions', ['patient_id', 'id'])

    op.create_table(
        'record_signouts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('portion_id', sa.Integer(), nullable=False),
        sa.Column('patient_id', sa.Integer(), nullable=False),
        sa.Column('location_id', sa.Integer(), nullable=True),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('date_out', sa.Date(), nullable=False),
        sa.Column('comment', sa.String(length=80), nullable=False),
        sa.Column('signed_out_by_id', sa.Integer(), nullable=False),
        sa.Column('signed_out_at', sa.DateTime(), nullable=False),
        sa.Column('returned_at', sa.DateTime(), nullable=True),
        sa.Column('returned_by_id', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['portion_id'], ['record_portions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['patient_id'], ['patients.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['location_id'], ['dictionary_entries.id']),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['signed_out_by_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['returned_by_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    for col in ('portion_id', 'patient_id', 'location_id', 'user_id', 'date_out', 'signed_out_by_id',
                'signed_out_at', 'returned_at', 'returned_by_id'):
        _index('record_signouts', col)
    op.create_index('ix_record_signouts_open_date', 'record_signouts', ['returned_at', 'date_out', 'id'])
    op.create_index('ix_record_signouts_portion_open', 'record_signouts', ['portion_id', 'returned_at'])
    op.create_index('ix_record_signouts_by_when', 'record_signouts', ['signed_out_by_id', 'signed_out_at'])
    op.create_index('ix_record_signouts_returned_by_when', 'record_signouts', ['returned_by_id', 'returned_at'])

    op.create_table(
        'record_requests',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('portion_id', sa.Integer(), nullable=False),
        sa.Column('patient_id', sa.Integer(), nullable=False),
        sa.Column('requester_id', sa.Integer(), nullable=False),
        sa.Column('location_id', sa.Integer(), nullable=True),
        sa.Column('reason_id', sa.Integer(), nullable=False),
        sa.Column('priority', sa.Integer(), nullable=False),
        sa.Column('date_needed', sa.Date(), nullable=False),
        sa.Column('comment', sa.String(length=80), nullable=False),
        sa.Column('status', sa.String(length=10), nullable=False),
        sa.Column('requested_by_id', sa.Integer(), nullable=False),
        sa.Column('requested_at', sa.DateTime(), nullable=False),
        sa.Column('closed_at', sa.DateTime(), nullable=True),
        sa.Column('closed_by_id', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['portion_id'], ['record_portions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['patient_id'], ['patients.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['requester_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['location_id'], ['dictionary_entries.id']),
        sa.ForeignKeyConstraint(['reason_id'], ['dictionary_entries.id']),
        sa.ForeignKeyConstraint(['requested_by_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['closed_by_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    for col in ('portion_id', 'patient_id', 'requester_id', 'location_id', 'reason_id', 'priority',
                'date_needed', 'status', 'requested_by_id', 'requested_at', 'closed_by_id'):
        _index('record_requests', col)
    op.create_index('ix_record_requests_status_needed', 'record_requests', ['status', 'date_needed', 'id'])
    op.create_index('ix_record_requests_portion_status', 'record_requests', ['portion_id', 'status'])
    op.create_index('ix_record_requests_by_when', 'record_requests', ['requested_by_id', 'requested_at'])


def downgrade() -> None:
    op.drop_table('record_requests')
    op.drop_table('record_signouts')
    op.drop_table('record_portions')
