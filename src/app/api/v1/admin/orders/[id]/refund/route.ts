import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { adminRefundSchema } from "@/modules/payments/payments.schemas";
import { initiateAdminRefund } from "@/modules/payments/payments.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ORDERS_REFUND);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = adminRefundSchema.parse(body);
    const refund = await initiateAdminRefund(id, parsed, actor);
    return ok(refund, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
