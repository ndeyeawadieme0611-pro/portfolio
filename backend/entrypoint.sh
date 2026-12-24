#!/bin/sh
# Démarrage en production : migrer la base, charger le contenu, puis lancer l'API.
set -e

echo "==> Migrations Alembic"
alembic upgrade head

echo "==> Chargement du contenu (data/cv.yaml)"
python -m app.seed

echo "==> Démarrage de l'API"
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
