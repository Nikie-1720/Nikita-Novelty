import { describe, expect, it } from "vitest";
import {
  razorpayFailureSchema,
  razorpayOrderRequestSchema,
  razorpayVerifySchema,
} from "./payments.schemas";

describe("Razorpay payment request schemas", () => {
  it("validates order request input and rejects malformed order numbers", () => {
    expect(
      razorpayOrderRequestSchema.safeParse({
        orderNumber: "ORD-20261201-ABC123",
      }).success
    ).toBe(true);

    expect(
      razorpayOrderRequestSchema.safeParse({
        orderNumber: "ab",
      }).success
    ).toBe(false);
  });

  it("validates Razorpay Standard Checkout callback payload", () => {
    expect(
      razorpayVerifySchema.safeParse({
        orderNumber: "ORD-20261201-ABC123",
        razorpay_order_id: "order_P9xAbC123",
        razorpay_payment_id: "pay_P9xXyZ789",
        razorpay_signature: "0123456789abcdef0123456789abcdef",
      }).success
    ).toBe(true);

    expect(
      razorpayVerifySchema.safeParse({
        orderNumber: "ORD-20261201-ABC123",
        razorpay_order_id: "order_1",
        razorpay_payment_id: "pay_1",
        razorpay_signature: "short",
      }).success
    ).toBe(false);
  });

  it("validates Razorpay failure logging payload with optional metadata", () => {
    expect(
      razorpayFailureSchema.safeParse({
        orderNumber: "ORD-20261201-ABC123",
        razorpay_order_id: "order_P9xAbC123",
        code: "BAD_REQUEST_ERROR",
        description: "Payment failed due to insufficient balance.",
      }).success
    ).toBe(true);
  });
});
