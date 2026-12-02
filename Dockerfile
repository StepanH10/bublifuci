# syntax=docker/dockerfile:1

# ---- 1. Build klienta (Vite + SCSS) ----
FROM node:22-slim AS client-build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci --workspace client --include-workspace-root=false
COPY client client
RUN npm run build --workspace client

# ---- 2. Produkční závislosti serveru (better-sqlite3 je nativní modul) ----
FROM node:22-slim AS server-deps
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci --workspace server --include-workspace-root=false --omit=dev

# ---- 3. Výsledný image: server + sestavený frontend ----
FROM node:22-slim
ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=./data/app.db
WORKDIR /app
COPY --from=server-deps /app/node_modules node_modules
COPY server/package.json server/
COPY server/src server/src
COPY --from=client-build /app/client/dist client/dist
RUN mkdir -p server/data && chown -R node:node server/data
USER node
WORKDIR /app/server
EXPOSE 3000
CMD ["node", "src/index.js"]
