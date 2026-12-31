# Architecture — Portfolio / CV en ligne

## 1. Objectifs

| Besoin | Réponse |
|---|---|
| Travailler en local | Docker Compose : front + API + PostgreSQL, une seule commande |
| Déployer gratuitement | Render (front statique + API) et Neon (PostgreSQL) |
| Déployer en production automatiquement | GitHub Actions : CI sur chaque PR, CD sur chaque merge dans `main` |
| Avoir une base de données | PostgreSQL : contenu du CV + messages de contact |
| Affichage rapide | Snapshot du CV intégré au build + rafraîchissement en arrière-plan |
| Montrer des compétences Cloud | Terraform AWS à la demande (apply/destroy) |
| Prouver ses compétences | Portfolio centré sur les projets, CV en seconde partie |
| CV téléchargeable | PDF généré par la CI depuis `cv.yaml`, publié dans les GitHub Releases |

## 2. Vue d'ensemble

```mermaid
flowchart LR
  subgraph Local["Poste local (Docker Compose)"]
    F1[Front Vite :5173] --> A1[API FastAPI :8000] --> D1[(PostgreSQL)]
  end
  Local -- git push / PR --> GH[GitHub]
  GH --> CI[GitHub Actions CI\nlint · tests · Trivy · Lighthouse]
  CI -- merge main --> CD[GitHub Actions CD]
  CD -- image --> GHCR[(GHCR)]
  CD -- deploy hook --> API2
  subgraph Prod["Production"]
    FS[Render Static Site\nReact build] -- HTTPS --> API2[Render Web Service\nAPI FastAPI]
    API2 --> NEON[(Neon PostgreSQL)]
  end
  GHCR --> API2
  GH -- push main --> FS
```

## 3. Décisions d'architecture

### ADR-01 — Front et API séparés (React + Tailwind / FastAPI)
- **Choix** : SPA React compilée en fichiers statiques + API REST FastAPI.
- **Pourquoi** : 2 services à builder, tester et déployer, ce qui montre mieux une chaîne DevOps multi-services ; le front statique peut être servi par un CDN sans serveur.
- **Conséquences** : il faut gérer CORS et l'URL de l'API au build (`VITE_API_URL`).

### ADR-02 — Production gratuite : Render + Neon plutôt qu'AWS
- **Choix** : Render Static Site (front), Render Web Service gratuit (API, image Docker depuis GHCR), Neon (Postgres).
- **Pourquoi** : le Free Plan AWS des nouveaux comptes fonctionne avec des crédits et expire (6 mois ou crédits épuisés), donc il ne convient pas à un site qui doit rester en ligne. Neon est gratuit sans limite de durée ; la base gratuite de Render expire.
- **Limites acceptées** :
  - l'API gratuite s'endort après 15 min sans trafic (réveil ≈ 1 min) → voir ADR-04 ;
  - disque éphémère → l'API n'écrit aucun fichier ;
  - la base Neon se met en veille après inactivité (réveil rapide).

### ADR-03 — `data/cv.yaml` comme source unique du contenu
- **Choix** : le contenu du CV vit dans un fichier YAML versionné. Il alimente le snapshot du front et la base (seed).
- **Pourquoi** : « contenu as code ». Mettre à jour le CV = modifier le YAML + `git push` ; le pipeline fait le reste, et l'historique git trace chaque modification.
- **Conséquences** : pas d'interface d'administration en V1 (possible en V2).

### ADR-04 — Affichage instantané malgré le cold start
1. **Snapshot au build** : `scripts/build-cv-json.mjs` convertit `data/cv.yaml` en `src/data/cv.json`, intégré au bundle.
2. **Stale-while-revalidate** : TanStack Query affiche le snapshot (`initialData`) puis rafraîchit depuis `/api/cv`.
3. **Réveil anticipé** : ping silencieux de `/health` au chargement de la page.
4. **Optimisations front** : images WebP + `loading="lazy"`, `React.lazy()` pour la page projet, une seule police auto-hébergée (`font-display: swap`), cache long sur `/assets/*`.
5. **Contrôle automatisé** : Lighthouse CI bloque une PR si le score de performance passe sous 0,9.

### ADR-05 — Migrations et seed au démarrage du conteneur
- `entrypoint.sh` : `alembic upgrade head` → `python -m app.seed` → `uvicorn`.
- Le seed est idempotent et transactionnel ; il ne touche jamais à `contact_messages`.

### ADR-06 — AWS en bonus via Terraform
- EC2 dans un VPC minimal (subnet public, **sans NAT Gateway**, qui est facturée à l'heure), lançant les deux images.
- Usage : `terraform apply` pour une démo, `terraform destroy` juste après. Aucune ressource AWS ne tourne en continu.

### ADR-07 — Portfolio centré sur les projets
- **Choix** : la page d'accueil présente d'abord une accroche, puis les projets phares (fiches détaillées), puis la partie CV (expériences, formation, compétences, certifications), puis le contact.
- **Pourquoi** : un CV résume, un portfolio prouve. Chaque projet présente le contexte, le rôle, l'architecture, les choix techniques, le résultat et les liens. Ce portfolio est lui-même un projet phare (pipeline, badges, schéma).
- **Conséquences** : la table `projects` s'enrichit (`featured`, `context`, `role`, `results`, `learnings`, `demo_url`, `diagram`).

### ADR-08 — CV PDF généré par la CI
- **Choix** : un workflow GitHub Actions génère `cv.pdf` depuis `data/cv.yaml` (template HTML + WeasyPrint, dans `tools/cv-pdf/`) et l'attache à chaque GitHub Release. Le site pointe vers `https://github.com/<user>/portfolio/releases/latest/download/cv.pdf`.
- **Pourquoi** : une seule source pour le site et le PDF ; le PDF devient un artefact de build versionné.
- **Conséquences** : le PDF est mis à jour à chaque release ; sur les PR, il est seulement généré et conservé comme artefact de workflow pour relecture.

## 4. Modèle de données

```mermaid
erDiagram
  PROFILE {
    int id PK
    string full_name
    string headline
    text bio
    string location
    string email
    string linkedin_url
    string github_url
  }
  EXPERIENCE {
    int id PK
    string company
    string role
    date start_date
    date end_date "null = en cours"
    text description
    int position
  }
  EDUCATION {
    int id PK
    string school
    string degree
    date start_date
    date end_date
    int position
  }
  PROJECT {
    int id PK
    string slug UK
    string title
    text summary
    text context
    string role
    text details
    text results
    text learnings
    string stack "liste séparée par virgules"
    string repo_url
    string demo_url
    string image
    string diagram
    bool featured
    int position
  }
  SKILL {
    int id PK
    string name
    string category "Cloud, CI/CD, Réseau..."
    int position
  }
  CERTIFICATION {
    int id PK
    string name
    string issuer
    date obtained_on
  }
  CONTACT_MESSAGE {
    int id PK
    string name
    string email
    text message
    datetime created_at
  }
```

## 5. API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | `{"status":"ok","db":"ok"}` ; 503 si la base ne répond pas |
| GET | `/api/cv` | Tout le CV (profil, expériences, formation, projets, compétences, certifs) |
| GET | `/api/projects/{slug}` | Détail d'un projet ; 404 sinon |
| POST | `/api/contact` | Enregistre un message (validation, honeypot, limite de débit) ; 201 |

## 6. Environnements

| | Local | Recette | Préprod | Production |
|---|---|---|---|---|
| Front | Vite dev server (:5173) | Nginx sur EC2 | Render Static Site | Render Static Site |
| API | Conteneur (:8000) | Conteneur, image GHCR | Render Web Service, image GHCR | Render Web Service, même image |
| Base | Conteneur Postgres 18 + volume | Conteneur Postgres 18 | Neon, projet séparé | Neon (`?sslmode=require`) |
| Secrets | `.env` (non versionné) | Créés sur le serveur | Render + environnement GitHub `preprod` | Render + environnement GitHub `production` |

## 7. Pipeline CI/CD

```mermaid
flowchart LR
  PR[Pull request] --> B[backend: ruff + pytest\nservice Postgres]
  PR --> FR[frontend: eslint + vitest + build]
  B --> IMG[build images + Trivy]
  FR --> LH[Lighthouse CI ≥ 0,9]
  IMG --> OK{Tous verts ?}
  LH --> OK
  OK -- merge main --> PUSH[push image GHCR\ntags sha + latest]
  PUSH --> PRE[préprod Render\ndéploiement + vérifications]
  PRE --> VAL{validation manuelle}
  VAL --> PROD[production Render\nmême image + vérifications]
  TAG[tag vX.Y.Z] --> PDF[génération cv.pdf]
  PDF --> REL[GitHub Release\n+ cv.pdf]
```

- `main` est protégée : merge impossible si un check est rouge.
- Chaque environnement GitHub (`preprod`, `production`) a ses propres secrets `RENDER_DEPLOY_HOOK_URL` et `RENDER_SITE_HOOK_URL`, et ses variables `API_URL` et `SITE_URL`.
- Le front est reconstruit par Render quand le workflow l'appelle, au même commit que l'API (build : `npm ci && npm run build`, dossier publié : `frontend/dist`, variable `VITE_API_URL` définie dans Render).

## 8. Sécurité

- Images Docker non-root, multi-stage, scannées par Trivy.
- Aucun secret dans git ; `.env.example` documente les variables.
- CORS restreint aux origines du front.
- Formulaire : validation stricte, honeypot, limitation de débit.
- Connexion à Neon chiffrée (TLS).

## 9. Limites connues et évolutions

- Cold start de l'API gratuite (masqué par le snapshot et le ping anticipé).
- V2 possibles : interface d'admin authentifiée, notification email des messages, compteur de visites, environnement de preview par PR, déploiement Kubernetes.
