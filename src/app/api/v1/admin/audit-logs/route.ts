import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { listAuditLogs } from "@/modules/audit/audit.service";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.AUDIT_READ);
    const sp = request.nextUrl.searchParams;
    const result = await listAuditLogs({
      page: Number(sp.get("page") ?? "1"),
      limit: Number(sp.get("limit") ?? "30"),
      entityType: sp.get("entityType") ?? undefined,
    });
    return ok(result.items, result.meta);
  } catch (error) {
    return handleApiError(error);
  }
}
