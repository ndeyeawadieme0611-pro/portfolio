import json
import logging
import urllib.request

from app.config import settings

logger = logging.getLogger(__name__)
RESEND_URL = "https://api.resend.com/emails"


def send_contact_email(name: str, email: str, message: str) -> None:
    """Prévient par email qu'un message est arrivé. Une panne d'email ne bloque jamais l'API."""
    api_key = settings.resend_api_key.get_secret_value()
    if not api_key or not settings.contact_email_to:
        return  # en local et en CI : pas de clé, donc pas d'envoi

    body = {
        "from": "Portfolio <onboarding@resend.dev>",
        "to": [settings.contact_email_to],
        "reply_to": email,
        "subject": f"Portfolio : message de {' '.join(name.split())}",
        "text": f"Nom : {name}\nEmail : {email}\n\n{message}",
    }
    request = urllib.request.Request(
        RESEND_URL,
        data=json.dumps(body).encode(),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "portfolio-api",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=10):
            pass
    except OSError as error:
        logger.error("Notification email non envoyée : %s", error)
