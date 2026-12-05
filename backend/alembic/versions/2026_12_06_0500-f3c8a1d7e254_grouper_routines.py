"""grouper routines: WEB versions, grouper loads, system jobs, test patients, CC exclusions, GEMs

Revision ID: f3c8a1d7e254
Revises: f1a7c2d9e4b6
Create Date: 2026-12-06 05:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f3c8a1d7e254'
down_revision: Union[str, None] = 'f1a7c2d9e4b6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _index(table: str, *cols: str) -> None:
    with op.batch_alter_table(table, schema=None) as batch_op:
        for col in cols:
            batch_op.create_index(batch_op.f(f'ix_{table}_{col}'), [col], unique=False)


def upgrade() -> None:
    op.create_table(
        'grouper_web_versions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('mnemonic', sa.String(length=8), nullable=False),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('code_set', sa.String(length=8), nullable=False),
        sa.Column('effective_date', sa.Date(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('mnemonic'),
    )
    _index('grouper_web_versions', 'position')

    op.create_table(
        'grouper_loads',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('grouper_version_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('started_at', sa.DateTime(), nullable=False),
        sa.Column('ended_at', sa.DateTime(), nullable=True),
        sa.Column('status', sa.String(length=16), nullable=False),
        sa.Column('download_programs', sa.Boolean(), nullable=False),
        sa.Column('load_programs', sa.Boolean(), nullable=False),
        sa.Column('download_instructions', sa.Boolean(), nullable=False),
        sa.Column('load_gems', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['grouper_version_id'], ['grouper_versions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('grouper_loads', 'grouper_version_id', 'user_id', 'started_at')
    op.create_index('ix_grouper_loads_version_started', 'grouper_loads', ['grouper_version_id', 'started_at', 'id'])

    op.create_table(
        'grouper_load_dictionaries',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('load_id', sa.Integer(), nullable=False),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('dictionary_name', sa.String(length=60), nullable=False),
        sa.Column('status', sa.String(length=16), nullable=False),
        sa.Column('last_code_loaded', sa.String(length=40), nullable=False),
        sa.Column('codes_loaded', sa.Integer(), nullable=False),
        sa.Column('codes_in_file', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['load_id'], ['grouper_loads.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('grouper_load_dictionaries', 'load_id')

    op.create_table(
        'grouper_report_runs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('report', sa.String(length=16), nullable=False),
        sa.Column('criteria', sa.JSON(), nullable=False),
        sa.Column('destination', sa.String(length=12), nullable=False),
        sa.Column('copies', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('run_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('grouper_report_runs', 'user_id')
    op.create_index('ix_grouper_report_runs_report_run_at', 'grouper_report_runs', ['report', 'run_at', 'id'])

    op.create_table(
        'abs_system_jobs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('facility_id', sa.Integer(), nullable=True),
        sa.Column('panel', sa.String(length=16), nullable=False),
        sa.Column('parent_id', sa.Integer(), nullable=True),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('job_description', sa.String(length=60), nullable=False),
        sa.Column('stats_date', sa.Date(), nullable=True),
        sa.Column('fiscal_calendar', sa.String(length=8), nullable=False),
        sa.Column('file_num', sa.String(length=8), nullable=False),
        sa.Column('status', sa.String(length=16), nullable=False),
        sa.Column('started_at', sa.DateTime(), nullable=True),
        sa.Column('ended_at', sa.DateTime(), nullable=True),
        sa.Column('client', sa.String(length=24), nullable=False),
        sa.Column('last_updated_at', sa.DateTime(), nullable=True),
        sa.Column('posted_through', sa.Date(), nullable=True),
        sa.Column('schedule', sa.String(length=24), nullable=False),
        sa.Column('file_type', sa.String(length=24), nullable=False),
        sa.ForeignKeyConstraint(['facility_id'], ['facilities.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['parent_id'], ['abs_system_jobs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('abs_system_jobs', 'facility_id', 'panel', 'parent_id', 'stats_date', 'started_at')
    op.create_index(
        'ix_abs_system_jobs_panel_recent', 'abs_system_jobs',
        ['facility_id', 'panel', 'parent_id', 'stats_date', 'started_at', 'id'],
    )

    op.create_table(
        'test_patients',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('facility_id', sa.Integer(), nullable=False),
        sa.Column('reg_type', sa.String(length=4), nullable=False),
        sa.Column('financial_class', sa.String(length=8), nullable=False),
        sa.Column('patient_class', sa.String(length=16), nullable=False),
        sa.Column('admit_date', sa.Date(), nullable=False),
        sa.Column('discharge_date', sa.Date(), nullable=False),
        sa.Column('disch_disposition', sa.String(length=4), nullable=False),
        sa.Column('override_version_id', sa.Integer(), nullable=True),
        sa.Column('birth_sex', sa.String(length=1), nullable=False),
        sa.Column('age', sa.Integer(), nullable=False),
        sa.Column('calculated_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['staff_users.id']),
        sa.ForeignKeyConstraint(['facility_id'], ['facilities.id']),
        sa.ForeignKeyConstraint(['override_version_id'], ['grouper_versions.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('test_patients', 'user_id', 'facility_id', 'override_version_id')
    op.create_index('ix_test_patients_user_updated', 'test_patients', ['user_id', 'updated_at', 'id'])

    op.create_table(
        'test_patient_codes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('test_patient_id', sa.Integer(), nullable=False),
        sa.Column('kind', sa.String(length=2), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=16), nullable=False),
        sa.Column('poa', sa.String(length=1), nullable=False),
        sa.ForeignKeyConstraint(['test_patient_id'], ['test_patients.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('test_patient_codes', 'test_patient_id')
    op.create_index('ix_test_patient_codes_patient_kind_seq', 'test_patient_codes', ['test_patient_id', 'kind', 'seq'])

    op.create_table(
        'test_patient_drg_results',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('test_patient_id', sa.Integer(), nullable=False),
        sa.Column('seq', sa.Integer(), nullable=False),
        sa.Column('grouper_name', sa.String(length=60), nullable=False),
        sa.Column('drg_version', sa.String(length=8), nullable=False),
        sa.Column('drg', sa.String(length=8), nullable=False),
        sa.Column('cost_weight', sa.Numeric(precision=9, scale=4, asdecimal=False), nullable=False),
        sa.Column('est_reimb', sa.Numeric(precision=12, scale=2, asdecimal=False), nullable=False),
        sa.Column('mdc', sa.String(length=4), nullable=False),
        sa.Column('source', sa.String(length=16), nullable=False),
        sa.ForeignKeyConstraint(['test_patient_id'], ['test_patients.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('test_patient_drg_results', 'test_patient_id')

    op.create_table(
        'cc_diagnoses',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('grouper_version_id', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=16), nullable=False),
        sa.Column('mdc', sa.String(length=4), nullable=False),
        sa.Column('cc_level', sa.String(length=4), nullable=False),
        sa.Column('pdx_group', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['grouper_version_id'], ['grouper_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('grouper_version_id', 'code', name='uq_cc_diagnoses_version_code'),
    )
    _index('cc_diagnoses', 'grouper_version_id')

    op.create_table(
        'cc_exclusions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('grouper_version_id', sa.Integer(), nullable=False),
        sa.Column('pdx_group', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=16), nullable=False),
        sa.ForeignKeyConstraint(['grouper_version_id'], ['grouper_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('grouper_version_id', 'pdx_group', 'code', name='uq_cc_exclusions_key'),
    )
    _index('cc_exclusions', 'grouper_version_id')
    op.create_index('ix_cc_exclusions_version_code', 'cc_exclusions', ['grouper_version_id', 'code'])

    op.create_table(
        'gem_mappings',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('file_type', sa.String(length=8), nullable=False),
        sa.Column('from_version_id', sa.Integer(), nullable=False),
        sa.Column('to_version_id', sa.Integer(), nullable=False),
        sa.Column('source_code', sa.String(length=16), nullable=False),
        sa.Column('target_code', sa.String(length=16), nullable=False),
        sa.Column('icd9_name', sa.String(length=160), nullable=False),
        sa.Column('approximate', sa.Boolean(), nullable=False),
        sa.Column('no_map', sa.Boolean(), nullable=False),
        sa.Column('combination', sa.Boolean(), nullable=False),
        sa.Column('scenario', sa.Integer(), nullable=False),
        sa.Column('choice_list', sa.Integer(), nullable=False),
        sa.Column('active', sa.Boolean(), nullable=False),
        sa.Column('override', sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(['from_version_id'], ['grouper_versions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['to_version_id'], ['grouper_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    _index('gem_mappings', 'from_version_id', 'to_version_id')
    op.create_index('ix_gem_mappings_lookup', 'gem_mappings', ['file_type', 'from_version_id', 'source_code', 'id'])
    op.create_index('ix_gem_mappings_versions', 'gem_mappings', ['file_type', 'from_version_id', 'to_version_id'])


def downgrade() -> None:
    for table in (
        'gem_mappings', 'cc_exclusions', 'cc_diagnoses', 'test_patient_drg_results', 'test_patient_codes',
        'test_patients', 'abs_system_jobs', 'grouper_report_runs', 'grouper_load_dictionaries',
        'grouper_loads', 'grouper_web_versions',
    ):
        op.drop_table(table)
