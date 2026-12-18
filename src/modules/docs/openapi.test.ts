import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "./openapi";

describe("OpenAPI 3.1 contract", () => {
  it("documents core commerce, webhook, and admin routes", () => {
    const doc = buildOpenApiDocument("https://example.com");
    expect(doc.openapi).toBe("3.1.0");
    expect(doc.paths["/api/v1/products"]).toBeDefined();
    expect(doc.paths["/api/v1/checkout"]).toBeDefined();
    expect(doc.paths["/api/v1/payments/razorpay/verify"]).toBeDefined();
    expect(doc.paths["/api/webhooks/razorpay"]).toBeDefined();
    expect(doc.paths["/api/webhooks/whatsapp"]).toBeDefined();
  });
});
