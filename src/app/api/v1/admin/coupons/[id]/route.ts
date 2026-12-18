import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { toggleAdminCouponActive } from "@/modules/admin/admin-operations.service";

const toggleSchema = z.object({ isActive: z.boolean() });

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.COUPONS_WRITE);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = toggleSchema.parse(body);
    const updated = await toggleAdminCouponActive(id, parsed.isActive, actor);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
