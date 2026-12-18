import type { NextRequest } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { listAdminOrders } from "@/modules/admin/admin-orders.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.ORDERS_READ);
    const sp = request.nextUrl.searchParams;
    const status = sp.get("status") as OrderStatus | null;
    const result = await listAdminOrders({
      status: status || undefined,
      q: sp.get("q") ?? undefined,
      page: Number(sp.get("page") ?? "1"),
      limit: Number(sp.get("limit") ?? "20"),
    });
    return ok(result.items, result.meta);
  } catch (error) {
    return handleApiError(error);
  }
}
