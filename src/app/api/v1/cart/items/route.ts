import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { addCartItemSchema } from "@/modules/cart/cart.schemas";
import { addCartItem } from "@/modules/cart/cart.service";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = addCartItemSchema.parse(body);
    const cart = await addCartItem(parsed.variantId, parsed.quantity);
    return ok(cart, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
