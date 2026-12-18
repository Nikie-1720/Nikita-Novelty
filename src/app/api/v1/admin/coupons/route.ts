import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { couponUpsertSchema } from "@/modules/admin/admin.schemas";
import {
  createAdminCoupon,
  listAdminCoupons,
} from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.COUPONS_WRITE);
    const coupons = await listAdminCoupons();
    return ok(coupons);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.COUPONS_WRITE);
    const body: unknown = await request.json();
    const parsed = couponUpsertSchema.parse(body);
    const created = await createAdminCoupon(parsed, actor);
    return ok(created, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
