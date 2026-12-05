"""rename grouper_report_runs to report_runs (shared by grouper inquiries, MRM and Record Locator reports)

Revision ID: f4c8e2a6b0d3
Revises: e7b3c9d1f5a2
Create Date: 2026-12-06 10:20:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'f4c8e2a6b0d3'
down_revision: Union[str, None] = 'e7b3c9d1f5a2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _rename(old: str, new: str) -> None:
    op.drop_index(f'ix_{old}_report_run_at', table_name=old)
    op.drop_index(f'ix_{old}_user_id', table_name=old)
    op.rename_table(old, new)
    op.create_index(f'ix_{new}_user_id', new, ['user_id'])
    op.create_index(f'ix_{new}_report_run_at', new, ['report', 'run_at', 'id'])


def upgrade() -> None:
    _rename('grouper_report_runs', 'report_runs')


def downgrade() -> None:
    _rename('report_runs', 'grouper_report_runs')
