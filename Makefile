# Les recettes commencent par ">" au lieu d'une tabulation (évite les erreurs de copier-coller)
.RECIPEPREFIX := >
.PHONY: up down logs ps test lint db-shell reset-db migrate seed

up:        ## Lance l'API et PostgreSQL
> docker compose up --build -d

down:      ## Arrête tout (les données sont conservées)
> docker compose down

logs:      ## Affiche les logs en continu
> docker compose logs -f

ps:        ## État des conteneurs
> docker compose ps

test:      ## Tests du backend
> cd backend && uv run pytest -v

lint:      ## Lint et formatage du backend
> cd backend && uv run ruff check . && uv run ruff format --check .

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
