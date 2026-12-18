import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { verifyManualOrderPaymentByAdmin } from "@/modules/payments/payments.service";

const verifyManualSchema = z.object({
  note: z.string().trim().max(300).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ORDERS_FULFIL);
    const { id } = await context.params;
    const body: unknown = await request.json().catch(() => ({}));
    const parsed = verifyManualSchema.parse(body);

    const updated = await verifyManualOrderPaymentByAdmin({
      orderId: id,
      actor,
      note: parsed.note,
    });

    return ok({
      orderId: updated.id,
      orderNumber: updated.orderNumber,
      paymentStatus: updated.paymentStatus,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
