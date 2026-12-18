import { describe, expect, it } from "vitest";
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
  normalizeWhatsAppPhone,
} from "./whatsapp-links";

describe("Zero-API WhatsApp deep-link utilities", () => {
  it("normalizes 10-digit Indian mobile numbers with country code 91", () => {
    expect(normalizeWhatsAppPhone("8452831800")).toBe("918452831800");
    expect(normalizeWhatsAppPhone("+91 84528 31800")).toBe("918452831800");
    expect(normalizeWhatsAppPhone("12345")).toBeNull();
  });

  it("builds prefilled wa.me deep links without Cloud API credentials", () => {
    expect(
      buildWhatsAppClickToChatUrl({
        businessPhone: "8452831800",
        message: "Hello Nikita Novelty, Order ORD-101",
      })
    ).toBe(
      "https://wa.me/918452831800?text=Hello%20Nikita%20Novelty%2C%20Order%20ORD-101"
    );
  });

  it("formats Indian WhatsApp display numbers cleanly", () => {
    expect(formatWhatsAppDisplay("918452831800")).toBe("+91 84528 31800");
  });
});
