import { describe, expect, it } from "vitest";
import { verifyShiprocketWebhookToken } from "./shipping.service";

describe("shipping webhook token verification", () => {
  it("accepts matching token and rejects mismatched or missing tokens", () => {
    expect(verifyShiprocketWebhookToken("sr_secret_123", "sr_secret_123")).toBe(
      true
    );
    expect(verifyShiprocketWebhookToken("wrong_token", "sr_secret_123")).toBe(
      false
    );
    expect(verifyShiprocketWebhookToken(null, "sr_secret_123")).toBe(false);
  });
});
