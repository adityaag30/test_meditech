"""Startup configuration reads must not initialize the application or migrate a DB."""

from __future__ import annotations

import base64
import json
import os
import re
import shlex
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BACKEND_ROOT = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_ROOT.parent
PROBE_BASIC_VALUE = base64.b64encode(b"startup-probe:test-only").decode("ascii")
VALID_CONFIG = f"""project_name: startup-import-probe
control_hub_url: http://hub.example.test
basic_auth:
  enabled: false
  keys: [{PROBE_BASIC_VALUE}]
apps:
  app:
    login:
      user_id: 1
    app_url: http://app.example.test
    reference_current_timestamp: "2026-08-02T12:00:00Z"
    database_seed: /seeds/variant.db
"""


class AppImportTests(unittest.TestCase):
    """Exercise each import in a fresh interpreter and a disposable database."""

    def setUp(self) -> None:
        """Isolate runtime configuration and database paths from the caller's environment."""
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.config = self.root / "config.yaml"
        self.config.write_text(VALID_CONFIG)
        self.database = self.root / "db" / "data.db"
        self.env = os.environ.copy()
        for key in tuple(self.env):
            if key.startswith("RL_ENV_") or key in {
                "ALEMBIC_RUNNING", "APP_URL", "AUTH_KEY", "BASIC_AUTH_ENABLED", "CURRENT_DATE",
            }:
                self.env.pop(key)
        self.env.update(
            RUNTIME_CONFIG_PATH=str(self.config),
            RL_ENV_DATABASE_PATH=str(self.database),
            RL_ENV_CLOCK_STARTED_AT=str(time.time() - 600),
            PYTHONPATH=os.pathsep.join((str(BACKEND_ROOT), str(PROJECT_ROOT))),
        )

    def run_python(self, code: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-c", code], cwd=BACKEND_ROOT, env=self.env,
            capture_output=True, text=True, timeout=30,
        )

    def assert_success(self, result: subprocess.CompletedProcess[str]) -> None:
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def block_database(self) -> None:
        blocked = self.root / "not-a-directory"
        blocked.write_text("Configuration must work before the database is prepared.")
        self.env["RL_ENV_DATABASE_PATH"] = str(blocked / "data.db")

    def test_package_import_does_not_initialize_app(self) -> None:
        self.block_database()
        self.assert_success(self.run_python("""
import sys
import app
assert 'app.main' not in sys.modules
assert 'app.db.session' not in sys.modules
assert 'fastapi' not in sys.modules
try:
    app.unknown_attribute
except AttributeError:
    pass
else:
    raise AssertionError('unknown attribute was accepted')
assert 'app.main' not in sys.modules
"""))

    def test_actual_startup_config_readers_do_not_initialize_app(self) -> None:
        """Run every real entrypoint reader before a usable database exists."""
        self.block_database()
        entrypoint = (PROJECT_ROOT / "docker" / "start.sh").read_text()
        readers = [
            code for _, code in re.findall(
                r"/app/backend/\.venv/bin/python\s+-c\s+(?:\\\n\s*)?(['\"])(.*?)\1",
                entrypoint, re.DOTALL,
            ) if "app.runtime_config" in code
        ]
        self.assertTrue(readers, "No entrypoint configuration readers were exercised")
        self.assertEqual(len(readers), entrypoint.count("from app.runtime_config import"))
        for reader in readers:
            with self.subTest(reader=reader):
                self.assert_success(self.run_python(reader + """
import sys
assert 'app.main' not in sys.modules
assert 'app.db.session' not in sys.modules
assert 'alembic' not in sys.modules
"""))

    def test_settings_import_does_not_run_migrations(self) -> None:
        self.assert_success(self.run_python("""
import sqlite3
import sys
from app.config import settings
assert settings.project_name == 'startup-import-probe'
assert settings.current_date == '2026-08-02T12:00:00Z'
assert 'app.main' not in sys.modules
assert 'app.db.session' not in sys.modules
with sqlite3.connect(settings.database_path) as db:
    assert db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall() == []
"""))

    def test_invalid_config_fails_before_database_initialization(self) -> None:
        self.block_database()
        self.config.write_text("basic_auth: not-an-object\n")
        self.assert_success(self.run_python("""
import sys
from app.runtime_config import load_config
try:
    load_config()
except RuntimeError as error:
    assert 'does not conform to config.schema.json' in str(error)
else:
    raise AssertionError('invalid configuration was accepted')
assert 'app.main' not in sys.modules
assert 'app.db.session' not in sys.modules
"""))

    def test_factory_export_and_server_clock_remain_compatible(self) -> None:
        self.assert_success(self.run_python("""
import sqlite3
from app import create_app
from app.main import app, create_app as main_factory
from app.config import settings
from app.services.state_service import datetime
assert create_app is main_factory
assert app.title == 'startup-import-probe'
assert '2026-08-02T12:09:30' < datetime.utcnow().isoformat() < '2026-08-02T12:11:00'
with sqlite3.connect(settings.database_path) as db:
    assert db.execute('SELECT version_num FROM alembic_version').fetchone()
    db.execute('SELECT * FROM dbchangelog').fetchall()
"""))

    def test_importing_seed_module_does_not_run_migrations(self) -> None:
        self.assert_success(self.run_python("""
import sqlite3
import sys
from scripts.seed import seed_all
from app.config import settings
assert callable(seed_all)
assert 'app.main' not in sys.modules
with sqlite3.connect(settings.database_path) as db:
    assert db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall() == []
"""))

    def test_standalone_seed_initializes_database(self) -> None:
        self.assert_success(self.run_python("""
import sqlite3
from scripts.seed import main, seed_all
main()
seed_all(reset=True)
from app.config import settings
with sqlite3.connect(settings.database_path) as db:
    assert db.execute('SELECT version_num FROM alembic_version').fetchone()
    db.execute('SELECT * FROM dbchangelog').fetchall()
"""))

    def test_public_metadata_and_documentation_escape_product_name(self) -> None:
        """Public names remain data in YAML, JSON and HTML without changing API paths."""
        name = 'Lowe\'s "Home" & Co <North> {East} @Harbor 🪴'
        config = VALID_CONFIG.replace(
            "project_name: startup-import-probe", "project_name: " + json.dumps(name, ensure_ascii=False),
        ).replace("control_hub_url: http://hub.example.test", 'control_hub_url: ""')
        self.config.write_text(config)
        self.assert_success(self.run_python("""
import asyncio
from html import escape
from fastapi import Response
from app.main import app
from app.api.health import _get_health_status
from app.config import settings
name = """ + json.dumps(name, ensure_ascii=False) + """
assert settings.project_name == name
schema = app.openapi()
assert schema['info']['title'] == name
assert schema['info']['description'] == escape(name) + ' application API.'
assert {'/health', '/api/health', '/api/health/', '/api/status/', '/api/webhook'} <= set(schema['paths'])
for prefix in ('/api/state', '/api/v2/state', '/api/schema', '/api/sql', '/api/grade',
               '/api/seed', '/api/dbchangelog'):
    assert not any(path.startswith(prefix) for path in schema['paths'])
from app.api import state, state_v2, schema as schema_api, sql, grade, seed, dbchangelog
for module in (state, state_v2, schema_api, sql, grade, seed, dbchangelog):
    assert module.router.routes
    assert module.router.include_in_schema is False
    assert all(route.include_in_schema is False for route in module.router.routes)
assert not {'GradeRequest', 'GradeResponse', 'SQLRequest', 'SQLResponse'} & set(
    schema.get('components', {}).get('schemas', {}))
import json, re
assert not re.search(
    r'(?i)\\b(?:clone|mock|stub|fake|dummy|demo|sandbox|simulated|synthetic|seeded|'
    r'placeholder|prototype|POC|harness|grader|rl|the reference|captured|'
    r'this environment|this build|out of scope)\\b',
    json.dumps(schema).replace('_', ' '))
health = asyncio.run(_get_health_status(Response()))
assert health.service == name.lower().replace(' ', '-')
for path in ['/api/docs', '/api/redoc']:
    route = next(route for route in app.routes if getattr(route, 'path', None) == path)
    response = asyncio.run(route.endpoint())
    body = response.body.decode()
    assert escape(name) in body
    assert name not in body
"""))

    def test_quick_grader_initializes_database(self) -> None:
        task = self.root / "task"
        task.mkdir()
        (task / "auxiliary_data.json").write_text('{"evaluation_criterias": []}')
        (task / "grader.py").write_text("""
def grader_fn(*, model_response, current_state, evaluation_criterias):
    assert 'dbchangelog' in current_state['state']
    return {'reward': 1}
""")
        self.env["TASK_DIR"] = str(task)
        script = (PROJECT_ROOT / "grader" / "quick_test.sh").read_text()
        program = re.search(r"<<'PY'\n(.*?)\nPY", script, re.DOTALL)
        self.assertIsNotNone(program, "Quick grader Python entrypoint was not exercised")
        assert program is not None
        result = self.run_python(program.group(1))
        self.assert_success(result)
        self.assertEqual(json.loads(result.stdout), {"reward": 1})

    def test_alembic_registers_models_without_initializing_app(self) -> None:
        self.assert_success(self.run_python("""
import sys
from alembic.config import Config
from alembic.runtime.environment import EnvironmentContext
from alembic.script import ScriptDirectory
config = Config('alembic.ini')
script = ScriptDirectory.from_config(config)
def inspect_models(revision, context):
    metadata = context.opts['target_metadata']
    assert {'dbchangelog', 'dictionaries', 'dictionary_entries', 'facilities'} <= set(metadata.tables)
    assert metadata.sorted_tables
    assert 'app.main' not in sys.modules
    return []
with EnvironmentContext(config, script, fn=inspect_models):
    script.run_env()
"""))

    def test_startup_sync_schema_allows_export_restore(self) -> None:
        """The no-seed startup schema must include tables created by migrations."""
        backend = self.root / "backend"
        shutil.copytree(
            BACKEND_ROOT, backend,
            ignore=shutil.ignore_patterns(
                ".venv", "__pycache__", ".mypy_cache", ".ruff_cache", "data", "static", "tests",
            ),
        )
        shutil.copytree(
            PROJECT_ROOT / "grader", self.root / "grader",
            ignore=shutil.ignore_patterns("__pycache__"),
        )
        shutil.copyfile(PROJECT_ROOT / "config.schema.json", self.root / "config.schema.json")
        self.config.write_text(VALID_CONFIG.replace("    database_seed: /seeds/variant.db\n", ""))
        data = backend / "data"
        data.mkdir()
        (data / "state_schema.json").write_text('{"state": {}}')
        database = data / "data.db"
        with sqlite3.connect(database) as db:
            db.execute("CREATE TABLE startup_probe (id INTEGER PRIMARY KEY, value TEXT)")
            db.execute("INSERT INTO startup_probe VALUES (1, 'preserve this row')")
        env = self.env | {
            "RL_ENV_DATABASE_PATH": str(database),
            "PYTHONPATH": os.pathsep.join((str(backend), str(self.root))),
        }
        entrypoint = (PROJECT_ROOT / "docker" / "start.sh").read_text()
        block = re.search(
            r"^# Sync state_schema[^\n]*\n(.*?)(?=^# ── Control-hub)",
            entrypoint, re.MULTILINE | re.DOTALL,
        )
        self.assertIsNotNone(block, "Startup state synchronization block was not exercised")
        assert block is not None
        program = block.group(1).replace(
            "/app/backend/.venv/bin/python", shlex.quote(sys.executable),
        ).replace("/app/backend", shlex.quote(str(backend)))
        self.assert_success(subprocess.run(
            ["bash", "-eu", "-c", program], cwd=backend, env=env,
            capture_output=True, text=True, timeout=30,
        ))
        self.assert_success(subprocess.run(
            [sys.executable, "-c", """
import asyncio
import app.main
from app.services import state_service
assert '2026-08-02T12:09:30' < state_service.datetime.utcnow().isoformat() < '2026-08-02T12:11:00'
async def round_trip():
    before = (await state_service.export_state())['state']
    assert {'dbchangelog', 'alembic_version'} <= set(before)
    assert before['startup_probe'] == [{'id': 1, 'value': 'preserve this row'}]
    result = await state_service.restore_state(before)
    assert result['message'] == 'State restored successfully'
    assert (await state_service.export_state())['state'] == before
asyncio.run(round_trip())
"""], cwd=backend, env=env, capture_output=True, text=True, timeout=30,
        ))

    def test_uvicorn_serves_health_after_migrations(self) -> None:
        """Wait for real Uvicorn health responses after a fresh database migration."""
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        self.env["RL_ENV_BASIC_AUTH_ENABLED"] = "true"
        server_log = (self.root / "uvicorn.log").open("w+")
        self.addCleanup(server_log.close)
        process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1",
             "--port", str(port)], cwd=BACKEND_ROOT, env=self.env,
            stdout=server_log, stderr=subprocess.STDOUT, text=True,
        )
        try:
            deadline = time.monotonic() + 20
            while time.monotonic() < deadline and process.poll() is None:
                try:
                    with urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1) as response:
                        self.assertEqual(json.load(response)["database"], "connected")
                    with urlopen(f"http://127.0.0.1:{port}/health", timeout=1) as response:
                        self.assertEqual(json.load(response), {"status": "ok"})
                    for path in ("/unknown", "/api/state", "/api/v2/state", "/api/schema",
                                 "/api/grade", "/api/sql", "/api/dbchangelog", "/api/seed/state.json",
                                 "/api/docs", "/api/redoc", "/api/openapi.json"):
                        for headers in ({}, {"Authorization": "Basic wrong"}):
                            request = Request(f"http://127.0.0.1:{port}{path}", headers=headers)
                            with self.assertRaises(HTTPError) as caught:
                                urlopen(request, timeout=2)
                            with caught.exception as error:
                                self.assertEqual(error.code, 404)
                                self.assertEqual(error.read(), b'{"detail":"Not Found"}')
                                self.assertIsNone(error.headers.get("WWW-Authenticate"))
                    self.config.write_text(VALID_CONFIG.replace("    database_seed: /seeds/variant.db\n", ""))
                    self.env["AUTH_KEY"] = PROBE_BASIC_VALUE
                    self.assert_success(self.run_python(
                        "from unittest.mock import patch\n"
                        "from grader.core import fetch_environment_state\n"
                        "with patch('grader.core._export_state_locally', side_effect=AssertionError('HTTP fetch failed')):\n"
                        f"    state = fetch_environment_state('http://127.0.0.1:{port}/api/v2/state')\n"
                        "assert 'dbchangelog' in state"
                    ))
                    request = Request(f"http://127.0.0.1:{port}/api/openapi.json", headers={
                        "Authorization": f"Basic {PROBE_BASIC_VALUE}",
                    })
                    with urlopen(request, timeout=2) as response:
                        self.assertIn("paths", json.load(response))
                    break
                except URLError:
                    time.sleep(0.1)
            else:
                self.fail("Backend did not become healthy before the deadline")
        finally:
            process.terminate()
            process.communicate(timeout=5)
            if process.returncode not in (0, -15):
                server_log.seek(0)
                self.fail(server_log.read())


if __name__ == "__main__":
    unittest.main()
