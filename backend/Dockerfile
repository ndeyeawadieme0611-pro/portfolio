# Contexte de build : racine du repo (docker build -f backend/Dockerfile .)

# ---------- Étape 1 : builder (installe les dépendances) ----------
FROM python:3.14-slim AS builder
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=0

WORKDIR /app

COPY backend/pyproject.toml backend/uv.lock backend/.python-version ./
RUN uv sync --locked --no-dev --no-install-project

COPY backend/app ./app
COPY backend/alembic ./alembic
COPY backend/alembic.ini backend/entrypoint.sh ./

# ---------- Étape 2 : runtime (image finale légère) ----------
FROM python:3.14-slim AS runtime

RUN useradd --create-home --uid 1000 appuser
WORKDIR /app
COPY --from=builder --chown=appuser:appuser /app /app
COPY --chown=appuser:appuser data/cv.yaml /data/cv.yaml

ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1

ARG GIT_SHA=dev
ENV GIT_SHA=${GIT_SHA}

USER appuser
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1

CMD ["sh", "/app/entrypoint.sh"]
