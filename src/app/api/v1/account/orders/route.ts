import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { listCustomerOrders } from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    const orders = await listCustomerOrders(session.userId);
    return ok(orders);
  } catch (error) {
    return handleApiError(error);
  }
}
