import { afterEach, describe, expect, it } from "vitest";
import { getPublicShareBaseUrl, getSiteMetadataBaseUrl } from "./site-url";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe("site-url helpers", () => {
  it("uses canonical public production URL instead of localhost for shared WhatsApp links", () => {
    process.env.APP_URL = "http://localhost:3000";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;

    expect(getPublicShareBaseUrl("localhost:3000")).toBe(
      "https://www.nikitanovelty.shop"
    );
  });

  it("prefers non-localhost APP_URL or live request host when present", () => {
    process.env.APP_URL = "https://www.nikitanovelty.shop/";
    expect(getPublicShareBaseUrl()).toBe("https://www.nikitanovelty.shop");

    process.env.APP_URL = "http://localhost:3000";
    delete process.env.BETTER_AUTH_URL;
    expect(getPublicShareBaseUrl("nikitanovelty.shop")).toBe(
      "https://nikitanovelty.shop"
    );
  });

  it("prevents localhost metadata URLs when deployed on Vercel", () => {
    process.env.VERCEL = "1";
    process.env.APP_URL = "http://localhost:3000";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "www.nikitanovelty.shop";

    expect(getSiteMetadataBaseUrl()).toBe("https://www.nikitanovelty.shop");
  });
});
