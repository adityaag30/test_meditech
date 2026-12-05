"""registration management: visit data, account insurances, registration type history, worklists

Revision ID: a7d3e5b9c1f4
Revises: f3c8a1d7e254
Create Date: 2026-12-06 06:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a7d3e5b9c1f4'
down_revision: Union[str, None] = 'f3c8a1d7e254'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _index(table: str, *cols: str) -> None:
    with op.batch_alter_table(table, schema=None) as batch_op:
        for col in cols:
            batch_op.create_index(batch_op.f(f'ix_{table}_{col}'), [col], unique=False)


def upgrade() -> None:
    op.create_index('ix_patients_phone', 'patients', ['phone'], unique=False)
    op.create_index('ix_patients_email', 'patients', ['email'], unique=False)

    op.create_table(
        'registration_visits',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('admit_provider_id', sa.Integer(), nullable=True),
        sa.Column('attending_provider_id', sa.Integer(), nullable=True),
        sa.Column('emergency_provider_id', sa.Integer(), nullable=True),
        sa.Column('service', sa.String(length=40), nullable=False),
        sa.Column('admission_priority', sa.String(length=8), nullable=False),
        sa.Column('admission_source', sa.String(length=8), nullable=False),
        sa.Column('critical_access_account', sa.String(length=8), nullable=False),
        sa.Column('reason_for_visit', sa.String(length=80), nullable=False),
        sa.Column('visit_comment', sa.String(length=120), nullable=False),
        sa.Column('special_indicators', sa.String(length=40), nullable=False),
        sa.Column('other_names', sa.String(length=80), nullable=False),
        sa.Column('conf_comm_addr', sa.String(length=1), nullable=False),
        sa.Column('restrictions', sa.String(length=40), nullable=False),
        sa.Column('temp_loc', sa.String(length=40), nullable=False),
        sa.Column('confidential', sa.String(length=8), nullable=False),
        sa.Column('acct_status', sa.String(length=16), nullable=False),
        sa.Column('guarantor_number', sa.String(length=16), nullable=False),
        sa.Column('guarantor_name', sa.String(length=82), nullable=False),
        sa.Column('guarantor_address', sa.String(length=80), nullable=False),
        sa.Column('guarantor_city', sa.String(length=40), nullable=False),
        sa.Column('guarantor_state', sa.String(length=2), nullable=False),
        sa.Column('guarantor_zip', sa.String(length=10), nullable=False),
        sa.Column('guarantor_phone', sa.String(length=20), nullable=False),
        sa.Column('guarantor_email', sa.String(length=80), nullable=False),
        sa.Column('guarantor_relationship', sa.String(length=40), nullable=False),
        sa.Column('fpoc', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['admit_provider_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['attending_provider_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['emergency_provider_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('registration_visits', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_registration_visits_account_id'), ['account_id'], unique=True)
    _index(
        'registration_visits', 'admit_provider_id', 'attending_provider_id', 'emergency_provider_id',
        'guarantor_number',
    )

    op.create_table(
        'account_insurances',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.Column('insurance', sa.String(length=60), nullable=False),
        sa.Column('subscriber', sa.String(length=82), nullable=False),
        sa.Column('policy_number', sa.String(length=30), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('account_id', 'seq', name='uq_account_insurances_account_seq'),
    )
    _index('account_insurances', 'account_id', 'policy_number')

    op.create_table(
        'registration_type_history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('reg_type', sa.String(length=12), nullable=False),
        sa.Column('reg_at', sa.DateTime(), nullable=False),
        sa.Column('dis_at', sa.DateTime(), nullable=True),
        sa.Column('location', sa.String(length=16), nullable=False),
        sa.Column('attending_provider_id', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['attending_provider_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('registration_type_history', 'account_id', 'attending_provider_id')
    op.create_index(
        'ix_registration_type_history_account_reg', 'registration_type_history', ['account_id', 'reg_at'],
        unique=False,
    )

    op.create_table(
        'registration_worklists',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('mnemonic', sa.String(length=40), nullable=False),
        sa.Column('name', sa.String(length=80), nullable=False),
        sa.Column('group_mnemonic', sa.String(length=40), nullable=False),
        sa.Column('group_name', sa.String(length=80), nullable=False),
        sa.Column('group_seq', sa.Integer(), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('mnemonic'),
    )


def downgrade() -> None:
    op.drop_table('registration_worklists')
    op.drop_index('ix_registration_type_history_account_reg', table_name='registration_type_history')
    op.drop_table('registration_type_history')
    op.drop_table('account_insurances')
    op.drop_table('registration_visits')
    op.drop_index('ix_patients_email', table_name='patients')
    op.drop_index('ix_patients_phone', table_name='patients')
