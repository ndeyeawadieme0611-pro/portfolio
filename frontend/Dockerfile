# Contexte de build : racine du repo (docker build -f frontend/Dockerfile .)
# Pour l'instant, seule l'étape de développement existe. Les étapes de build et Nginx
# (image de type production) viendront avec la conteneurisation du front.

FROM node:26-alpine AS dev
WORKDIR /repo/frontend
RUN chown -R node:node /repo
USER node

# Dépendances d'abord : cette couche reste en cache tant que package-lock.json ne change pas.
COPY --chown=node:node frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY --chown=node:node data/cv.yaml /repo/data/cv.yaml
COPY --chown=node:node frontend/ ./

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
