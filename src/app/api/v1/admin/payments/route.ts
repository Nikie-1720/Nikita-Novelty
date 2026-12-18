import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { listAdminPayments } from "@/modules/admin/admin-orders.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.PAYMENTS_READ);
    const sp = request.nextUrl.searchParams;
    const result = await listAdminPayments({
      page: Number(sp.get("page") ?? "1"),
      limit: Number(sp.get("limit") ?? "25"),
    });
    return ok(result.items, result.meta);
  } catch (error) {
    return handleApiError(error);
  }
}
