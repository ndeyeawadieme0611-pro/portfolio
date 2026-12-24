# Design du portfolio

Référence visuelle pour le frontend (React + Tailwind). Claude Code suit ce document : ne rien inventer qui le contredise.

## 1. Intention

Un mélange **professionnel, tech et moderne**, sans excès :
- **Professionnel** : beaucoup d'espace, typographie soignée, lecture facile pour un recruteur pressé.
- **Tech** : quelques touches discrètes de terminal (petits libellés en police monospace, badges de déploiement), jamais un site « hacker » sombre.
- **Moderne** : cartes arrondies, ombres légères, un seul dégradé très doux dans l'en-tête.

**À éviter :** fond trop sombre, couleurs vives ou nombreuses, animations envahissantes, effets décoratifs sans rôle.

## 2. Couleurs

Base **beige / crème chaleureuse**, accent **violet doux**. Deux couleurs, pas plus.

| Rôle | Clair | Sombre (doux, jamais noir pur) |
|---|---|---|
| Fond de page | `#FAF7F2` (crème) | `#1E1C24` (anthracite légèrement violet) |
| Surface (cartes) | `#FFFFFF` | `#28252F` |
| Surface secondaire | `#F1EBE1` (beige) | `#312D39` |
| Bordure | `#E6DDD0` | `#3B3644` |
| Texte principal | `#2A2730` | `#EDEAF2` |
| Texte secondaire | `#6B6574` | `#A8A2B3` |
| Accent (violet) | `#6E56CF` | `#A694F0` |
| Accent doux (fond de pastilles) | `#EEE9FB` | `#3A3354` |
| Succès (badges) | `#2F8F5B` | `#5CC08A` |

- Contraste minimum **WCAG AA** (4,5:1 pour le texte).
- Les couleurs sont définies une seule fois comme **variables CSS / thème Tailwind** (`--color-bg`, `--color-accent`…), jamais en dur dans les composants.
- Dégradé autorisé uniquement en fond de l'en-tête : crème → violet très pâle (`#FAF7F2` → `#EEE9FB`).

## 3. Thème clair / sombre

- Par défaut : suit le réglage de l'appareil (`prefers-color-scheme`).
- Un **bouton** dans l'en-tête permet de basculer ; le choix est mémorisé (`localStorage`, avec repli silencieux si indisponible).
- Pas de flash au chargement : le thème est appliqué avant le premier rendu (petit script dans `index.html`).

## 4. Typographie

- Une seule police auto-hébergée : **Inter** (variable), via `@fontsource-variable/inter`, `font-display: swap`.
- Monospace : pile système (`ui-monospace, SFMono-Regular, Menlo, monospace`), sans téléchargement, réservée aux petits libellés tech (ex. `~/projets`, version déployée).
- Échelle : titres 2,25 / 1,5 / 1,125 rem ; texte 1 rem ; interlignage 1,6.

## 5. Formes et espacements

- Cartes : coins arrondis 16 px, bordure fine, ombre très légère au survol.
- Pastilles (technos, compétences) : arrondi complet, fond accent doux.
- Largeur de contenu maximale : 1100 px ; espacement généreux entre sections.
- Responsive mobile d'abord : une colonne sur téléphone, grilles de 2 à 3 colonnes au-delà.

## 6. Icônes

- Icônes d'interface : **lucide-react** (traits fins, cohérents).
- Logos de technologies (Kubernetes, Docker, Python, React, AWS, PostgreSQL, Terraform, Ansible, Prometheus, GitHub Actions…) : **react-icons** (jeu Simple Icons), affichés en monochrome (couleur du texte secondaire), en couleur d'origine au survol.
- Chaque icône seule a un `aria-label` ; les icônes décoratives ont `aria-hidden`.

## 7. Animations

- **Légères et utiles** : apparition douce des sections au défilement (opacité + translation de 12 px, 400 ms), survol des cartes.
- Implémentation **CSS + IntersectionObserver** (pas de bibliothèque d'animation lourde, pour préserver le score Lighthouse).
- **Schémas d'architecture animés** : composants SVG React, avec des flux de données matérialisés par des traits pointillés qui défilent et de petits points qui circulent le long des flèches. Boucles de 2 à 4 s, couleurs du thème.
- Tout est désactivé si `prefers-reduced-motion: reduce`.

## 8. Contenu de la page d'accueil (dans l'ordre)

1. **En-tête fixe** : nom, liens d'ancre (Projets, Parcours, Compétences, Contact), bouton de thème.
2. **Présentation** : photo ronde (`public/photo.webp`, 400 px, moins de 100 Ko, `alt` explicite), nom, accroche (`headline`), bio, boutons LinkedIn, GitHub et « Télécharger mon CV » (désactivé tant que la phase 5b n'est pas faite).
3. **Badges DevOps en direct** : badge du workflow CI GitHub Actions, et pastille « Déployé : `<version>` » lue sur `/health` de l'API (masquée si l'API ne répond pas encore).
4. **Projets phares** (`featured: true`) en grille de cartes : titre, résumé, logos de la stack, lien « Voir le projet ». Les autres projets en liste compacte en dessous.
5. **Parcours** : frise verticale des expériences puis des formations.
6. **Compétences** : une carte par catégorie, avec pastilles et logos.
7. **Certifications**.
8. **Contact** : formulaire (nom, email, message, champ honeypot caché), avec les états envoi / succès / erreur / « l'API se réveille, cela peut prendre une minute ».
9. **Pied de page** : « Ce site est déployé automatiquement », version, lien vers le code source.

## 9. Page d'un projet (`/projects/:slug`)

Titre, contexte, rôle, puis **schéma d'architecture animé** (si `diagram` est renseigné : nom du composant schéma), détails en liste, **résultat mis en avant** dans un encadré accent doux, apprentissages, stack avec logos, liens dépôt et démo.

Schémas à réaliser en priorité : `portfolio` (Git → CI → GHCR → Render → Neon), `kubeedge` (capteurs Cooja → mappers MQTT/CoAP → EdgeCore → CloudCore → Prometheus → HPA), `cloud-hybride` (portail → GitLab CI → OpenTofu/Ansible → Proxmox → VM et K3s).

## 10. Accessibilité et performance

- Navigation clavier complète, focus visible (anneau violet).
- Images en WebP avec `loading="lazy"` sous la ligne de flottaison ; page projet chargée avec `React.lazy()`.
- Objectif Lighthouse : performance, accessibilité et bonnes pratiques ≥ 0,9.
