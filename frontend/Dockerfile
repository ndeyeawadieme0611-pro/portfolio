# Contexte de build : racine du repo (docker build -f frontend/Dockerfile .)
# Étape « dev » : serveur Vite pour le local. Étape « prod » : fichiers statiques servis par Nginx.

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

# ---------- Build : fichiers statiques ----------
FROM dev AS build
ARG VITE_API_URL
RUN VITE_API_URL="$VITE_API_URL" npm run build

# ---------- Production : Nginx, utilisateur non-root ----------
FROM nginxinc/nginx-unprivileged:stable-alpine AS prod
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/frontend/dist /usr/share/nginx/html
EXPOSE 8080
