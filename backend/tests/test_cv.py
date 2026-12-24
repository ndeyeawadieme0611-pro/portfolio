from sqlalchemy import func, select

from app import models
from app.seed import load_cv, seed


def test_cv_file_is_valid():
    cv = load_cv()
    slugs = [project.slug for project in cv.projects]
    assert cv.profile.full_name
    assert len(slugs) == len(set(slugs)), "Chaque projet doit avoir un slug unique"


def test_get_cv_returns_content(client, seeded):
    response = client.get("/api/cv")
    assert response.status_code == 200
    body = response.json()
    assert body["profile"]["full_name"] == load_cv().profile.full_name
    assert len(body["projects"]) == len(load_cv().projects)
    assert isinstance(body["projects"][0]["stack"], list)


def test_get_cv_before_seed_returns_503(client):
    assert client.get("/api/cv").status_code == 503


def test_get_project_by_slug(client, seeded):
    slug = load_cv().projects[0].slug
    response = client.get(f"/api/projects/{slug}")
    assert response.status_code == 200
    assert response.json()["slug"] == slug


def test_unknown_project_returns_404(client, seeded):
    assert client.get("/api/projects/does-not-exist").status_code == 404


def test_seed_is_idempotent(seeded):
    seed(seeded, load_cv())
    count = seeded.scalar(select(func.count()).select_from(models.Project))
    assert count == len(load_cv().projects)


def test_cv_exposes_availability(client, seeded):
    body = client.get("/api/cv").json()
    assert body["profile"]["availability"] == load_cv().profile.availability
