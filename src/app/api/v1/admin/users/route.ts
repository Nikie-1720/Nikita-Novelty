import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { adminUserUpdateSchema } from "@/modules/admin/admin.schemas";
import {
  listAdminUsers,
  updateAdminUserRole,
} from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.USERS_MANAGE);
    const users = await listAdminUsers();
    return ok(users);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.USERS_MANAGE);
    const body: unknown = await request.json();
    const parsed = adminUserUpdateSchema.parse(body);
    const updated = await updateAdminUserRole(parsed, actor);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
