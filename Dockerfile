FROM oven/bun:1.4.4 AS base
WORKDIR /app

# Install deps. bun.lock pins every package by hash, @nubisco/accord-client (public on npm)
# included, so a different file fails here.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Build frontend (VITE_ANALYTICS_URL is baked in at build time)
ARG VITE_ANALYTICS_URL=https://analytics.nubisco.io
ENV VITE_ANALYTICS_URL=$VITE_ANALYTICS_URL
COPY . .
RUN bun run build

# Prune to production deps
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4.4-slim AS runner
WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
COPY --from=base /app/server ./server
COPY --from=base /app/shared ./shared
COPY --from=base /app/package.json ./package.json

ENV NODE_ENV=production

EXPOSE 3000

CMD ["bun", "run", "server/index.ts"]
