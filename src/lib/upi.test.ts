import { describe, expect, it } from "vitest";
import { buildUpiPaymentUri, resolveMerchantUpiConfig } from "./upi";

describe("UPI QR helper", () => {
  it("resolves fallback merchant UPI ID from WhatsApp number when unconfigured", () => {
    const cfg = resolveMerchantUpiConfig({
      brandName: "Nikita Novelty",
      whatsappNumber: "918452831800",
      upiId: null,
      upiPayeeName: null,
    });
    expect(cfg.upiId).toBe("8452831800@upi");
    expect(cfg.payeeName).toBe("Nikita Novelty");
    expect(cfg.isConfiguredVpa).toBe(false);
  });

  it("builds valid upi://pay deep link for QR rendering", () => {
    const uri = buildUpiPaymentUri({
      upiId: "nikitanovelty@okaxis",
      payeeName: "Nikita Novelty",
      amountPaise: 89900,
      orderNumber: "ORD-20261201-E8B728",
    });
    expect(uri.startsWith("upi://pay?")).toBe(true);
    expect(uri).toContain("pa=nikitanovelty%40okaxis");
    expect(uri).toContain("am=899.00");
    expect(uri).toContain("cu=INR");
    expect(uri).toContain("tr=ORD-20261201-E8B728");
  });
});
