import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { AppError } from "@/lib/errors";
import { getRedisClient } from "@/lib/redis";

const memoryBuckets = new Map<string, { count: number; expiresAtMs: number }>();
const limiterCache = new Map<string, Ratelimit>();
const ephemeralBlockCache = new Map<string, number>();

function getRatelimiter(limit: number, windowSeconds: number): Ratelimit | null {
  const redis = getRedisClient();
  if (!redis) {
    return null;
  }

  const cacheKey = `${limit}:${windowSeconds}`;
  let instance = limiterCache.get(cacheKey);
  if (!instance) {
    instance = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: "nn:rl",
      ephemeralCache: ephemeralBlockCache,
      analytics: false,
      timeout: 3000,
    });
    limiterCache.set(cacheKey, instance);
  }
  return instance;
}

export interface RateLimitParams {
  key: string;
  limit: number;
  windowSeconds: number;
}

/**
 * Enforces sliding-window rate limiting using `@upstash/ratelimit` and `@upstash/redis`
 * when configured, falling back cleanly to an in-memory map for single-instance local use.
 */
export async function enforceRateLimit(params: RateLimitParams): Promise<void> {
  const ratelimit = getRatelimiter(params.limit, params.windowSeconds);

  if (ratelimit) {
    try {
      const { success } = await ratelimit.limit(params.key);
      if (!success) {
        throw new AppError(
          "Too many requests. Please wait a moment and try again.",
          429,
          "RATE_LIMITED"
        );
      }
      return;
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }
      // Fall through to in-memory limiter if Upstash encounters a transient network issue
    }
  }

  const now = Date.now();
  const existing = memoryBuckets.get(params.key);
  if (!existing || now > existing.expiresAtMs) {
    memoryBuckets.set(params.key, {
      count: 1,
      expiresAtMs: now + params.windowSeconds * 1000,
    });
    return;
  }

  existing.count += 1;
  if (existing.count > params.limit) {
    throw new AppError(
      "Too many requests. Please wait a moment and try again.",
      429,
      "RATE_LIMITED"
    );
  }
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip") ?? "unknown";
}
