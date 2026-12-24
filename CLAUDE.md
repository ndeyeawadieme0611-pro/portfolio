# CLAUDE.md — Portfolio / CV en ligne

Ce fichier guide Claude Code sur ce projet. À lire en entier avant toute action.
L'architecture détaillée et les décisions sont dans `docs/architecture.md`.

## Contexte

- Projet : CV en ligne (portfolio) de Ndeye Awa Dieme, étudiante en M2 Réseaux, Cybersécurité, Cloud et Automatisation (Sorbonne Université, alternance Cloud/DevOps).
- Cadre : UE « Outils logiciels DevOps & CI/CD ». Le projet doit démontrer une chaîne DevOps complète : dev local conteneurisé, CI, CD, prod gratuite, base de données, IaC.
- Public du site : recruteurs. Priorités : affichage instantané, sobriété, fiabilité.
- **C'est un portfolio, pas seulement un CV** : les projets sont au centre (voir ADR-07). Ordre de la page d'accueil : accroche + liens (LinkedIn, GitHub, CV PDF) → projets phares → expériences / formation / compétences / certifications → contact.
- **Le design est défini dans `docs/design.md`** (beige et violet doux, thème clair/sombre, photo, badges CI/CD, logos de technologies, schémas d'architecture animés, animations légères). Le suivre strictement ; demander avant tout choix visuel non couvert.

## Façon de travailler (important)

1. **Travailler phase par phase** (voir « Plan de construction »). À la fin de chaque phase : lancer les tests, résumer ce qui a été fait, puis **s'arrêter et attendre ma validation** avant la phase suivante.
2. **Expliquer en français** ce que tu fais et pourquoi, avec des exemples simples : je suis en apprentissage et je dois pouvoir présenter chaque choix en soutenance et en entretien.
3. **Workflow Git (GitHub Flow), noté par le professeur :**
   - Chaque tâche = une **issue GitHub**, rattachée au milestone de sa phase et suivie dans le board GitHub Projects.
   - **Jamais de commit direct sur `main`.** Une branche par issue : `<type>/<n°issue>-<description>` (ex. `feat/3-health-endpoint`, `ci/12-backend-tests`).
   - Petits commits au format **Conventional Commits** : `feat(api): add health endpoint (#3)`. Types : `feat`, `fix`, `ci`, `docs`, `chore`, `test`, `refactor`, `build`.
   - Merge uniquement via **Pull Request** remplie avec le template (`Closes #n` pour fermer l'issue), CI verte obligatoire, puis suppression de la branche.
   - Fin de chaque phase : **tag SemVer** + GitHub Release (`v0.1.0`, `v0.2.0`… ; `v1.0.0` à la mise en prod).
   - À la fin de chaque tâche, indiquer ce qu'il faut capturer pour le rapport Canva.
4. **Aucun secret dans le code ni dans git.** Toute config passe par des variables d'environnement. Maintenir `.env.example` à jour ; `.env` est dans `.gitignore`.
5. Chaque endpoint de l'API a au moins un test. Pas de phase terminée avec des tests rouges.
6. Si une décision n'est pas couverte par ce fichier ou par `docs/architecture.md`, **me demander** plutôt que deviner.
7. **Travail sur une issue avec Claude Code :** je crée l'issue et la branche moi-même. Tu travailles uniquement dans le périmètre de l'issue indiquée, tu lances les tests et le lint, puis tu t'arrêtes et tu me résumes les fichiers modifiés. **Tu ne committes pas et tu ne pousses pas** : je relis le diff, je committe et j'ouvre la PR.

## Environnement de dev

- Poste : Chromebook avec l'environnement Linux activé (Debian). Docker et Docker Compose y tournent.
- Tout doit démarrer avec une seule commande : `make up` (alias de `docker compose up --build`).

## Stack

| Couche | Choix |
|---|---|
| Frontend | React + TypeScript + Vite, Tailwind CSS v4, TanStack Query, React Router |
| Tests front | Vitest + Testing Library, ESLint |
| Backend | Python 3.12, FastAPI, Pydantic Settings, SQLAlchemy 2, Alembic, driver `psycopg` (v3) |
| Tests back | pytest + httpx, ruff (lint + format) |
| Gestion deps Python | `uv` |
| Base | PostgreSQL 16 (conteneur en local, Neon en prod) |
| Conteneurs | Docker multi-stage, utilisateur non-root, Docker Compose en local |
| CI/CD | GitHub Actions, images sur GHCR, Trivy, Lighthouse CI |
| Prod | Render (Static Site pour le front, Web Service pour l'API) + Neon |
| IaC (bonus) | Terraform pour un déploiement AWS à la demande (apply/destroy) |

## Structure du repo

```
portfolio/
├── CLAUDE.md
├── README.md
├── Makefile
├── docker-compose.yml
├── .env.example
├── data/
│   └── cv.yaml                # SOURCE UNIQUE du contenu du CV
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── entrypoint.sh          # migrations → seed → uvicorn
│   ├── alembic/
│   ├── app/
│   │   ├── main.py            # création app, CORS, routers
│   │   ├── config.py          # Pydantic Settings
│   │   ├── db.py              # engine, session
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── seed.py            # charge data/cv.yaml en base (idempotent)
│   │   └── routers/           # health.py, cv.py, contact.py
│   └── tests/
├── frontend/
│   ├── Dockerfile             # build Node → Nginx (utilisé en local prod-like et sur AWS)
│   ├── nginx.conf
│   ├── scripts/build-cv-json.mjs   # data/cv.yaml → src/data/cv.json
│   ├── src/
│   │   ├── data/cv.json       # GÉNÉRÉ au build, ne pas éditer à la main (gitignored)
│   │   ├── api/               # client API + hooks TanStack Query
│   │   ├── components/
│   │   └── pages/             # Home, ProjectDetail, NotFound
│   └── lighthouserc.json
├── tools/cv-pdf/              # template HTML + script WeasyPrint → cv.pdf
├── infra/terraform/           # bonus AWS
├── docs/architecture.md
└── .github/workflows/
    ├── ci.yml
    ├── cd.yml
    └── release.yml            # sur tag : génère cv.pdf et l'attache à la release
```

## Règles d'architecture à respecter

- **`data/cv.yaml` est la source unique du contenu.** Il alimente (1) le snapshot `cv.json` intégré au front au build et (2) la base via le seed. Ne jamais dupliquer le contenu ailleurs.
- **Affichage instantané** : le front affiche d'abord le snapshot `cv.json` (`initialData` de TanStack Query), puis rafraîchit depuis `GET /api/cv` en arrière-plan. La page ne doit **jamais** attendre l'API pour s'afficher.
- **Réveil de l'API** : au montage de l'app, appel silencieux à `GET /health` (erreurs ignorées), pour que l'API soit réveillée quand le visiteur arrive au formulaire de contact.
- **12-factor** : même code et même image partout ; seules les variables d'environnement changent.
- **CORS** : origines autorisées lues depuis `FRONTEND_URLS` (liste séparée par des virgules). Jamais `*`.
- **`VITE_API_URL`** est injectée au build (elle est figée dans le bundle).
- **Disque éphémère en prod** : l'API n'écrit jamais de fichier ; tout état persistant va en base. Les images du site sont des assets statiques du front.
- **Seed idempotent** : relancer le seed N fois donne le même résultat (remplacement transactionnel du contenu du CV ; ne touche jamais à `contact_messages`).
- **`/health`** vérifie aussi la base (`SELECT 1`) et renvoie 503 si elle ne répond pas.
- Formulaire de contact protégé : validation Pydantic (email valide, longueurs max), champ honeypot, limitation de débit simple par IP.

## Variables d'environnement

| Variable | Où | Exemple local |
|---|---|---|
| `DATABASE_URL` | API | `postgresql+psycopg://app:app@db:5432/app` |
| `FRONTEND_URLS` | API | `http://localhost:5173` |
| `ENVIRONMENT` | API | `local` / `production` |
| `VITE_API_URL` | build front | `http://localhost:8000` |

En prod, `DATABASE_URL` pointe vers Neon et se termine par `?sslmode=require`.

## Commandes (Makefile)

| Commande | Effet |
|---|---|
| `make up` | Lance front + API + db (`docker compose up --build`) |
| `make down` | Arrête tout |
| `make test` | Tests back + front |
| `make lint` | ruff + eslint |
| `make migrate` | `alembic upgrade head` dans le conteneur API |
| `make seed` | Recharge `data/cv.yaml` en base |
| `make cv-json` | Régénère `frontend/src/data/cv.json` |

URLs locales : front http://localhost:5173, API http://localhost:8000, docs API http://localhost:8000/docs.

## Plan de construction (une phase à la fois)

**Phase 0 — Initialisation**
Repo git, `.gitignore`, `.env.example`, `Makefile`, `README.md` squelette, `data/cv.yaml` avec un contenu d'exemple que je remplacerai.
✅ Fini quand : l'arborescence existe et `git status` est propre après le premier commit.

**Phase 1 — Squelette API**
FastAPI, `config.py`, `GET /health` (sans base pour l'instant), pytest + ruff.
✅ Fini quand : `pytest` vert, `/docs` accessible.

**Phase 2 — Base de données**
Modèles (voir `docs/architecture.md`), première migration Alembic, `seed.py`, `GET /api/cv`, `GET /api/projects/{slug}`, `POST /api/contact`, `/health` qui vérifie la base. Tests avec un Postgres de test.
✅ Fini quand : tests verts, seed relançable sans doublon.

**Phase 3 — Frontend**
Vite + React + TS + Tailwind, script `build-cv-json`, pages Home / ProjectDetail / 404, TanStack Query avec snapshot en `initialData`, ping `/health`, formulaire de contact avec états (envoi, succès, erreur, API en réveil). Design sobre, responsive, mode sombre.
✅ Fini quand : la page s'affiche API éteinte, tests Vitest verts.

**Phase 4 — Conteneurisation**
Dockerfiles multi-stage, non-root, healthchecks ; `docker-compose.yml` avec `depends_on: condition: service_healthy` ; `entrypoint.sh` (migrations → seed → uvicorn).
✅ Fini quand : `make up` depuis un clone neuf fait tout tourner.

**Phase 5 — CI (GitHub Actions)**
Jobs parallèles `backend` (ruff, pytest avec service Postgres) et `frontend` (eslint, vitest, build). Build des images + scan Trivy (échec sur CRITICAL). Lighthouse CI sur le build front (performance ≥ 0,9).
✅ Fini quand : une PR affiche tous les checks verts. Je configure ensuite la protection de `main`.

**Phase 5b — CV PDF automatisé**
`tools/cv-pdf/` (template HTML + CSS d'impression, script Python WeasyPrint lisant `data/cv.yaml`). Job CI qui génère le PDF sur chaque PR (artefact de workflow) ; `release.yml` qui l'attache à la GitHub Release sur chaque tag `v*`. Bouton « Télécharger mon CV » pointant vers `releases/latest/download/cv.pdf`.
✅ Fini quand : un tag produit une release contenant `cv.pdf` à jour.

**Phase 6 — CD + production**
Sur push `main` : push image API sur GHCR (tags `sha` + `latest`), appel du deploy hook Render (secret `RENDER_DEPLOY_HOOK_URL`), puis smoke test `curl -f https://<api>/health` avec retries (cold start). Documenter la config Render (static site + web service) et Neon dans le README.
✅ Fini quand : un merge sur `main` met la prod à jour sans action manuelle.

**Phase 7 — Bonus Terraform AWS**
`infra/terraform/` : VPC minimal (subnet public, **pas de NAT Gateway**), une EC2 qui lance les deux images via Docker Compose, security group restreint. Variables pour la région et la taille d'instance. Documenter `terraform apply` / `terraform destroy`.
✅ Fini quand : `apply` donne une URL fonctionnelle et `destroy` supprime tout.

**Phase 8 — Finitions**
README avec badges CI, schéma d'architecture, captures, section « choix techniques et limites ».
