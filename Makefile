# Les recettes commencent par ">" au lieu d'une tabulation (évite les erreurs de copier-coller)
.RECIPEPREFIX := >
.PHONY: up down logs ps test lint db-shell reset-db migrate seed test-integration cv-json

up:        ## Lance le front, l'API et PostgreSQL
> docker compose up --build -d

down:      ## Arrête tout (les données sont conservées)
> docker compose down

logs:      ## Affiche les logs en continu
> docker compose logs -f

ps:        ## État des conteneurs
> docker compose ps

# Installe les dépendances du front seulement si package-lock.json a changé
frontend/node_modules: frontend/package.json frontend/package-lock.json
> cd frontend && npm ci && touch node_modules

test: frontend/node_modules  ## Tests du backend et du frontend
> cd backend && uv run pytest -v
> cd frontend && npm test

lint: frontend/node_modules  ## Lint du backend (ruff) et du frontend (ESLint)
> cd backend && uv run ruff check . && uv run ruff format --check .
> cd frontend && npm run lint

cv-json: frontend/node_modules  ## Régénère frontend/src/data/cv.json depuis data/cv.yaml
> cd frontend && npm run cv-json

db-shell:  ## Console SQL sur la base locale
> docker compose exec db psql -U app -d app

reset-db:  ## ⚠️ Supprime la base locale et ses données
> docker compose down -v

# Base locale explicite : ignore toute variable DATABASE_URL du terminal
LOCAL_DB := postgresql+psycopg://app:app@localhost:5433/app

migrate:   ## Applique les migrations sur la base Docker locale
> cd backend && DATABASE_URL=$(LOCAL_DB) uv run alembic upgrade head

seed:      ## Charge data/cv.yaml dans la base Docker locale
> cd backend && DATABASE_URL=$(LOCAL_DB) uv run python -m app.seed

TEST_DB := postgresql+psycopg://app:app@localhost:5433/app_test

test-integration:  ## Tests d'intégration sur une base PostgreSQL DÉDIÉE (app_test)
> docker compose exec db createdb -U app app_test 2>/dev/null || true
> cd backend && TEST_DATABASE_URL=$(TEST_DB) uv run pytest -v
