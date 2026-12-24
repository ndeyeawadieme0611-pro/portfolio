"""Tests d'intégration sur un vrai PostgreSQL (CI ou `make test-integration`)."""

import os
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker

from app.db import get_db
from app.main import app
from app.seed import load_cv, seed

DB_URL = os.environ.get("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not DB_URL, reason="TEST_DATABASE_URL non définie")

BACKEND_DIR = Path(__file__).resolve().parents[2]
CV_TABLES = {"profile", "experiences", "education", "projects", "skills", "certifications"}


def run_alembic(engine, action: str, target: str) -> None:
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        getattr(command, action)(config, target)


@pytest.fixture(scope="module")
def pg_engine():
    engine = create_engine(DB_URL)
    run_alembic(engine, "downgrade", "base")  # repart d'une base vide
    run_alembic(engine, "upgrade", "head")
    yield engine
    run_alembic(engine, "downgrade", "base")
    engine.dispose()


def test_migrations_create_all_tables(pg_engine):
    tables = set(inspect(pg_engine).get_table_names())
    assert CV_TABLES | {"contact_messages", "alembic_version"} <= tables


def test_api_serves_cv_from_postgres(pg_engine):
    session = sessionmaker(bind=pg_engine, expire_on_commit=False)()
    seed(session, load_cv())
    app.dependency_overrides[get_db] = lambda: session
    try:
        client = TestClient(app)
        assert client.get("/health").json()["db"] == "ok"
        response = client.get("/api/cv")
        assert response.status_code == 200
        assert response.json()["profile"]["full_name"] == load_cv().profile.full_name
    finally:
        app.dependency_overrides.clear()
        session.close()


def test_downgrade_then_upgrade(pg_engine):
    run_alembic(pg_engine, "downgrade", "base")
    assert set(inspect(pg_engine).get_table_names()) <= {"alembic_version"}
    run_alembic(pg_engine, "upgrade", "head")
    assert CV_TABLES <= set(inspect(pg_engine).get_table_names())
