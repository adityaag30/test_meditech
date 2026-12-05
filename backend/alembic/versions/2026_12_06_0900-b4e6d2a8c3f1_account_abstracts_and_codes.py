"""account abstracts, abstract codes, ABS inquiry transactions and coding tasks

Revision ID: b4e6d2a8c3f1
Revises: b9e4c2a7d815
Create Date: 2026-12-06 09:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b4e6d2a8c3f1'
down_revision: Union[str, None] = 'b9e4c2a7d815'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'account_abstracts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('reason_for_visit', sa.String(length=80), nullable=False),
        sa.Column('drg_version', sa.String(length=8), nullable=False),
        sa.Column('hcpcs_version', sa.String(length=8), nullable=False),
        sa.Column('primary_care_provider', sa.String(length=16), nullable=False),
        sa.Column('attending_provider', sa.String(length=16), nullable=False),
        sa.Column('family_provider', sa.String(length=16), nullable=False),
        sa.Column('referring_provider', sa.String(length=16), nullable=False),
        sa.Column('other_providers', sa.JSON(), nullable=False),
        sa.Column('projects', sa.JSON(), nullable=False),
        sa.Column('special_studies', sa.JSON(), nullable=False),
        sa.Column('studies_edited_at', sa.DateTime(), nullable=True),
        sa.Column('studies_edited_by_id', sa.Integer(), nullable=True),
        sa.Column('last_edit_at', sa.DateTime(), nullable=True),
        sa.Column('last_user_id', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['studies_edited_by_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['last_user_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('account_abstracts', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_account_abstracts_account_id'), ['account_id'], unique=True)
        batch_op.create_index(batch_op.f('ix_account_abstracts_studies_edited_by_id'), ['studies_edited_by_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_account_abstracts_last_user_id'), ['last_user_id'], unique=False)

    op.create_table(
        'abstract_codes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('kind', sa.String(length=6), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=16), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('code_date', sa.Date(), nullable=True),
        sa.Column('alt', sa.Boolean(), nullable=False),
        sa.Column('source', sa.String(length=8), nullable=False),
        sa.Column('admit', sa.Boolean(), nullable=False),
        sa.Column('visit', sa.Boolean(), nullable=False),
        sa.Column('add', sa.Boolean(), nullable=False),
        sa.Column('poa', sa.String(length=1), nullable=False),
        sa.Column('modifiers', sa.JSON(), nullable=False),
        sa.Column('quantity', sa.Integer(), nullable=True),
        sa.Column('subcategory', sa.String(length=8), nullable=False),
        sa.Column('asa_code', sa.String(length=16), nullable=False),
        sa.Column('surgeons', sa.JSON(), nullable=False),
        sa.Column('anesthesia', sa.JSON(), nullable=False),
        sa.Column('anesthetists', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('abstract_codes', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_abstract_codes_account_id'), ['account_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_abstract_codes_kind'), ['kind'], unique=False)
        batch_op.create_index(batch_op.f('ix_abstract_codes_code'), ['code'], unique=False)
        batch_op.create_index('ix_abstract_codes_account_kind_seq', ['account_id', 'kind', 'seq'], unique=True)

    op.create_table(
        'abs_inquiry_transactions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('txn_at', sa.DateTime(), nullable=False),
        sa.Column('txn_type', sa.String(length=8), nullable=False),
        sa.Column('field', sa.String(length=60), nullable=False),
        sa.Column('from_value', sa.String(length=255), nullable=False),
        sa.Column('to_value', sa.String(length=255), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('source', sa.String(length=40), nullable=False),
        sa.Column('procedure', sa.String(length=60), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('abs_inquiry_transactions', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_abs_inquiry_transactions_account_id'), ['account_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_abs_inquiry_transactions_txn_at'), ['txn_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_abs_inquiry_transactions_txn_type'), ['txn_type'], unique=False)
        batch_op.create_index(batch_op.f('ix_abs_inquiry_transactions_user_id'), ['user_id'], unique=False)
        batch_op.create_index('ix_abs_inquiry_txn_account_at', ['account_id', 'txn_at', 'id'], unique=False)

    op.create_table(
        'coding_tasks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('task_at', sa.DateTime(), nullable=False),
        sa.Column('task_type', sa.String(length=40), nullable=False),
        sa.Column('to_user_id', sa.Integer(), nullable=False),
        sa.Column('assigned_user_id', sa.Integer(), nullable=True),
        sa.Column('subject', sa.String(length=120), nullable=False),
        sa.Column('status', sa.String(length=16), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['to_user_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['assigned_user_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('coding_tasks', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_coding_tasks_account_id'), ['account_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_coding_tasks_task_at'), ['task_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_coding_tasks_to_user_id'), ['to_user_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_coding_tasks_assigned_user_id'), ['assigned_user_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_coding_tasks_status'), ['status'], unique=False)
        batch_op.create_index('ix_coding_tasks_account_at', ['account_id', 'task_at', 'id'], unique=False)


def downgrade() -> None:
    op.drop_table('coding_tasks')
    op.drop_table('abs_inquiry_transactions')
    op.drop_table('abstract_codes')
    op.drop_table('account_abstracts')
