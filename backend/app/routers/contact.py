from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, Request
from sqlalchemy.orm import Session

from app import models
from app.db import get_db
from app.notify import send_contact_email
from app.rate_limit import client_ip, contact_limiter
from app.schemas import ContactAck, ContactIn

router = APIRouter(prefix="/api", tags=["contact"])
DbSession = Annotated[Session, Depends(get_db)]


@router.post("/contact", status_code=201, response_model=ContactAck)
def create_message(
    payload: ContactIn, request: Request, db: DbSession, background: BackgroundTasks
) -> ContactAck:
    contact_limiter.check(client_ip(request))

    if payload.website:
        # Robot détecté : on répond comme si tout allait bien, sans rien enregistrer.
        return ContactAck(status="received")

    db.add(models.ContactMessage(name=payload.name, email=payload.email, message=payload.message))
    db.commit()
    background.add_task(send_contact_email, payload.name, payload.email, payload.message)
    return ContactAck(status="received")
