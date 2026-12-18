import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { cancelOrderSchema } from "@/modules/orders/orders.schemas";
import { cancelCustomerOrder } from "@/modules/orders/orders.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await requireSession();
    const { orderNumber } = await context.params;
    const body: unknown = await request.json().catch(() => ({}));
    const parsed = cancelOrderSchema.parse(body);
    const updated = await cancelCustomerOrder(
      session.userId,
      orderNumber,
      parsed.reason
    );

    return ok({
      orderNumber: updated.orderNumber,
      status: updated.status,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
