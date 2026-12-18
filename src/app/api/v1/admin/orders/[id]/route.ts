import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { getAdminOrderById } from "@/modules/admin/admin-orders.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission(PERMISSIONS.ORDERS_READ);
    const { id } = await context.params;
    const order = await getAdminOrderById(id);
    return ok(order);
  } catch (error) {
    return handleApiError(error);
  }
}
