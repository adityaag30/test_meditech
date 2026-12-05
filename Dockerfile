# ─── Frontend build stage ───
# Node 22 on Debian 13 (trixie), the runtime's distro, so native modules match.
FROM node:22-trixie-slim AS frontend-build
WORKDIR /app/frontend
# Pinned to pnpm v10 — v11 ships breaking changes (Node 22+ required, config
# moved out of package.json into pnpm-workspace.yaml, new security defaults).
RUN npm install -g pnpm@10.34.9

# Copy package.json and the lock file if present - layer only rebuilds when
# deps change. The lockfile is optional (the `*` glob skips it when absent):
# the template ships none, so a fresh build without a prior `pnpm install`
# still works.
COPY frontend/package.json frontend/pnpm-lock.yaml* ./

# Cache mount keeps the pnpm store across builds (even across platforms).
# --prefer-frozen-lockfile: use the committed lockfile verbatim when it's
# present and current (reproducible); fall back to resolving from package.json
# when there is no lockfile, instead of hard-failing.
RUN --mount=type=cache,target=/root/.local/share/pnpm/store,id=pnpm \
    pnpm install --prefer-frozen-lockfile

COPY frontend/ .
RUN pnpm build

# ─── Backend dependencies stage ───
FROM python:3.13-slim AS backend-build
WORKDIR /app/backend

# Cache apt packages across builds
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt/lists,sharing=locked \
    apt-get update \
    && apt-get install -y --no-install-recommends build-essential pkg-config git

RUN pip install --no-cache-dir uv==0.11.24

# Copy dependency spec + lock file only
COPY backend/pyproject.toml backend/uv.lock* ./

# Cache the uv/pip cache directory - this is the BIG win for Python
RUN --mount=type=cache,target=/root/.cache/uv,id=uv \
    uv sync --no-dev

# Now copy app code (does NOT re-trigger dependency install)
COPY backend/ .

# ─── Final runtime stage ───
FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt/lists,sharing=locked \
    apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends curl gnupg supervisor nginx libnginx-mod-http-js sqlite3 \
    && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs

# pnpm is needed at runtime so supervisor can launch the frontend via the
# framework-agnostic `pnpm start` entrypoint (see docker/supervisor.conf).
# Pinned to match the build stage.
RUN npm install -g pnpm@10.34.9

# Nothing runs pip at runtime (the backend uses its uv venv); its vendored
# packages only add scanner findings.
RUN python -m pip uninstall -y pip

WORKDIR /app

COPY . .
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/health.js /etc/nginx/health.js
COPY docker/supervisor.conf /etc/supervisor/conf.d/supervisor.conf

RUN chmod +x ./docker/start.sh ./docker/nginx-when-ready.sh

# Copy the whole built frontend (source + node_modules + framework build
# output) rather than cherry-picking a framework-specific output dir like
# `.next`. This keeps the runtime stage identical across Next.js / Nuxt /
# SvelteKit / Angular SSR — each is launched uniformly via `pnpm start`.
COPY --from=frontend-build /app/frontend /app/frontend

COPY --from=backend-build /app/backend/.venv /app/backend/.venv
COPY --from=backend-build /app/backend /app/backend

ENV PATH="/app/backend/.venv/bin:$PATH"

RUN cd /app/backend && python scripts/sync_state_and_triggers.py

# Each container gets its own copy of /app/backend/data, seeded from the image.
# Set RL_ENV_DATABASE_SEED to an in-container path to launch against a
# different DB; see README "Launching with a different DB".
VOLUME ["/app/backend/data"]

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=180s --retries=3 \
  CMD curl -fsS http://localhost/health || exit 1

CMD ["./docker/start.sh"]
