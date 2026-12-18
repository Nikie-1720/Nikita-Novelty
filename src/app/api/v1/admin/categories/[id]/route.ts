import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { categoryUpsertSchema } from "@/modules/admin/admin.schemas";
import {
  deleteAdminCategory,
  updateAdminCategory,
} from "@/modules/admin/admin-catalogue.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORIES_WRITE);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = categoryUpsertSchema.parse(body);
    const updated = await updateAdminCategory(id, parsed, actor);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORIES_WRITE);
    const { id } = await context.params;
    await deleteAdminCategory(id, actor);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
