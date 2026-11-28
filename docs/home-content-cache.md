# Home page content cache

The `HomeContent` PocketBase collection is the durable source for the LapTrack home page. It contains the laptop inventory copy, three feature cards, and the local hero illustration. The Next.js server reads that record and caches its JSON in Redis under `homepage:content:v1` for five minutes.

## Connect to Redis

For hosted Redis, add the endpoint details from its connection snippet to `.env.local`:

```dotenv
REDIS_HOST=your-endpoint-host
REDIS_PORT=your-endpoint-port
REDIS_USERNAME=default
REDIS_PASSWORD=your-password
REDIS_TLS=false
```

Set `REDIS_TLS=true` if your provider requires TLS. Keep these settings server-side and do not commit `.env.local`. Restart Next.js after changing them. The app uses these host settings when present; otherwise it can use the local `REDIS_URL` below. The node-redis client accepts host, port, credentials, and TLS as separate connection options. ([Redis connection guide](https://redis.io/docs/latest/develop/clients/nodejs/connect/))

## Run Redis locally instead

If you want a local Redis server instead of the hosted endpoint, start the Docker service:

```sh
docker compose up -d redis
```

Restart PocketBase so it applies the new migration in `pb_migrations/`. It will create the collection and seed the initial page content. Then start the Next.js app as usual:

```sh
npm run dev
```

`REDIS_URL=redis://localhost:6379` is in `.env.example`. Add that setting to `.env.local` if it is not already there, then restart Next.js.

## Show the cache working

Open `http://localhost:3001/` twice. The first request should show `Redis cache: MISS` because the server loads the record from PocketBase and writes it to Redis. The next request should show `Redis cache: HIT`.

To force another miss, delete the cache key:

```sh
docker compose exec redis redis-cli DEL homepage:content:v1
```

The key also expires automatically after 300 seconds. You can inspect the cached JSON and remaining TTL with:

```sh
docker compose exec redis redis-cli GET homepage:content:v1
docker compose exec redis redis-cli TTL homepage:content:v1
```

If Redis is not configured or is unavailable, the page still reads from PocketBase and shows `Redis cache: BYPASS`.
