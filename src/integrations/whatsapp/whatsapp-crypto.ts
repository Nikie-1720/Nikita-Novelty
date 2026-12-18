import { createHmac, timingSafeEqual } from "crypto";
export {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
  normalizeWhatsAppPhone,
} from "@/lib/whatsapp-links";

/**
 * Verifies Meta WhatsApp Cloud API X-Hub-Signature-256 header (`sha256=<hex>`).
 */
export function verifyWhatsAppWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string;
  appSecret: string;
}): boolean {
  const trimmed = params.signatureHeader.trim();
  if (!trimmed.startsWith("sha256=")) {
    return false;
  }

  const receivedHex = trimmed.slice("sha256=".length).toLowerCase();
  const expectedHex = createHmac("sha256", params.appSecret)
    .update(params.rawBody)
    .digest("hex")
    .toLowerCase();

  if (receivedHex.length === 0 || receivedHex.length !== expectedHex.length) {
    return false;
  }

  const a = Buffer.from(expectedHex, "hex");
  const b = Buffer.from(receivedHex, "hex");
  if (a.length === 0 || a.length !== b.length) {
    return false;
  }

  return timingSafeEqual(a, b);
}
