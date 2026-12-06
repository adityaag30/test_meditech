"""facilities.is_hospital: inpatient hospitals listed by the abstracting facility lookups

Revision ID: a9d2f6c4e1b7
Revises: f4c8e2a6b0d3
Create Date: 2026-12-06 10:30:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'a9d2f6c4e1b7'
down_revision: Union[str, None] = 'f4c8e2a6b0d3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('facilities') as batch:
        batch.add_column(sa.Column('is_hospital', sa.Boolean(), nullable=False, server_default=sa.false()))


def downgrade() -> None:
    with op.batch_alter_table('facilities') as batch:
        batch.drop_column('is_hospital')
