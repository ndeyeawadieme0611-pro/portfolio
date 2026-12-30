# Design du portfolio

Référence visuelle pour le frontend (React + Tailwind). Claude Code suit ce document : ne rien inventer qui le contredise.

## 1. Intention

Direction **« terminal doux »** : le site doit montrer au premier coup d'œil qu'il est fait par une ingénieure Cloud / DevOps, tout en restant lisible pour un recruteur.
- **Tech assumé** : vocabulaire et objets du métier (commande `$ whoami`, console, statuts `Running`, version déployée en direct), police monospace visible.
- **Vivant** : animations visibles dès l'arrivée (texte qui s'écrit, curseur, pastille qui pulse, console qui se remplit), sans gêner la lecture.
- **Moderne et soigné** : logos de technologies flottants en fond, cartes arrondies, beaucoup d'espace.

**À éviter :** fond beige ou crème, page vide, noir pur, néon / effets « hacker », plus de deux couleurs d'accent.

## 2. Couleurs

Accent **violet** sur une base **claire légèrement lavande** (thème clair) ou **sombre violet** (thème sombre). Le vert sert uniquement aux statuts (en ligne, `Running`).

| Rôle | Clair | Sombre (doux, jamais noir pur) |
|---|---|---|
| Fond de page | `#F7F6FB` (blanc lavande) | `#1E1C24` (anthracite violet) |
| Surface (cartes) | `#FFFFFF` | `#28252F` |
| Surface secondaire | `#EFECF7` | `#312D39` |
| Bordure | `#E2DDF0` | `#3B3644` |
| Console (toujours sombre) | `#1E1C24` | `#16141B` |
| Texte principal | `#2A2730` | `#EDEAF2` |
| Texte secondaire | `#6B6574` | `#A8A2B3` |
| Accent (violet) | `#6E56CF` | `#A694F0` |
| Accent doux (fond de pastilles) | `#EEE9FB` | `#3A3354` |
| Succès (badges) | `#23744A` | `#5CC08A` |

- Contraste minimum **WCAG AA** (4,5:1 pour le texte).
- Les couleurs sont définies une seule fois comme **variables CSS / thème Tailwind** (`--color-bg`, `--color-accent`…), jamais en dur dans les composants.
- Pas de dégradé : le relief vient des **logos de technologies** (`TechBackground`, couleurs de marque, opacité 20 %) qui flottent lentement en fond de la section Présentation : 10 sur ordinateur, 5 sur mobile.
- La **console** garde un fond sombre dans les deux thèmes (comme un vrai terminal).

## 3. Thème clair / sombre

- Par défaut : suit le réglage de l'appareil (`prefers-color-scheme`).
- Un **bouton** dans l'en-tête permet de basculer ; le choix est mémorisé (`localStorage`, avec repli silencieux si indisponible).
- Pas de flash au chargement : le thème est appliqué avant le premier rendu (petit script dans `index.html`).

## 4. Typographie

- Titres : **Space Grotesk** (`@fontsource-variable/space-grotesk`), moderne et « tech ».
- Texte courant : **Inter** (`@fontsource-variable/inter`).
- Monospace : **JetBrains Mono** (`@fontsource/jetbrains-mono`, graisse 400 seulement) pour la console, les commandes (`$ whoami`, `~/projets`), les titres de section préfixés (`## projets`) et la version déployée.
- Toutes auto-hébergées, `font-display: swap`.
- Échelle : nom 3 rem (2,25 sur mobile), titres 2 / 1,5 / 1,125 rem ; texte 1 rem ; interlignage 1,6.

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

- **Dans la Présentation (dès l'arrivée)** :
  - le titre (`headline`) **s'écrit lettre par lettre** après `$ whoami`, suivi d'un **curseur qui clignote** ;
  - la **console** affiche `$ kubectl get projets` puis les projets phares apparaissent **ligne par ligne** (sauf `portfolio-devops`, qui est le site lui-même) avec le statut `Running` en vert ;
  - les logos de technologies flottent en fond, chacun à son rythme (14 à 26 s).
- **Au défilement** : apparition des sections (opacité + translation de 16 px, 500 ms), apparition en cascade des cartes de projets et des pastilles de compétences.
- **Survol** : les cartes se soulèvent légèrement avec une bordure violette ; les logos de technos reprennent leur couleur.
- Implémentation **CSS + IntersectionObserver** (pas de bibliothèque d'animation lourde, pour préserver le score Lighthouse).
- **Schémas d'architecture animés** : composants SVG React, avec des flux de données matérialisés par des traits pointillés qui défilent et de petits points qui circulent le long des flèches. Boucles de 2 à 4 s, couleurs du thème.
- Tout est désactivé si `prefers-reduced-motion: reduce` (le texte s'affiche alors directement en entier).

## 8. Contenu de la page d'accueil (dans l'ordre)

Chaque titre de section est précédé d'un petit libellé monospace violet (ex. `## projets`, `## parcours`).

1. **En-tête fixe** : logo texte en monospace (`~/awa`), liens d'ancre (Projets, Parcours, Compétences, Contact), bouton de thème.
2. **Présentation** (plein écran sur ordinateur), en deux colonnes :
   - à gauche : `$ whoami`, nom en grand, titre qui s'écrit, courte bio, pastilles des technos principales (Kubernetes, Docker, AWS, Python, CI/CD), boutons « Voir mes projets » (plein violet), LinkedIn, GitHub, « Télécharger mon CV » (désactivé tant que la phase 5b n'est pas faite) ;
   - à droite : photo ronde avec anneau violet (`public/photo.webp`, 400 px, moins de 100 Ko, `alt` explicite) et la **console** `kubectl get projets`. Tant que `photo.webp` n'existe pas (issue #31), afficher à sa place un cercle avec les initiales « NAD ». Sur mobile, tout passe en une colonne (photo, texte, console).
3. **Badges DevOps en direct** : badge du workflow CI GitHub Actions et version déployée (masqués si l'API ne répond pas encore).
4. **Projets phares** (`featured: true`) en grille de cartes : titre, résumé, logos de la stack, lien « Voir le projet ». Les autres projets en liste compacte en dessous.
5. **Parcours** : frise verticale des expériences puis des formations.
   - **Logos des écoles** à côté de chaque formation (Sorbonne Université, ESP Dakar), fichiers dans `frontend/public/logos/` (SVG ou WebP, moins de 30 Ko), associés à chaque école par une petite table de correspondance dans le frontend (comme les logos de technologies) ; texte alternatif = nom de l'école.
   - **Petite fille qui marche** : un personnage original, simple et plat (illustration SVG maison, couleurs du thème, ordinateur portable sous le bras), avance le long de la frise **au rythme du défilement** et s'arrête à chaque étape, où l'étape s'illumine (point de la frise en violet). Animation des jambes en CSS pendant la marche, immobile à l'arrêt. Sur mobile, même principe en plus petit. Avec `prefers-reduced-motion`, le personnage reste immobile à la dernière étape.
6. **Compétences** : une carte par catégorie, avec pastilles et logos.
7. **Certifications**.
8. **Contact** : formulaire (nom, email, message, champ honeypot caché), avec les états envoi / succès / erreur / « l'API se réveille, cela peut prendre une minute ».
9. **Pied de page** : « Ce site est déployé automatiquement », badge du workflow CI GitHub Actions, point vert avec la version déployée (lue sur `/health`, masquée si l'API ne répond pas), lien vers le code source.

## 9. Page d'un projet (`/projects/:slug`)

Titre, contexte, rôle, puis **schéma d'architecture animé** (si `diagram` est renseigné : nom du composant schéma), détails en liste, **résultat mis en avant** dans un encadré accent doux, apprentissages, stack avec logos, liens dépôt et démo.

**Règles communes à tous les schémas**
- Chaque boîte a une icône : le logo `react-icons` quand il existe et est fiable, sinon une icône `lucide-react` (nuage, serveur, puce, capteur, antenne, base de données, utilisateur). Aucune icône approximative.
- Chaque zone (cadre) a une icône dans son titre. Un cadre gris en pointillés signale un encart secondaire.
- Une flèche à deux pointes, avec un point animé dans chaque sens, montre un échange bidirectionnel.
- Animations en CSS, désactivées avec `prefers-reduced-motion`.
- Lecture de gauche à droite sur ordinateur, de haut en bas sur petit écran.

**Schémas**
1. `portfolio` : Git (merge sur `main`) → GitHub Actions (CI : tests, build) → GHCR (image Docker) → Render (API FastAPI) → Neon (PostgreSQL).
2. `cloud-hybride` : une « usine logicielle » sur un tapis roulant, de gauche à droite.
   - **Entrée** : le client fait sa demande sur un portail web.
   - **La machine** (mise en avant : plus grande, bordure accent) : runner GitLab sur une VM Proxmox, avec 4 postes alignés sur le tapis, validate → plan → apply → configure (OpenTofu pour validate/plan/apply, Ansible pour configure). Un « colis » (la demande) avance de poste en poste, et chaque poste s'allume à son passage.
   - **L'atelier** : Proxmox VE, où apparaissent la VM du client et son espace sur le cluster K3s (namespace isolé, Traefik).
   - **Sortie** : livraison au client, badge « en 7 à 12 minutes au lieu de 2-3 semaines » (7 pour Linux, 12 pour Windows).
   - **Salle de contrôle** (au-dessus du tapis) : l'admin supervise avec Prometheus et Grafana, lignes en pointillés vers la VM et le cluster.
3. `kubeedge` : trois colonnes de gauche à droite, une VM par colonne (étiquette « VM »), empilées de haut en bas dans le même ordre sur petit écran :
   - **Objets IoT simulés** (Cooja / Contiki-NG) : capteurs MQTT en haut, capteurs CoAP en bas ;
   - **Edge** : Mosquitto → mapper MQTT, mapper CoAP, puis EdgeCore ; pods (1 à 3) en bas ;
   - **Cloud** : CloudCore (reçoit le WebSocket), K3s, Prometheus → HPA.
   - Le WebSocket EdgeCore ↔ CloudCore traverse la frontière Edge/Cloud (pulsation dans les deux sens). La boucle HPA → pods revient vers la gauche par le bas, en pointillés fins. Cycle de 8 s : la latence monte, des pods apparaissent en fondu sur l'edge, puis disparaissent quand elle redescend.
4. `tekkilink` : GitLab CI/CD (tests, build des images Docker) → hôte Docker Compose (logo Docker, étiquette « 3 conteneurs ») avec React ↔ Node.js / Express (JWT + OTP, WebSocket) ↔ MongoDB. L'utilisateur parle au front en HTTP et à l'API en WebSocket (flux bidirectionnel).
5. `cinedb` : GitHub Actions → Vercel (front React) et Railway (API FastAPI) ; le front appelle l'API, qui lit PostgreSQL et met en cache dans Redis. Encart « Kubernetes (Minikube) » : Ingress → front et API, HPA sur l'API.

## 10. Accessibilité et performance

- Navigation clavier complète, focus visible (anneau violet).
- Images en WebP avec `loading="lazy"` sous la ligne de flottaison ; page projet chargée avec `React.lazy()`.
- Objectif Lighthouse : performance, accessibilité et bonnes pratiques ≥ 0,9.
