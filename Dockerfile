FROM node:20-bookworm-slim AS base

ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    CI=true

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/* \
    && corepack enable \
    && corepack prepare pnpm@10.33.0 --activate

WORKDIR /app


FROM base AS dependencies

COPY package.json pnpm-lock.yaml prisma.config.ts ./
COPY prisma ./prisma

RUN pnpm install --frozen-lockfile


FROM dependencies AS build

COPY . .

RUN pnpm db:generate \
    && pnpm build


# Northflank can build this target for a migration job independently of the API.
FROM build AS migration

ENV NODE_ENV=production \
    BUILD_MODE=production

USER node

CMD ["pnpm", "db:migrate:deploy"]


FROM build AS production-dependencies

RUN pnpm prune --prod --ignore-scripts


FROM node:20-bookworm-slim AS runtime

ENV NODE_ENV=production \
    BUILD_MODE=production \
    PORT=3000

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json

USER node

EXPOSE 3000
STOPSIGNAL SIGTERM

CMD ["node", "dist/server.js"]
