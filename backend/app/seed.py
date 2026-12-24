"""Charge data/cv.yaml dans la base. Usage : python -m app.seed"""

from pathlib import Path

import yaml
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app import models
from app.db import SessionLocal
from app.schemas import CvSchema

DEFAULT_CV_FILE = Path(__file__).resolve().parents[2] / "data" / "cv.yaml"

CV_TABLES = (
    models.Profile,
    models.Experience,
    models.Education,
    models.Project,
    models.Skill,
    models.Certification,
)


def load_cv(path: Path = DEFAULT_CV_FILE) -> CvSchema:
    """Lit et valide le fichier YAML (erreur explicite si le contenu est invalide)."""
    with path.open(encoding="utf-8") as file:
        return CvSchema.model_validate(yaml.safe_load(file))


def seed(session: Session, cv: CvSchema) -> None:
    """Remplace le contenu du CV en une seule transaction."""
    for model in CV_TABLES:
        session.execute(delete(model))

    session.add(models.Profile(**cv.profile.model_dump()))
    for position, item in enumerate(cv.experiences):
        session.add(models.Experience(**item.model_dump(), position=position))
    for position, item in enumerate(cv.education):
        session.add(models.Education(**item.model_dump(), position=position))
    for position, item in enumerate(cv.projects):
        data = item.model_dump()
        data["stack"] = ", ".join(item.stack)
        session.add(models.Project(**data, position=position))

    position = 0
    for category, names in cv.skills.items():
        for name in names:
            session.add(models.Skill(name=name, category=category, position=position))
            position += 1

    for item in cv.certifications:
        session.add(models.Certification(**item.model_dump()))

    session.commit()


def main() -> None:
    cv = load_cv()
    with SessionLocal() as session:
        seed(session, cv)
    print(f"Seed OK : {len(cv.projects)} projets, {len(cv.experiences)} expériences.")


if __name__ == "__main__":
    main()
