import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { wishlistToggleSchema } from "@/modules/customers/customers.schemas";
import { toggleWishlistItem } from "@/modules/customers/customers.service";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const parsed = wishlistToggleSchema.parse(body);
    const result = await toggleWishlistItem(session.userId, parsed.productId);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
