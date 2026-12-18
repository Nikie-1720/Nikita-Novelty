import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { adminOrderStatusSchema } from "@/modules/admin/admin.schemas";
import { transitionAdminOrderStatus } from "@/modules/admin/admin-orders.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ORDERS_FULFIL);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = adminOrderStatusSchema.parse(body);
    const updated = await transitionAdminOrderStatus(id, parsed, actor);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
