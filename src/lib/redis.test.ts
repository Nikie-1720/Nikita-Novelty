import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getRedisClient, isRedisConfigured } from "./redis";

describe("Upstash Redis helper", () => {
  const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
  const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  afterEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = originalUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
  });

  it("reports unconfigured cleanly when credentials are missing", () => {
    process.env.UPSTASH_REDIS_REST_URL = "";
    process.env.UPSTASH_REDIS_REST_TOKEN = "";

    expect(isRedisConfigured()).toBe(false);
    expect(getRedisClient()).toBeNull();
  });

  it("reports configured when REST URL and token are provided", () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example-test.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token-123";

    expect(isRedisConfigured()).toBe(true);
    expect(getRedisClient()).not.toBeNull();
  });
});
