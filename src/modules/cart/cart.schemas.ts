import { z } from "zod";

export const addCartItemSchema = z.object({
  variantId: z.string().uuid("Invalid product variant"),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(20),
});

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Coupon code is too short")
    .max(40, "Coupon code is too long")
    .transform((v) => v.toUpperCase()),
});
