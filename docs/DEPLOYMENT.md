# Deployment Guide

## Public identity and local development ports

The public product name in `config.yaml`, UI metadata and API descriptions is
separate from `app.config`'s internal repository/deployment identity. Keep app keys,
environment aliases and operational endpoint contracts stable. Follow
[the app-output and synthetic seed-data policy](APP_OUTPUT_AND_SEED_DATA.md) before
declaring an implemented app ready.

Generator `--backend-port` and `--frontend-port` options configure local development
listeners and proxy URLs together. They must be distinct ports in 1–65535. Docker
still publishes port 80 and uses internal backend/frontend ports 8000/3000; these
development options do not change the container contract. Set the deployed public
app URL through the existing runtime configuration/orchestrator.

## Prerequisites

- Docker 24+ with BuildKit enabled
- Optional: `docker buildx` for multi-arch builds (amd64/arm64)

## Build the Image

First download the runtime assets. The image bakes whatever is at each path listed
under `runtime_assets` in `app.config` (by default `backend/data/data.db`). Download
the current files from this repository's runtime assets in Foundry and place them at
those paths. Nothing pulls them automatically.

Then, from the project root:

```bash
./build.sh
# or directly:
docker build -t rl_irctc .
```

`./build.sh` warns about any declared runtime asset that is missing or empty, but
still builds. `./build.sh fp` and `./build.sh --force-pull` no longer pull anything:
they only print a note to download the assets from Foundry.

## Run the Container

```bash
docker run --rm -p 80:80 --env-file backend/.env rl_irctc
```

Or with Docker Compose:

```bash
docker compose up --build
```
Services managed within the container:

- `uvicorn app.main:app` – FastAPI backend on port 8000
- `pnpm start` – frontend on port 3000 (uniform across frameworks)
- `nginx` – reverse proxy listening on port 80 proxying to frontend/backend, with generous timeouts for `/api/state`; started by `docker/nginx-when-ready.sh` once the backend and frontend answer, so port 80 stays closed until `/health` would be healthy

Supervisor ensures all services restart automatically if they exit.

## Configuration

### Configuration reads and backend initialization

Startup reads settings such as the app URL before starting the server.

**The bug:** every settings read could also build the backend application and
run database migrations. Doing that extra work repeatedly could delay startup
or make it fail.

**The fix:** reading a setting now just reads the setting.

Paths below start at `templates/base/`. Python runs `app/__init__.py` before
loading `app.runtime_config`. **Red:** extra calls before the fix.
**Green:** the new path skips those calls.

```mermaid
flowchart TD
    R["docker/start.sh:28<br/>from app.runtime_config import cfg_app_url"]
    R -->|BEFORE| O["OLD backend/app/__init__.py:3<br/>from .main import create_app"]
    O --> M["backend/app/main.py:154,38<br/>app = create_app() → init_db()"]
    M --> D["backend/app/db/session.py:57<br/>command.upgrade(alembic_cfg, #quot;head#quot;)"]
    D --> V["docker/start.sh:28<br/>print(cfg_app_url('http://localhost:80'))"]
    R -->|AFTER| N["NEW backend/app/__init__.py:16<br/>__getattr__ is defined, not called here<br/>app.main stays unloaded"]
    N --> V
    style O fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
    style M fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
    style D fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
    style N fill:#dcfce7,stroke:#15803d,color:#14532d
```

Startup explicitly initializes the app before generating the state schema:

**Read settings → prepare database → initialize app → sync state schema → start server.**

`docker/start.sh` runs `python -c 'import app.main'` before
`scripts/sync_state_and_triggers.py`, so the schema includes migration-created
tables. The server then loads `app.main:app` normally in its own process.

<details>
<summary>Code behind the fix</summary>

Python runs `app/__init__.py` before importing `app.runtime_config`. The old
`from .main import create_app` in that file loaded `app.main`, whose
`app = create_app()` ran database migrations. Each settings reader uses a new
Python process, so that work could repeat across the six startup readers.

Paths below are relative to the generated project (`templates/base/` in the generator).

| Code | What it does |
| --- | --- |
| **Changed:** [`docker/start.sh`](../docker/start.sh) | Reads settings, prepares the database, then explicitly `import app.main` before synchronizing the state schema. |
| **Changed:** [`backend/app/__init__.py`](../backend/app/__init__.py) | Replaces the immediate `app.main` import with `__getattr__`, so the factory loads only when requested. |
| [`docker/supervisor.conf`](../docker/supervisor.conf) | Starts the server with `uvicorn app.main:app`. |
| [`backend/app/main.py`](../backend/app/main.py) | Calls `create_app()`, which runs [`init_db()`](../backend/app/db/session.py) and builds the application. |
| **Changed:** [seeder](../backend/scripts/seed.py) and [quick grader](../grader/quick_test.sh) | Explicitly `import app.main` so they still get the setup they need. |

The frozen-clock ordering and public `create_app` factory are preserved.
Importing `app.config` still prepares its database directory and empty file.
This fix removes app construction and migrations from settings reads; it does
not remove every filesystem side effect or fix every possible readiness failure.

</details>

Run the regression checks from the project root:

```bash
uv run --project backend python -m unittest discover -s backend/tests -p test_app_import.py -v
```

The full `./scripts/verify.sh` sweep includes these checks. They exercise the
actual entrypoint reader snippets, invalid YAML, imports, seeding, grading,
Alembic model registration, the reference clock, and a real backend health request.
They do not certify frontend readiness or hosted Voyager startup. Template
updates apply to newly generated projects; existing RL repositories need their
own reviewed changes and rebuilt images.

- Update `docker/nginx.conf` to change routes/timeouts.
- Adjust `docker/supervisor.conf` for different commands or ports.
- Environment variables may be injected via `.env` files copied during build (`backend/.env`, `frontend/.env`).
- `APP_URL` (alias `RL_ENV_APP_URL`) sets the public base URL of the app. Every absolute URL a response hands back — deep links, share links, file/download URLs from the backend or MCP server — is composed against it (see `backend/app/url_builder.py`), so links open in *this* deployment rather than a vendor host. `docker/start.sh` defaults it to the image's nginx runtime (`http://localhost:80`) and exports it to every service; set it to the external host in a real deployment.

For production, configure any necessary environment variables (for example `RL_ENV_API_PREFIX` or `APP_URL`) or update `app.config` before building.
