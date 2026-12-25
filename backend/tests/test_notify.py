import json
from unittest.mock import MagicMock

import pytest
from pydantic import SecretStr

from app import notify
from app.config import settings
from app.rate_limit import contact_limiter

MESSAGE = {
    "name": "Recruteuse",
    "email": "recrutement@example.com",
    "message": "Bonjour, votre profil nous intéresse.",
}


@pytest.fixture
def urlopen(monkeypatch):
    """Remplace l'appel réseau : aucun vrai email ne part pendant les tests."""
    contact_limiter.reset()
    fake = MagicMock()
    monkeypatch.setattr(notify.urllib.request, "urlopen", fake)
    monkeypatch.setattr(settings, "resend_api_key", SecretStr("cle-de-test"))
    monkeypatch.setattr(settings, "contact_email_to", "moi@example.com")
    yield fake
    contact_limiter.reset()


def test_contact_sends_email(client, urlopen):
    assert client.post("/api/contact", json=MESSAGE).status_code == 201
    body = json.loads(urlopen.call_args.args[0].data)
    assert body["to"] == ["moi@example.com"]
    assert body["reply_to"] == "recrutement@example.com"


def test_email_failure_does_not_break_contact(client, urlopen):
    urlopen.side_effect = OSError("Resend est en panne")
    assert client.post("/api/contact", json=MESSAGE).status_code == 201


def test_robot_does_not_trigger_email(client, urlopen):
    client.post("/api/contact", json={**MESSAGE, "website": "http://spam.example"})
    urlopen.assert_not_called()


def test_no_email_without_api_key(client, urlopen, monkeypatch):
    monkeypatch.setattr(settings, "resend_api_key", SecretStr(""))
    assert client.post("/api/contact", json=MESSAGE).status_code == 201
    urlopen.assert_not_called()
