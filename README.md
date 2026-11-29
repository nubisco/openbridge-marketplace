# Openbridge Marketplace

Public plugin directory for [homebridge-\*](https://www.npmjs.com/search?q=homebridge-) and [openbridge-\*](https://www.npmjs.com/search?q=openbridge-) npm packages. Similar in concept to the VS Code Marketplace — browse, search, and rate plugins. Deployed at **marketplace.openbridge.nubisco.io**.

This repository is intentionally public so the community can inspect the code, the ranking logic, and the marketplace mechanics. It is source-available, not OSI open source. See [LICENSE](LICENSE) and [TRADEMARKS.md](TRADEMARKS.md).

Running openbridge instances can also fetch the plugin list from the JSON API instead of querying npm directly, getting community ratings alongside install metadata.

## What it does

- **Plugin directory** — browse all homebridge-\* and openbridge-\* packages from npm, with download stats, version info, and descriptions
- **Search and sort** — full-text search, sort by most downloaded / top rated / recently updated
- **Transparent ranking** — default search ordering blends download adoption, review quality, and recency instead of relying on a binary trust badge
- **Ratings and reviews** — authenticated users can leave a rating, written review, questions, and answers; others can mark reviews as helpful
- **Nubisco account sign-in**: posting uses Accord sign-in and app membership rules, and browsing remains public
- **JSON API** — running openbridge instances can query `GET /api/plugins` to get the plugin catalogue with ratings baked in
- **Automated crawler** — scheduled job crawls the npm registry every 6 hours and upserts plugin data into the database

## Ranking philosophy

The marketplace is designed to help users feel quality quickly without falling back to a simple verified/unverified split.

Today the default ranking combines:

- **Adoption** — weekly download volume, log-scaled so the very largest packages do not dominate everything else
- **Review quality** — thumbs up/down are converted into a conservative Wilson lower-bound score, which avoids over-rewarding tiny sample sizes
- **Maintenance recency** — recently published packages receive a higher freshness score
- **Search intent** — when a user searches for a term like `tuya`, closer name matches are boosted before the weighted quality signals are applied

The API exposes this publicly:

- `GET /api/plugins?sort=best`
- `GET /api/meta/ranking`

The goal is straightforward: if a user searches for a plugin family, stronger maintained packages with better adoption and better review history should surface first.

## Architecture

```
openbridge-marketplace/
├── server/
│   ├── index.ts      — Hono HTTP server (API + SPA fallback)
│   ├── db.ts         — PostgreSQL connection + schema
│   └── crawler.ts    — npm registry crawler (homebridge-*, openbridge-*)
├── shared/
│   └── types.ts      — shared TypeScript types (Plugin, Review, npm API shapes)
└── src/              — Vue 3 frontend (served as SPA)
    ├── main.ts
    ├── router/
    ├── layouts/DefaultLayout.vue
    ├── views/
    │   ├── HomeView.vue    — plugin grid, search, sort, pagination
    │   └── PluginView.vue  — plugin detail, reviews, star rating form
    └── styles/
```

**Stack:**

- Runtime: [Bun](https://bun.sh)
- HTTP server: [Hono](https://hono.dev)
- Database: PostgreSQL (via `pg`)
- Frontend: Vue 3 + @nubisco/ui + Vite
- Deployment: Docker → NAS (arm64 + amd64)

## API

### Public endpoints (no auth required)

| Method | Path                 | Description                                                                                   |
| ------ | -------------------- | --------------------------------------------------------------------------------------------- |
| `GET`  | `/api/plugins`       | List plugins. Params: `q`, `sort` (`best`\|`downloads`\|`rating`\|`updated`), `page`, `limit` |
| `GET`  | `/api/plugins/:name` | Plugin detail + reviews                                                                       |
| `GET`  | `/api/stats`         | `{ plugin_count, review_count }`                                                              |
| `GET`  | `/api/meta/ranking`  | Ranking weights and signal explanations                                                       |

### Auth

| Method | Path                      | Description                                                                                                                 |
| ------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/auth/accord/config` | Returns runtime SSO config for the frontend (`/api/auth/platform/config` is a temporary alias)                              |
| `POST` | `/api/accord/webhook`     | Accord's signed webhook (`X-Nubisco-Signature`), with `ACCORD_WEBHOOK_SECRET`. `/api/platform/webhook` is a temporary alias |

### Reviews and Q&A (auth required unless noted)

| Method | Path                           | Description                                                      |
| ------ | ------------------------------ | ---------------------------------------------------------------- |
| `POST` | `/api/plugins/:name/reviews`   | Submit review. Body: `{ vote: 1 \| -1, body? }` (max 2000 chars) |
| `POST` | `/api/reviews/:id/replies`     | Reply to a review. Body: `{ body }` (max 1000 chars)             |
| `POST` | `/api/plugins/:name/questions` | Ask a question. Body: `{ body }` (max 1000 chars)                |
| `POST` | `/api/questions/:id/answers`   | Answer a question. Body: `{ body }` (max 2000 chars)             |
| `POST` | `/api/reviews/:id/helpful`     | Mark review as helpful (no body, no auth)                        |

### Admin (auth required, admin role)

| Method | Path              | Description                |
| ------ | ----------------- | -------------------------- |
| `POST` | `/api/admin/sync` | Trigger manual crawler run |

## Local development

```bash
# 1. Copy env file
cp .env.example .env
# Edit .env: set DATABASE_URL, ACCORD_ISSUER and ACCORD_APP

# 2. Start PostgreSQL (or use docker compose for just the DB)
docker compose up db -d

# 3. Install dependencies. Sign-in uses @nubisco/accord-client, which comes from a release
#    of the private nubisco/accord repository, so fetch it first (needs `gh auth login`
#    with read access to that repository)
bun run accord:fetch
bun install

# 4. Run the crawler to populate the database
bun run dev:crawler

# 5. Start Vite dev server (frontend)
bun run dev

# 6. In a separate terminal, start the API server
bun run dev:server
```

Vite proxies `/api/*` to the Hono server (configured in `vite.config.ts`).

## Deployment

The CI → Release → Deploy chain runs automatically on every merge to `master`:

1. **CI**: lint, format check, typecheck, build
2. **Release**: semantic-release bumps the `package.json` version, generates the CHANGELOG and creates the GitHub release
3. **Deploy**: builds the multi-arch Docker image (`linux/amd64`, `linux/arm64`) and pushes it to `ghcr.io/nubisco/openbridge-marketplace` as `{version}`, `latest` and `sha-<commit>`. A separate job then asks the host to run exactly that `sha-` build.

Only a merge to `master` deploys. There is no manual trigger, and the deploy job checks out no code from the repository. The credentials it uses live on the machine that runs it, not in this repository or in GitHub.

### Running it yourself

```bash
mkdir -p openbridge-marketplace && cd openbridge-marketplace
# copy docker-compose.yml and .env.example here
cp .env.example .env   # fill in DATABASE_URL, ACCORD_ISSUER, ACCORD_APP, POSTGRES_PASSWORD
docker compose up -d
```

The image tag follows `OPENBRIDGE_MARKETPLACE_VERSION` and defaults to `latest`.

## openbridge integration

Running openbridge instances can replace their npm registry calls with:

```
GET https://marketplace.openbridge.nubisco.io/api/plugins?sort=best&limit=250
```

The response includes download, review, and freshness signals, along with the aggregated thumb-up/thumb-down counts used by the marketplace ranking model.

OpenBridge may choose to support custom marketplace endpoints in the future, but the official default marketplace service is the Nubisco-operated deployment under the official marketplace domain.

## Quality gate

Before committing or pushing, run:

```sh
bun run quality:check
```

The local hooks enforce the same rule automatically. Tests, linting, formatting, and type checks must all pass before a commit is considered valid, and a push also runs `bun run build`.
