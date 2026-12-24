# Post-mortem : migration appliquée sur la mauvaise base (23/12/2026)

## Résumé
Lors de la première migration Alembic du portfolio, les tables ont été créées dans la base
locale d'un autre projet (`library`, projet DAAR) au lieu de la base Docker du portfolio.
Quatre tables de ce projet ont été supprimées.

## Impact
- Environnement : poste de développement uniquement (aucun impact en production).
- 4 tables supprimées dans une base locale qui n'était plus utilisée : données non restaurées.

## Cause racine
Une variable `DATABASE_URL` exportée globalement dans `~/.bashrc` pour un ancien projet.
Pydantic Settings donne la priorité aux variables d'environnement sur les valeurs par défaut :
Alembic s'est donc connecté à l'autre base. `alembic revision --autogenerate` a comparé les
modèles à cette base et généré des `drop_table` pour les tables inconnues, appliqués par
`alembic upgrade head`.

## Détection
Vérification manuelle après la migration : `\dt` vide dans la base Docker alors qu'Alembic
indiquait un succès. Indices dans les logs : séquences déjà existantes et migration précédente.

## Correction
- Suppression de la variable globale dans `~/.bashrc` (le 24/12, après une seconde occurrence :
  le seed a tenté de se connecter à l'ancienne base, connexion refusée, sans impact).
- Suppression des migrations erronées et régénération contre la base Docker.

## Prévention
- Aucune variable de connexion globale : la configuration reste propre à chaque projet.
- Les commandes `make migrate` et `make seed` fixent explicitement la base cible.
- Avant chaque `alembic upgrade` : vérifier l'URL de la base cible et relire la migration
  (aucun `drop_table` inattendu dans `upgrade()`).
- Un utilisateur PostgreSQL distinct par projet (moindre privilège).
- Les migrations passent en PR et sont relues comme du code.
