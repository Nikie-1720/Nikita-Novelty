import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "./razorpay-crypto";

describe("Razorpay HMAC-SHA256 verification", () => {
  const keySecret = "rzp_test_secret_123456";
  const webhookSecret = "whsec_test_987654";

  it("verifies valid Razorpay checkout payment signature", () => {
    const razorpayOrderId = "order_P9xAbC123";
    const razorpayPaymentId = "pay_P9xXyZ789";
    const signature = createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: signature,
        keySecret,
      })
    ).toBe(true);
  });

  it("rejects tampered payment ID or mismatched signature", () => {
    const signature = createHmac("sha256", keySecret)
      .update("order_1|pay_1")
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: "order_1",
        razorpayPaymentId: "pay_2",
        razorpaySignature: signature,
        keySecret,
      })
    ).toBe(false);

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: "order_1",
        razorpayPaymentId: "pay_1",
        razorpaySignature: "deadbeef",
        keySecret,
      })
    ).toBe(false);
  });

  it("verifies valid Razorpay webhook signature and rejects tampered body", () => {
    const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
    const sig = createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: sig,
        webhookSecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: rawBody + " ",
        signature: sig,
        webhookSecret,
      })
    ).toBe(false);
  });
});
