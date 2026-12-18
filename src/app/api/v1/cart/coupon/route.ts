import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { applyCouponSchema } from "@/modules/cart/cart.schemas";
import {
  applyCartCoupon,
  removeCartCoupon,
} from "@/modules/cart/cart.service";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = applyCouponSchema.parse(body);
    const cart = await applyCartCoupon(parsed.code);
    return ok(cart);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const cart = await removeCartCoupon();
    return ok(cart);
  } catch (error) {
    return handleApiError(error);
  }
}
