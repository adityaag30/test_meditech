"""Operator authentication for the protected API paths."""

import base64
import os
import unittest
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

from app.middleware.basic_auth import basic_auth_middleware
from fastapi import HTTPException, Request
from fastapi.exception_handlers import http_exception_handler
from fastapi.responses import JSONResponse, Response


class BasicAuthTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        self.auth_key = base64.b64encode(b"middleware-probe:test-only").decode("ascii")

    async def request(self, path: str, authorization: str | None = None, **overrides: Any) -> Response:
        settings = SimpleNamespace(
            basic_auth_enabled=True, auth_key="",
            auth_keys={self.auth_key},
        )
        for key, value in overrides.items():
            setattr(settings, key, value)
        headers = [] if authorization is None else [(b"authorization", authorization.encode())]
        request = Request({"type": "http", "path": path, "headers": headers})

        async def next_handler(request: Request) -> Response:
            return JSONResponse({"ok": True})

        with patch("app.middleware.basic_auth.get_settings", return_value=settings):
            return await basic_auth_middleware(request, next_handler)

    async def test_every_operator_path_requires_credentials(self) -> None:
        for suffix in (
            "state", "v2/state", "schema", "grade", "sql", "dbchangelog", "seed",
            "docs", "redoc", "openapi.json",
        ):
            for tail in ("", "/", "/child"):
                path = f"/api/{suffix}{tail}"
                with self.subTest(path=path):
                    response = await self.request(path)
                    self.assertEqual(response.status_code, 404)
                    self.assertEqual(response.body, b'{"detail":"Not Found"}')
                    self.assertNotIn("www-authenticate", response.headers)
                    authenticated = await self.request(path, f"Basic {self.auth_key}")
                    self.assertEqual(authenticated.status_code, 200)

    async def test_public_paths_remain_public(self) -> None:
        for path in (
            "/api/apps", "/api/webhook", "/api/mcp", "/health", "/api/health", "/api/status",
        ):
            with self.subTest(path=path):
                self.assertEqual((await self.request(path)).status_code, 200)

    async def test_invalid_credentials_match_framework_not_found(self) -> None:
        unknown = await http_exception_handler(
            Request({"type": "http", "path": "/unknown", "headers": []}), HTTPException(404),
        )
        for credentials in (None, "Basic wrong", "Bearer token", "Basic ", "Basic café"):
            with self.subTest(credentials=credentials):
                response = await self.request("/api/state", credentials)
                self.assertEqual(response.status_code, unknown.status_code)
                self.assertEqual(response.body, unknown.body)
                self.assertEqual(dict(response.headers), dict(unknown.headers))

    async def test_disabled_auth_and_server_key_bypass_remain_supported(self) -> None:
        for overrides in ({"basic_auth_enabled": False}, {"auth_key": self.auth_key}):
            self.assertEqual((await self.request("/api/state", **overrides)).status_code, 200)


class GraderStateAuthTests(unittest.TestCase):
    def test_grader_sends_only_the_auth_key_environment_value(self) -> None:
        from grader import core

        url = "http://127.0.0.1:8000/api/state"
        key = base64.b64encode(b"grader-probe:test-only").decode("ascii")
        for value in (None, "", key):
            with self.subTest(auth_key=value), patch.dict(os.environ, {"RL_ENV_AUTH_KEY": "unused"}, clear=True):
                if value is not None:
                    os.environ["AUTH_KEY"] = value
                with patch.object(core, "urlopen") as fetch:
                    fetch.return_value.__enter__.return_value.read.return_value = b'{"state":{"records":[]}}'
                    self.assertEqual(core.fetch_environment_state(url), {"records": []})
                    fetch.assert_called_once()
                    request = fetch.call_args.args[0]
                    if value:
                        self.assertEqual(request.full_url, url)
                        self.assertEqual(request.get_header("Authorization"), f"Basic {key}")
                    else:
                        self.assertEqual(request, url)

    def test_grader_prefers_an_explicit_auth_key_argument(self) -> None:
        from grader import core

        url = "http://127.0.0.1:8000/api/state"
        explicit = base64.b64encode(b"grader-arg:test-only").decode("ascii")
        with patch.dict(os.environ, {"AUTH_KEY": "from-environment"}, clear=True):
            with patch.object(core, "urlopen") as fetch:
                fetch.return_value.__enter__.return_value.read.return_value = b'{"state":{"records":[]}}'
                self.assertEqual(core.fetch_environment_state(url, auth_key=explicit), {"records": []})
                request = fetch.call_args.args[0]
                self.assertEqual(request.get_header("Authorization"), f"Basic {explicit}")
