"""grouper data references Grouper Version Dictionary entries instead of grouper_versions

Revision ID: d2a6f0c4e8b1
Revises: c5d1e7a3b9f2
Create Date: 2026-12-06 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd2a6f0c4e8b1'
down_revision: Union[str, None] = 'c5d1e7a3b9f2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# (table, column, ondelete) of every grouper version reference.
_REFERENCES = [
    ('cc_diagnoses', 'grouper_version_id', 'CASCADE'),
    ('cc_exclusions', 'grouper_version_id', 'CASCADE'),
    ('gem_mappings', 'from_version_id', 'CASCADE'),
    ('gem_mappings', 'to_version_id', 'CASCADE'),
    ('grouper_loads', 'grouper_version_id', 'CASCADE'),
    ('test_patients', 'override_version_id', None),
]
_NAMING = {'fk': 'fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s'}

# grouper_versions.id ↔ Grouper Version Dictionary entry id, matched by mnemonic.
_MAP_SQL = """
    CREATE TEMP TABLE _grouper_version_map AS
    SELECT g.id AS old_id, e.id AS new_id
    FROM grouper_versions g
    JOIN dictionary_entries e ON e.mnemonic = g.mnemonic AND e.version = ''
    JOIN dictionaries d ON d.id = e.dictionary_id AND d.slug = 'grouper-version'
"""


def _remap(source: str, target: str) -> None:
    """Rewrite every reference from `source` ids to `target` ids in one statement per column."""
    conn = op.get_bind()
    conn.execute(sa.text('DROP TABLE IF EXISTS _grouper_version_map'))
    conn.execute(sa.text(_MAP_SQL))
    for table, column, _ondelete in _REFERENCES:
        unmapped = conn.execute(
            sa.text(
                f'SELECT COUNT(*) FROM {table} WHERE {column} IS NOT NULL AND {column} NOT IN '
                f'(SELECT {source} FROM _grouper_version_map)'
            )
        ).scalar()
        if unmapped:
            raise RuntimeError(f'{unmapped} {table}.{column} values have no matching grouper version')
        conn.execute(
            sa.text(
                f'UPDATE {table} SET {column} = (SELECT {target} FROM _grouper_version_map WHERE {source} = {table}.{column}) '
                f'WHERE {column} IS NOT NULL'
            )
        )
    conn.execute(sa.text('DROP TABLE _grouper_version_map'))


def _repoint(old_table: str, new_table: str) -> None:
    for table, column, ondelete in _REFERENCES:
        with op.batch_alter_table(table, schema=None, naming_convention=_NAMING) as batch_op:
            batch_op.drop_constraint(f'fk_{table}_{column}_{old_table}', type_='foreignkey')
            batch_op.create_foreign_key(
                f'fk_{table}_{column}_{new_table}', new_table, [column], ['id'], ondelete=ondelete
            )


def upgrade() -> None:
    _remap('old_id', 'new_id')
    _repoint('grouper_versions', 'dictionary_entries')


def downgrade() -> None:
    _remap('new_id', 'old_id')
    _repoint('dictionary_entries', 'grouper_versions')
