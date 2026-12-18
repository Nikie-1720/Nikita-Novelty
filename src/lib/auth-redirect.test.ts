import { describe, expect, it } from "vitest";
import { sanitizeAuthRedirectPath } from "./auth-redirect";

describe("sanitizeAuthRedirectPath", () => {
  it("accepts internal relative paths", () => {
    expect(sanitizeAuthRedirectPath("/admin")).toBe("/admin");
    expect(sanitizeAuthRedirectPath("/account/orders?page=2")).toBe(
      "/account/orders?page=2"
    );
  });

  it("rejects external or protocol-relative open redirects", () => {
    expect(sanitizeAuthRedirectPath("https://evil.example/phish")).toBe(
      "/account"
    );
    expect(sanitizeAuthRedirectPath("//evil.example")).toBe("/account");
    expect(sanitizeAuthRedirectPath("/\\evil.example")).toBe("/account");
    expect(sanitizeAuthRedirectPath(null)).toBe("/account");
  });
});
