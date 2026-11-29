# Developer Guide

## Requirements

- Node.js and npm
- PocketBase (a local binary is included in this repository)
- Clerk credentials for authentication
- Redis credentials for the hosted home page cache, or Docker for local Redis

This project uses Next.js 16. Before changing Next.js APIs or conventions, read the relevant guide under `node_modules/next/dist/docs/` and follow the repository instructions in `AGENTS.md`.

## Install and configure

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example` if it does not already exist:

```bash
cp .env.example .env.local
```

Set the values required for the services you use:

| Variables | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk authentication |
| `POCKETBASE_URL`, `POCKETBASE_SUPERUSER_EMAIL`, `POCKETBASE_SUPERUSER_PASSWORD` | Server-side PocketBase access |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`, `REDIS_TLS` | Hosted Redis connection |
| `REDIS_URL` | Optional local Redis connection string |
| `BUNNY_STORAGE_REGION`, `BUNNY_STORAGE_ZONE`, `BUNNY_STORAGE_PASSWORD`, `BUNNY_PULL_ZONE_HOST` | Product image storage |

Keep `.env.local` private. Do not expose server-side credentials with a `NEXT_PUBLIC_` prefix or commit them. Hosted Redis connection settings take precedence when host, port, and password are set. Set `REDIS_TLS=true` if the provider requires TLS. Restart Next.js after changing environment variables.

## Start the services

Start PocketBase from the project root in one terminal:

```bash
./pocketbase serve
```

The local server listens on port 8090 and applies pending migrations when it starts. The `HomeContent` migration creates a seeded `home` record for the laptop inventory landing page.

For hosted Redis, no Docker service is needed. For local Redis, set `REDIS_URL=redis://localhost:6379` and run:

```bash
docker compose up -d redis
```

Start Next.js in another terminal:

```bash
npm run dev
```

The development server uses port 3001. Stop it with `Ctrl+C`. Stop local Redis with `docker compose down`.

## Home page content and Redis cache

The `HomeContent` PocketBase collection is the durable source for the home page. `lib/home-content.ts` reads the record where `slug` is `home`, then stores a JSON copy in Redis using the key `homepage:content:v1` and a 300-second TTL. The Redis connection is server-only in `lib/redis.ts`; browser code must never receive Redis credentials.

The home page renders the cache result for demonstration:

- `MISS` means Redis had no cached value; the server loaded the record from PocketBase and cached it.
- `HIT` means Redis returned the cached value.
- `BYPASS` means Redis was unavailable or not configured, so the page loaded directly from PocketBase.

After editing the PocketBase record, the old copy may remain visible until the key expires. To refresh it immediately, delete `homepage:content:v1` using the Redis provider’s console or Redis CLI. For local Docker Redis:

```bash
docker compose exec redis redis-cli DEL homepage:content:v1
```

The initial schema and seed content are defined under `pb_migrations/`. Do not edit an already-applied migration to change existing data: add a new migration or update the record in PocketBase, then clear the Redis key.

## Data and authentication

Clerk provides user authentication and PocketBase stores application records. The PocketBase helper authenticates as the configured superuser on the server. Server actions that read or change user-owned data must verify the Clerk user and ownership before accessing records.

Keep PocketBase collection and field names aligned with application code and migrations. `Products` records are managed through server actions in `lib/actions.ts`; uploaded product images use Bunny Storage.

## Tests and checks

The Jest tests under `tests/` are HTTP smoke checks and do not start Next.js themselves. Start PocketBase, configure the environment, and start Next.js on port 3001 before running:

```bash
npm test
```

Some routes, including product management, require a signed-in Clerk user and may redirect unauthenticated requests.

Other checks:

```bash
npm run lint
npm run build
```

## Main pages

- `/` — Laptop inventory landing page
- `/products-test` — Product listing and management
- `/products-test/[id]` — Product details and editing
- `/dashboard` — Account dashboard
- `/search` — Search page
- `/profile` — Profile page
- `/about` — Project information
- `/recipe` — Recipe form
- `/sign-in` and `/sign-up` — Clerk authentication
- `/linus` — About Linus Torvalds

## TODO

- Add tests for the product image dropzone: choosing or dropping an image, rejecting non-image files, showing the preview, and clearing the selection after reset or successful submission.

## Project documents

- [Home page cache setup](./docs/home-content-cache.md)
- [Product server action notes](./docs/create-product-with-server-action.md)
- Lab reports and PDFs are in [`docs/`](./docs).
