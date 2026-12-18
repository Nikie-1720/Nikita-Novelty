import { createHmac, timingSafeEqual } from "crypto";

function safeCompareHex(expectedHex: string, actualHex: string): boolean {
  const normalizedExpected = expectedHex.trim().toLowerCase();
  const normalizedActual = actualHex.trim().toLowerCase();
  if (
    normalizedExpected.length === 0 ||
    normalizedExpected.length !== normalizedActual.length
  ) {
    return false;
  }

  const a = Buffer.from(normalizedExpected, "hex");
  const b = Buffer.from(normalizedActual, "hex");
  if (a.length === 0 || a.length !== b.length) {
    return false;
  }

  return timingSafeEqual(a, b);
}

/**
 * Verifies Razorpay Standard Checkout callback signature:
 * HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)
 */
export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  keySecret: string;
}): boolean {
  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = createHmac("sha256", params.keySecret)
    .update(body)
    .digest("hex");

  return safeCompareHex(expected, params.razorpaySignature);
}

/**
 * Verifies Razorpay Webhook X-Razorpay-Signature against raw request payload.
 */
export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret: string;
}): boolean {
  const expected = createHmac("sha256", params.webhookSecret)
    .update(params.rawBody)
    .digest("hex");

  return safeCompareHex(expected, params.signature);
}
