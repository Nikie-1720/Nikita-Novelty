import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { listAdminCustomers } from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.CUSTOMERS_READ);
    const customers = await listAdminCustomers();
    return ok(customers);
  } catch (error) {
    return handleApiError(error);
  }
}
