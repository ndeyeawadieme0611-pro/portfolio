"""Génère le CV en PDF depuis data/cv.yaml. Usage : uv run python generate.py [cv.pdf]"""

import sys
from datetime import date
from pathlib import Path

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from weasyprint import HTML

HERE = Path(__file__).resolve().parent
CV_FILE = HERE.parents[1] / "data" / "cv.yaml"
# Projets détaillés dans le CV, dans cet ordre (slugs de cv.yaml).
PROJECTS = ["cloud-hybride-bancaire", "kubeedge-iot"]
SITE_URL = "https://ndeye-awa-dieme.onrender.com"
MONTHS = "janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.".split()


def month(value: date | None) -> str:
    """2024-10-01 devient « oct. 2024 » ; une date absente veut dire « en cours »."""
    return f"{MONTHS[value.month - 1]} {value.year}" if value else "en cours"


def bullets(text: str | None) -> list[str]:
    """Garde les lignes « - ... » d'un texte, sans leur tiret."""
    return [line[2:] for line in (text or "").splitlines() if line.startswith("- ")]


def stack_line(text: str | None) -> str:
    """Renvoie la ligne « Stack : ... » d'une expérience, ou une chaîne vide."""
    return next((line for line in (text or "").splitlines() if line.startswith("Stack")), "")


def main() -> None:
    output = Path(sys.argv[1] if len(sys.argv) > 1 else "cv.pdf")
    cv = yaml.safe_load(CV_FILE.read_text(encoding="utf-8"))

    env = Environment(loader=FileSystemLoader(HERE), autoescape=True, undefined=StrictUndefined)
    env.filters.update(month=month, bullets=bullets, stack_line=stack_line)
    by_slug = {project["slug"]: project for project in cv["projects"]}
    projects = [by_slug[slug] for slug in PROJECTS]
    html = env.get_template("template.html").render(cv=cv, projects=projects, site_url=SITE_URL)

    document = HTML(string=html).render()
    if len(document.pages) != 1:
        sys.exit(f"Le CV fait {len(document.pages)} pages : il doit tenir sur une seule.")
    document.write_pdf(output)
    print(f"{output} généré : 1 page, {len(projects)} projets.")


if __name__ == "__main__":
    main()
