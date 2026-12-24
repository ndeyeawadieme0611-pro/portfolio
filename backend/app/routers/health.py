from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import settings
from app.db import get_db

router = APIRouter(tags=["health"])
DbSession = Annotated[Session, Depends(get_db)]


@router.get("/health")
def health(db: DbSession) -> JSONResponse:
    body = {
        "status": "ok",
        "environment": settings.environment,
        "version": settings.git_sha[:7],
        "db": "ok",
    }
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        body.update(status="degraded", db="unavailable")
        return JSONResponse(status_code=503, content=body)
    return JSONResponse(content=body)
