import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { getCustomerOrderByNumber } from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await requireSession();
    const { orderNumber } = await context.params;
    const order = await getCustomerOrderByNumber(session.userId, orderNumber);
    return ok(order);
  } catch (error) {
    return handleApiError(error);
  }
}
