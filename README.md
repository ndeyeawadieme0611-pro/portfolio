# Portfolio de Ndeye Awa Dieme

[![CI](https://github.com/ndeyeawadieme0611-pro/portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ndeyeawadieme0611-pro/portfolio/actions/workflows/ci.yml)
[![Docker image](https://github.com/ndeyeawadieme0611-pro/portfolio/actions/workflows/docker.yml/badge.svg?branch=main)](https://github.com/ndeyeawadieme0611-pro/portfolio/actions/workflows/docker.yml)
[![Release](https://img.shields.io/github/v/release/ndeyeawadieme0611-pro/portfolio)](https://github.com/ndeyeawadieme0611-pro/portfolio/releases)

Mon portfolio en ligne, et surtout la chaîne DevOps qui le construit, le teste, le scanne et le déploie automatiquement à chaque merge.

**Site : https://ndeye-awa-dieme.onrender.com**

Projet réalisé pour l'UE « Outils logiciels DevOps & CI/CD » du M2 Réseaux, Cybersécurité, Cloud et Automatisation (Sorbonne Université), décembre 2026 - janvier 2027.

## Architecture

```mermaid
flowchart LR
  V[Visiteur] --> F[Site React<br/>Render Static Site]
  V -- HTTPS --> A[API FastAPI<br/>Render Web Service]
  A --> D[(PostgreSQL<br/>Neon)]
  A -- notification --> E[Resend<br/>email]
```

Le navigateur charge le site, puis appelle l'API. Le contenu du CV est intégré au site pendant le build : la page s'affiche tout de suite, même si l'API gratuite est endormie, puis se met à jour en arrière-plan.

## Chaîne CI/CD

```mermaid
flowchart LR
  PR[Pull request] --> B[Backend<br/>ruff + pytest]
  PR --> FR[Frontend<br/>ESLint + Vitest + build<br/>+ Lighthouse]
  PR --> I[Image Docker<br/>build + scan Trivy]
  B --> M{Checks verts ?}
  FR --> M
  I --> M
  M -- merge sur main --> P[Build + scan<br/>puis push GHCR]
  P --> R[Préprod<br/>déploiement + vérifications]
  R --> V{Validation<br/>manuelle}
  V -- même image --> S[Production<br/>déploiement + vérifications]
```

- Les trois checks sont obligatoires pour merger dans `main`, qui est protégée.
- Une image contenant une faille critique corrigeable n'est ni publiée, ni déployée.
- Le déploiement vise l'image exacte du commit (`sha-xxxxxxx`), pas `latest`.
- Une performance ou une accessibilité sous 90/100 (Lighthouse) bloque la pull request.
- Chaque tag `v*` génère `cv.pdf` depuis `data/cv.yaml` et l'attache à la release GitHub.
- Chaque déploiement vérifie la version et l'environnement de l'API, le contenu servi depuis Neon, puis la version du site.
- La production n'est mise à jour qu'après une validation manuelle, avec l'image déjà testée en préprod.

## Environnements

| | Local | Recette | Préprod | Production |
|---|---|---|---|---|
| Rôle | Développer | Essayer une branche avant le merge | Répétition générale | Visiteurs |
| Où | Docker Compose | AWS, à la demande (Terraform) | Render | Render |
| Déclenchement | `make up` | `terraform apply` | Automatique, à chaque merge | Validation manuelle |
| API | Construite sur place | Image GHCR | Image GHCR du commit | La même image que la préprod |
| Base | Conteneur PostgreSQL 18, volume Docker | Conteneur PostgreSQL 18, supprimé avec le serveur | Neon, projet séparé | Neon |
| Migrations et contenu | `make migrate`, `make seed` | Au démarrage de l'API | Au démarrage de l'API | Au démarrage de l'API |
| Emails | Facultatifs | Non | Non | Oui |
| `ENVIRONMENT` | `local` | `recette` | `preprod` | `production` |

Hors production, une étiquette `env: ...` s'affiche en bas du site.

## Stack

| Couche | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, TanStack Query |
| Backend | Python 3.14, FastAPI, SQLAlchemy, Alembic |
| Base de données | PostgreSQL 18 (conteneur en local, Neon en préprod et en production) |
| Conteneurs | Docker multi-stage, Docker Compose |
| CI/CD | GitHub Actions, GHCR, Trivy, Lighthouse CI, Dependabot |
| Infrastructure as Code | Terraform (AWS, à la demande) |
| Production | Render (site et API), Neon, Resend |

## Lancer le projet en local

Prérequis : Docker avec Compose, `make` et [uv](https://docs.astral.sh/uv/). Node.js 24.15 ou plus pour lancer les tests du frontend.

```bash
git clone https://github.com/ndeyeawadieme0611-pro/portfolio.git
cd portfolio
cp .env.example .env
make up        # site, API et PostgreSQL
make migrate   # crée les tables
make seed      # charge data/cv.yaml
```

| Service | Adresse |
|---|---|
| Site | http://localhost:5173 |
| API | http://localhost:8000 |
| Documentation de l'API | http://localhost:8000/docs |

Autres commandes utiles :

| Commande | Effet |
|---|---|
| `make test` | Tests du backend et du frontend |
| `make test-integration` | Tests du backend avec un vrai PostgreSQL |
| `make lint` | Lint du backend et du frontend |
| `make logs` | Logs en continu |
| `make down` | Arrête tout, les données sont conservées |

## Déployer sur AWS à la demande

[`infra/terraform`](infra/terraform) crée un réseau, un pare-feu et un serveur EC2 qui lance le site, l'API et PostgreSQL. Cet environnement sert aux démonstrations : il est détruit juste après, et le site public reste sur Render.

Prérequis : Terraform 1.15 ou plus, AWS CLI 2.32 ou plus et un compte AWS.

```bash
aws login
cd infra/terraform
terraform init
terraform plan      # simulation : 9 ressources à créer
terraform apply     # affiche l'adresse du site, prêt en 5 à 10 minutes
terraform destroy   # supprime tout
```

- Seul le port 80 est ouvert : ni SSH, ni accès direct à la base.
- Pas de NAT Gateway, facturée à l'heure et inutile ici.
- Le mot de passe de la base est créé sur le serveur : il n'est ni dans git, ni dans l'état Terraform.
- Le code Terraform est vérifié sur chaque pull request qui le modifie (format et validation).

## Configuration

Le même code tourne partout : seules les variables d'environnement changent.

| Variable | Utilisée par | Rôle |
|---|---|---|
| `DATABASE_URL` | API | Connexion à PostgreSQL |
| `FRONTEND_URLS` | API | Origines autorisées (CORS) |
| `ENVIRONMENT` | API | `local`, `recette`, `preprod` ou `production` |
| `RESEND_API_KEY` | API | Clé d'envoi des emails (facultative) |
| `CONTACT_EMAIL_TO` | API | Destinataire des notifications (facultative) |
| `VITE_API_URL` | Build du site | Adresse de l'API |

## API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | État de l'API et de la base, version déployée |
| GET | `/api/cv` | Contenu complet du CV |
| GET | `/api/projects/{slug}` | Détail d'un projet |
| POST | `/api/contact` | Enregistre un message et envoie une notification |

## Choix techniques

- **Contenu as code** : [`data/cv.yaml`](data/cv.yaml) est la source unique. Il alimente le site au build, la base au démarrage de l'API et le CV en PDF ([`tools/cv-pdf`](tools/cv-pdf)).
- **Migrations au démarrage** : le conteneur applique Alembic, charge le contenu, puis lance l'API.
- **Render et Neon plutôt qu'AWS** : le site doit rester en ligne gratuitement, sans date d'expiration.
- **Email par HTTPS** : Render bloque les ports SMTP sur son offre gratuite, l'API passe donc par Resend.

Le détail des décisions se trouve dans [`docs/architecture.md`](docs/architecture.md).

## Sécurité

- Aucun secret dans git : variables d'environnement et secrets GitHub.
- Clé d'email limitée à l'envoi (moindre privilège).
- Image exécutée par un utilisateur non-root et scannée avant publication.
- Action Trivy épinglée par SHA de commit, car un tag peut être déplacé.
- CORS limité au site.
- Formulaire protégé : validation, champ piège contre les robots, 5 messages par heure et par adresse IP.

## Méthode de travail

- GitHub Flow : une branche par tâche, une pull request, des checks verts, puis le merge.
- Messages de commit au format Conventional Commits.
- Versions sémantiques, publiées dans les [releases](https://github.com/ndeyeawadieme0611-pro/portfolio/releases).
- Incident documenté : [migration appliquée sur la mauvaise base](docs/postmortems/2026-12-23-database-url-globale.md).

## Limites connues

- L'API gratuite s'endort après 15 minutes sans trafic. Son réveil peut prendre environ une minute.
- La limite de messages est gardée en mémoire : elle repart à zéro à chaque redémarrage de l'API.
- Si l'envoi d'un email échoue, il n'est pas retenté. Le message reste enregistré en base.

## Évolutions possibles

- HTTPS et nom de domaine sur l'environnement AWS.
- État Terraform partagé et verrouillé dans S3, pour travailler à plusieurs.
