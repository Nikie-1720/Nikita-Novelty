import { describe, expect, it } from "vitest";
import {
  addCartItemSchema,
  applyCouponSchema,
  updateCartItemSchema,
} from "./cart.schemas";

describe("cart schemas", () => {
  it("normalizes coupon code to uppercase", () => {
    const parsed = applyCouponSchema.parse({ code: "  welcome10 " });
    expect(parsed.code).toBe("WELCOME10");
  });

  it("enforces positive integer cart quantity bounds", () => {
    const valid = addCartItemSchema.parse({
      variantId: "550e8400-e29b-41d4-a716-446655440000",
      quantity: 2,
    });
    expect(valid.quantity).toBe(2);

    expect(() =>
      addCartItemSchema.parse({
        variantId: "550e8400-e29b-41d4-a716-446655440000",
        quantity: 0,
      })
    ).toThrow();

    expect(updateCartItemSchema.parse({ quantity: 0 }).quantity).toBe(0);
    expect(() => updateCartItemSchema.parse({ quantity: 25 })).toThrow();
  });
});
