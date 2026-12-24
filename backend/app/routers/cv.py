from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.db import get_db
from app.schemas import (
    CertificationSchema,
    CvSchema,
    EducationSchema,
    ExperienceSchema,
    ProfileSchema,
    ProjectSchema,
)

router = APIRouter(prefix="/api", tags=["cv"])
DbSession = Annotated[Session, Depends(get_db)]


@router.get("/cv", response_model=CvSchema)
def get_cv(db: DbSession) -> CvSchema:
    profile = db.scalars(select(models.Profile)).first()
    if profile is None:
        raise HTTPException(status_code=503, detail="CV content not loaded yet")

    skills: dict[str, list[str]] = {}
    for skill in db.scalars(select(models.Skill).order_by(models.Skill.position)):
        skills.setdefault(skill.category, []).append(skill.name)

    return CvSchema(
        profile=ProfileSchema.model_validate(profile),
        experiences=[
            ExperienceSchema.model_validate(item)
            for item in db.scalars(select(models.Experience).order_by(models.Experience.position))
        ],
        education=[
            EducationSchema.model_validate(item)
            for item in db.scalars(select(models.Education).order_by(models.Education.position))
        ],
        projects=[
            ProjectSchema.model_validate(item)
            for item in db.scalars(select(models.Project).order_by(models.Project.position))
        ],
        skills=skills,
        certifications=[
            CertificationSchema.model_validate(item)
            for item in db.scalars(select(models.Certification).order_by(models.Certification.id))
        ],
    )


@router.get("/projects/{slug}", response_model=ProjectSchema)
def get_project(slug: str, db: DbSession) -> models.Project:
    project = db.scalars(select(models.Project).where(models.Project.slug == slug)).first()
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project
