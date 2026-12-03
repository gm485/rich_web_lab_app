import "server-only";

import { createClient } from "redis";

const redisHost = process.env.REDIS_HOST;
const redisPort = Number(process.env.REDIS_PORT);
const redisUsername = process.env.REDIS_USERNAME || "default";
const redisPassword = process.env.REDIS_PASSWORD;
const redisUrl = process.env.REDIS_URL;

const redisClient = redisHost && redisPassword && Number.isInteger(redisPort)
  ? createClient({
      username: redisUsername,
      password: redisPassword,
      socket: {
        host: redisHost,
        port: redisPort,
        ...(process.env.REDIS_TLS === "true" ? { tls: true as const } : {}),
      },
    })
  : redisUrl
    ? createClient({ url: redisUrl })
    : null;

let redisConnection: Promise<void> | undefined;

redisClient?.on("error", (error) => {
  console.error("Redis client error:", error.message);
});

export async function getRedisClient() {
  if (!redisClient) return null;

  if (!redisClient.isOpen) {
    redisConnection ??= redisClient.connect().then(() => undefined).finally(() => {
      redisConnection = undefined;
    });
    await redisConnection;
  }

  return redisClient;
}
