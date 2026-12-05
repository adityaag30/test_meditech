"""patients and accounts

Revision ID: d5a1c3e9f7b2
Revises: c7e19a4d2b58
Create Date: 2026-12-06 01:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd5a1c3e9f7b2'
down_revision: Union[str, None] = 'c7e19a4d2b58'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _text(name: str, length: int) -> sa.Column:
    return sa.Column(name, sa.String(length=length), nullable=False)


def upgrade() -> None:
    op.create_table(
        'patients',
        sa.Column('id', sa.Integer(), nullable=False),
        _text('mrn', 16),
        _text('emr_num', 16),
        _text('last_name', 40),
        _text('first_name', 40),
        _text('middle_name', 40),
        _text('prefix', 10),
        _text('suffix', 10),
        _text('pronouns', 20),
        _text('name_key', 82),
        sa.Column('birthdate', sa.Date(), nullable=False),
        _text('birth_sex', 1),
        _text('legal_sex', 10),
        _text('mothers_name', 80),
        _text('vip', 10),
        _text('vip_comment', 80),
        _text('address', 80),
        _text('city', 40),
        _text('state', 2),
        _text('zip', 10),
        _text('county', 40),
        _text('country', 40),
        _text('email', 80),
        _text('phone', 20),
        _text('phone_type', 20),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('mrn'),
        sa.UniqueConstraint('emr_num'),
    )
    with op.batch_alter_table('patients', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_patients_name_key'), ['name_key'], unique=False)
        batch_op.create_index(batch_op.f('ix_patients_birthdate'), ['birthdate'], unique=False)

    op.create_table(
        'accounts',
        sa.Column('id', sa.Integer(), nullable=False),
        _text('account_number', 16),
        sa.Column('patient_id', sa.Integer(), nullable=False),
        sa.Column('facility_id', sa.Integer(), nullable=False),
        _text('reg_type', 8),
        _text('patient_class', 16),
        _text('status', 8),
        _text('location', 16),
        _text('location_name', 40),
        _text('room_bed', 16),
        _text('initial_location', 40),
        sa.Column('admit_at', sa.DateTime(), nullable=False),
        sa.Column('discharge_at', sa.DateTime(), nullable=True),
        _text('discharge_disposition', 40),
        _text('abs_status', 12),
        _text('financial_class', 40),
        _text('primary_insurance', 60),
        _text('client', 60),
        sa.Column('total_amount', sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column('last_accessed_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['patient_id'], ['patients.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['facility_id'], ['facilities.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('account_number'),
    )
    with op.batch_alter_table('accounts', schema=None) as batch_op:
        for col in (
            'patient_id', 'facility_id', 'reg_type', 'patient_class', 'admit_at', 'discharge_at',
            'abs_status', 'last_accessed_at',
        ):
            batch_op.create_index(batch_op.f(f'ix_accounts_{col}'), [col], unique=False)
        batch_op.create_index('ix_accounts_patient_account', ['patient_id', 'account_number'], unique=False)


def downgrade() -> None:
    op.drop_table('accounts')
    op.drop_table('patients')
