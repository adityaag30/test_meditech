# Irctc

> **▶ First step — run `/schema-intake` in Claude Code.** Before building the backend
> schema, open this project in Claude Code and run `/schema-intake`. It fetches & reviews
> the reference app's official API/MCP docs (or imports a golden schema) and populates
> [`docs/MCP_SCHEMA_REFERENCE.md`](docs/MCP_SCHEMA_REFERENCE.md) so the app schema and the
> eventual MCP contract stay aligned. Scaffolding does **not** fetch docs — see
> [MCP / API Schema Source of Truth](#mcp--api-schema-source-of-truth) below.

---

## Quick Start (Docker)

### Build the Image

```bash
# Using the build script
./build.sh

# Or directly with Docker
docker build -t rl_irctc .
```

### Run the Container

```bash
# Using the run script
./run.sh

# Or directly with Docker (with custom user ID)
docker run -p 80:80 -e RL_ENV_CURRENT_USER_ID=<user-id> rl_irctc
```

The image is self-contained and includes:
- Frontend (Next.js)
- Backend (FastAPI)
- Database with seed data
- Grader and tasks

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `RL_ENV_CURRENT_USER_ID` | Current user ID for the session | `2269f94b-be61-436b-ae93-251560170cf4` |

> **Note**: All other configuration is baked into the image. Only `RL_ENV_CURRENT_USER_ID` needs to be set at runtime.

---

## Docker Compose (Alternative)

```bash
# Build and run
docker compose up --build

# Run in background
docker compose up --build -d
```

---

## Access the Application

Once running, open your browser:

- **Application**: http://localhost (port 80)
- **API Documentation**: http://localhost/api/docs (Swagger UI)
- **API ReDoc**: http://localhost/api/redoc

---

## Development Mode

For local development with hot reloading:

```bash
# Run both frontend and backend with HMR
./run.sh --dev

# Or use pnpm
pnpm dev
```

Development URLs:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000

### Common Development Commands

```bash
pnpm dev        # run frontend/backend dev servers with HMR
pnpm migrate    # run database migrations
pnpm seed       # seed the database with initial data
pnpm reset      # reset database (drop, migrate, seed)
pnpm kill       # kill all running dev processes
```

---

## For Training Infrastructure

This image is designed for zero-config deployment:

```bash
# Build
docker build -t rl_irctc .

# Run with dynamic user ID
docker run -p 80:80 -e RL_ENV_CURRENT_USER_ID=<task-specific-user-id> rl_irctc
```

The `/api/grade` endpoint is available for task grading, and `/api/state` for environment state management.

---

## Project Structure

- `backend/` – FastAPI app with SQLite database
- `frontend/` – Next.js App Router UI
- `grader/` – Task automation harness
- `docker/` – Production Dockerfile, nginx, and Supervisor configs
- `scripts/` – Operational tooling
- `mcp/` – MCP schema source of truth: `golden/` (verbatim golden schemas), `schema/` (machine-readable extractions), `SOURCES.md` (hunt log)

---

## State Schema

Regenerate the canonical schema anytime you update `StatePayload`:

```bash
cd backend
uv run python scripts/generate_state_schema.py
```

The schema is written to `backend/data/state_schema.json` for sharing with clients.

## MCP / API Schema Source of Truth

`docs/MCP_SCHEMA_REFERENCE.md` is the single source of truth for this app's eventual **MCP
tool / API contract**. It is captured *before* the backend schema is finalized so the app
schema and the MCP contract are aligned from day one — instead of discovering the mismatch
during MCP development and papering over it with brittle adapters.

- **Precedence is fidelity-first.** The web API still mirrors the reference network traffic
  1:1. Where the golden MCP contract genuinely differs, the delta is recorded in that doc's
  *Conflicts* table as one documented, tested adapter — the web API is never bent to match.
- **Populate it** by running the `/schema-intake` slash command inside this project in Claude
  Code. It identifies the app, captures a provided golden schema or hunts official MCP/API
  docs, drafts the reference, and gates on your review.
- `AGENTS.md` points every schema decision at this doc (the *Schema Source of Truth* section;
  `CLAUDE.md` imports `AGENTS.md`), and `.claude/hooks/inject_schema_ref.sh` re-injects a
  reminder each prompt — but only once the doc's **Status** is `golden`/`draft-reviewed`, so
  apps with no docs add zero overhead and behave exactly as before.

## Launching with a different DB

The image bakes a default DB at `/app/backend/data/data.db` and declares
`/app/backend/data` as a `VOLUME`, so parallel `docker run` invocations get
independent state automatically.

To run a sandbox against a different DB, mount the host file into the
container and set `RL_ENV_DATABASE_SEED` to the in-container path. On every
boot, `docker/start.sh` validates the seed (file exists, valid SQLite, has a
`users` table), copies it into the working DB path, and only then starts the
backend. The host file is only ever read (`cp` reads it; SQLite opens the
copy, not the seed), and restarting the container re-copies for a clean
re-run.

```bash
docker run -p 8001:80 \
  -v /host/datasets/variant.db:/seeds/variant.db:ro \
  -e RL_ENV_DATABASE_SEED=/seeds/variant.db \
  rl_irctc
```

Three states, all explicit:

| `RL_ENV_DATABASE_SEED` | File at the path | Behavior |
|---|---|---|
| unset / empty | n/a | Use the image-baked DB |
| set | exists & valid | Copy + boot |
| set | missing, invalid, or copy fails | Exit 1, container fails |

The fail-loud behavior is deliberate: when an orchestrator sets
`RL_ENV_DATABASE_SEED` it has declared an intent to seed, so any breakdown
(typo'd mount target, corrupt seed, no-such-file) crashes the container
instead of silently falling back to the baked DB.

`:ro` on the mount is optional — adding it tells the kernel to refuse any
write to the seed file, turning the host-unmodified property from a
convention into a hard guarantee. Useful when sharing one seed across many
parallel containers; not required for routine launches.
