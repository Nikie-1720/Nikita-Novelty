import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { updateCartItemSchema } from "@/modules/cart/cart.schemas";
import {
  removeCartItem,
  updateCartItemQuantity,
} from "@/modules/cart/cart.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateCartItemSchema.parse(body);
    const cart = await updateCartItemQuantity(itemId, parsed.quantity);
    return ok(cart);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const cart = await removeCartItem(itemId);
    return ok(cart);
  } catch (error) {
    return handleApiError(error);
  }
}
