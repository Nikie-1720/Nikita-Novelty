import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { getCustomerWishlist } from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    const items = await getCustomerWishlist(session.userId);
    return ok(items);
  } catch (error) {
    return handleApiError(error);
  }
}
