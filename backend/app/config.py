"""Application settings for the backend template.

Runtime behavior is sourced from the mounted `config.yaml` via the single reader
`app/runtime_config.py` (validated against `config.schema.json`). Env-var aliases
below remain as internal overrides for tooling/tests — `config.yaml` is the
external interface. Build/deploy metadata (AWS account, ECR repo, version) lives
in `app.config` and is read by the shell scripts, not here.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings

from app.runtime_config import (
    cfg_app_url,
    cfg_auth_keys,
    cfg_basic_auth_enabled,
    cfg_current_user_id,
    cfg_environment,
    cfg_project_name,
    cfg_reference_timestamp,
)

APP_ROOT = Path(__file__).resolve().parents[2]


# Defaults come from the mounted config.yaml (config.schema.json is the contract).
# See app/runtime_config.py.
def _default_project_name() -> str:
    return cfg_project_name()


def _default_current_date() -> str:
    """Clock anchor from config.yaml (apps.<app>.reference_current_timestamp).

    Empty string means use real system time.
    """
    return cfg_reference_timestamp()


def _default_auth_enabled() -> bool:
    return cfg_basic_auth_enabled()


def _default_auth_keys() -> set[str]:
    return cfg_auth_keys()


def _default_current_user_id() -> int | str:
    """Logged-in user from config.yaml (apps.<app>.login.user_id)."""
    user_id: int | str = cfg_current_user_id()
    return user_id


def _default_app_url() -> str:
    return cfg_app_url()


class Settings(BaseSettings):
    """Runtime configuration loaded from config.yaml (with env-var overrides)."""

    project_name: str = Field(default_factory=_default_project_name, description="Base app title.")
    api_prefix: str = Field(default="/api", description="Shared API prefix.")
    database_path: Path = Field(
        default_factory=lambda: APP_ROOT / "backend" / "data" / "data.db",
        description="Absolute path to the SQLite database file.",
    )
    allow_origins: list[str] = Field(default_factory=lambda: ["*"], description="CORS origins.")

    # The signed-in user (single-user env). Sourced from config.yaml
    # apps.<app>.login.user_id; may be an integer or a string id.
    current_user_id: int | str = Field(
        default_factory=_default_current_user_id,
        validation_alias=AliasChoices("CURRENT_USER_ID", "RL_ENV_CURRENT_USER_ID"),
        description="Logged-in user id. Set in config.yaml (apps.<app>.login.user_id).",
    )

    # Basic Auth configuration for protected endpoints.
    # Priority: ENV var > config.yaml (basic_auth) > default (True).
    basic_auth_enabled: bool = Field(
        default_factory=_default_auth_enabled,
        validation_alias=AliasChoices("BASIC_AUTH_ENABLED", "RL_ENV_BASIC_AUTH_ENABLED"),
        description="Enable basic authentication for protected endpoints. Set in config.yaml (basic_auth.enabled).",
    )
    auth_key: str = Field(
        default="",
        validation_alias=AliasChoices("AUTH_KEY", "RL_ENV_AUTH_KEY"),
        description="Base64 encoded username:password to bypass basic auth prompt.",
    )
    auth_keys: set[str] = Field(
        default_factory=_default_auth_keys,
        description="Valid base64-encoded credentials loaded from config.yaml (basic_auth.keys).",
    )

    # Date override: when set, datetime's clock starts at this anchor and runs
    # from there (via datetime_override at startup).
    # Priority: RL_ENV_CURRENT_DATE env var > config.yaml
    # (apps.<app>.reference_current_timestamp) > real system time.
    current_date: str = Field(
        default_factory=_default_current_date,
        validation_alias=AliasChoices("CURRENT_DATE", "RL_ENV_CURRENT_DATE"),
        description="ISO anchor the clock starts at. Empty string = real system time.",
    )

    # Public base URL of the running app (scheme + host + optional port, no
    # trailing slash). Any absolute URL a response hands back to a client —
    # deep links, share links, file/download URLs emitted by the backend or the
    # MCP server — must be composed against this instead of a hardcoded host, so
    # a copied link opens the target in *this* deployment rather than a vendor
    # domain. Use `app/url_builder.py` to build URLs from it.
    #
    # Priority: APP_URL / RL_ENV_APP_URL env var > config.yaml
    # (apps.<app>.app_url) > built-in default. The Docker entrypoint
    # (`docker/start.sh`) exports an APP_URL matching the image's nginx runtime,
    # and a real deployment's orchestrator overrides it with the external host.
    app_url: str = Field(
        default_factory=_default_app_url,
        validation_alias=AliasChoices("APP_URL", "RL_ENV_APP_URL"),
        description="Public base URL of the app; absolute URLs in responses are built against it.",
    )

    environment: str = Field(
        default_factory=lambda: cfg_environment(default="development"),
        description="Deployment environment name, surfaced on /api/health.",
    )

    class Config:
        env_prefix = "RL_ENV_"
        case_sensitive = False
        populate_by_name = True  # Allow both alias and field name


@lru_cache
def get_settings() -> Settings:
    """Return memoized settings instance."""

    settings = Settings()
    database_dir = settings.database_path.parent
    database_dir.mkdir(parents=True, exist_ok=True)
    if not settings.database_path.exists():
        settings.database_path.touch()
    return settings


settings = get_settings()
