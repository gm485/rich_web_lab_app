# LapTrack

LapTrack is a laptop product management app built with Next.js. It includes a laptop inventory home page, product management pages, Clerk authentication, PocketBase persistence, and a Redis cache for the home page content.

## Requirements

- Node.js and npm
- A PocketBase instance
- Clerk credentials
- A Redis database for the home page cache (hosted Redis is supported; Docker can run Redis locally)

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example` if you do not already have one, then add the credentials for Clerk, PocketBase, Redis, and Bunny Storage as needed. Keep `.env.local` private and do not commit it.

Start PocketBase from the project root in one terminal:

```bash
./pocketbase serve
```

PocketBase serves locally on port 8090 and applies pending migrations when it starts. The home page migration creates and seeds the `HomeContent` collection.

Start Next.js in another terminal:

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Redis home page cache

The home page content is stored in PocketBase as the durable source. The server caches a JSON copy in Redis under `homepage:content:v1` for five minutes.

For hosted Redis, set `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`, and `REDIS_TLS` in `.env.local` using the connection details from your provider. The password must stay server-side. Set `REDIS_TLS=true` if your provider requires TLS. Restart Next.js after changing environment variables.

The page displays its cache status:

- `MISS`: content was loaded from PocketBase and cached in Redis.
- `HIT`: content was read from Redis.
- `BYPASS`: Redis is not configured or is unavailable; the page loaded from PocketBase.

For a local Redis fallback, set `REDIS_URL=redis://localhost:6379` and run:

```bash
docker compose up -d redis
```

Stop the local Redis service with `docker compose down`. More cache details and commands are in [docs/home-content-cache.md](./docs/home-content-cache.md).

## Main pages

- `/` — Laptop inventory overview and Redis cache status
- `/products-test` — Product listing and management
- `/products-test/[id]` — Product details and editing
- `/dashboard` — Account dashboard
- `/search` — Search page
- `/profile` — Profile page
- `/about` — Project information
- `/recipe` — Recipe form
- `/sign-in` and `/sign-up` — Clerk authentication
- `/linus` — About Linus Torvalds

## Commands

```bash
npm run lint   # Check the code with ESLint
npm test       # Run Jest tests (the app must already be running on port 3001)
npm run build  # Build the app for production
npm start      # Start the production build
```

## Project documents

- [Developer guide](./developer.md)
- [Home page cache setup](./docs/home-content-cache.md)
- [Product server action notes](./docs/create-product-with-server-action.md)
- Lab reports and PDFs are in [`docs/`](./docs).

| Lab report | File | Topic |
| --- | --- | --- |
| Task 1 | [task1.pdf](./docs/task1.pdf) | Initial setup and Codespace development |
| Task 2 | [task2.pdf](./docs/task2.pdf) | CDN setup and local public file management |
