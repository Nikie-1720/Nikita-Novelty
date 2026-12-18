import { handleApiError, ok } from "@/lib/api-response";
import { getHydratedCart } from "@/modules/cart/cart.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cart = await getHydratedCart();
    return ok(cart);
  } catch (error) {
    return handleApiError(error);
  }
}
