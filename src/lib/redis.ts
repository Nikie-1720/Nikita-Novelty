import "server-only";
import { Redis } from "@upstash/redis";

const globalForRedis = globalThis as unknown as {
  upstashRedis?: Redis | null;
};

/**
 * Checks whether Upstash Redis REST credentials (or Vercel KV aliases) are set.
 */
export function isRedisConfigured(): boolean {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim() ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim() ||
    "";
  return Boolean(url && token);
}

/**
 * Returns a shared `@upstash/redis` REST client initialized via `Redis.fromEnv()`,
 * or `null` when Upstash credentials have not been configured yet.
 */
export function getRedisClient(): Redis | null {
  if (!isRedisConfigured()) {
    return null;
  }

  if (!globalForRedis.upstashRedis) {
    globalForRedis.upstashRedis = Redis.fromEnv();
  }

  return globalForRedis.upstashRedis;
}

export const redis = getRedisClient();
