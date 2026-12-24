import pytest
from sqlalchemy import func, select

from app import models
from app.rate_limit import contact_limiter

VALID = {
    "name": "Recruteuse",
    "email": "recrutement@example.com",
    "message": "Bonjour, votre profil nous intéresse.",
}


@pytest.fixture(autouse=True)
def reset_limiter():
    contact_limiter.reset()
    yield
    contact_limiter.reset()


def count_messages(db) -> int:
    return db.scalar(select(func.count()).select_from(models.ContactMessage))


def test_valid_message_is_stored(client, db_session):
    response = client.post("/api/contact", json=VALID)
    assert response.status_code == 201
    assert count_messages(db_session) == 1


def test_invalid_email_is_rejected(client, db_session):
    response = client.post("/api/contact", json={**VALID, "email": "pas-un-email"})
    assert response.status_code == 422
    assert count_messages(db_session) == 0


def test_too_short_message_is_rejected(client):
    assert client.post("/api/contact", json={**VALID, "message": "Salut"}).status_code == 422


def test_honeypot_is_silently_ignored(client, db_session):
    response = client.post("/api/contact", json={**VALID, "website": "http://spam.example"})
    assert response.status_code == 201
    assert count_messages(db_session) == 0


def test_rate_limit_blocks_flood(client):
    for _ in range(5):
        assert client.post("/api/contact", json=VALID).status_code == 201
    assert client.post("/api/contact", json=VALID).status_code == 429
