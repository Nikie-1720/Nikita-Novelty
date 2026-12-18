import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
  normalizeWhatsAppPhone,
  verifyWhatsAppWebhookSignature,
} from "./whatsapp-crypto";

describe("WhatsApp normalization & signature verification", () => {
  it("normalizes 10-digit Indian numbers with 91 prefix", () => {
    expect(normalizeWhatsAppPhone("9876543210")).toBe("919876543210");
    expect(normalizeWhatsAppPhone("8452831800")).toBe("918452831800");
    expect(normalizeWhatsAppPhone("+91 98765-43210")).toBe("919876543210");
    expect(normalizeWhatsAppPhone("12345")).toBeNull();
    expect(formatWhatsAppDisplay("8452831800")).toBe("+91 84528 31800");
  });

  it("builds click-to-chat URLs with encoded product enquiry", () => {
    const url = buildWhatsAppClickToChatUrl({
      businessPhone: "+91 9876543210",
      message: "Enquiry for Saree Cover",
    });
    expect(url).toBe(
      "https://wa.me/919876543210?text=Enquiry%20for%20Saree%20Cover"
    );
  });

  it("verifies valid X-Hub-Signature-256 header and rejects tampering", () => {
    const appSecret = "meta_app_secret_xyz";
    const rawBody = JSON.stringify({ object: "whatsapp_business_account" });
    const sig =
      "sha256=" +
      createHmac("sha256", appSecret).update(rawBody).digest("hex");

    expect(
      verifyWhatsAppWebhookSignature({
        rawBody,
        signatureHeader: sig,
        appSecret,
      })
    ).toBe(true);

    expect(
      verifyWhatsAppWebhookSignature({
        rawBody: rawBody + "!",
        signatureHeader: sig,
        appSecret,
      })
    ).toBe(false);
  });
});
