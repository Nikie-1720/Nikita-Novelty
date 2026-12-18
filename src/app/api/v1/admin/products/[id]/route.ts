import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { productUpsertSchema } from "@/modules/admin/admin.schemas";
import {
  archiveAdminProduct,
  getAdminProductById,
  updateAdminProduct,
} from "@/modules/admin/admin-catalogue.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission(PERMISSIONS.PRODUCTS_READ);
    const { id } = await context.params;
    const product = await getAdminProductById(id);
    return ok(product);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.PRODUCTS_WRITE);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = productUpsertSchema.parse(body);
    const updated = await updateAdminProduct(id, parsed, actor);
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
    const actor = await requirePermission(PERMISSIONS.PRODUCTS_WRITE);
    const { id } = await context.params;
    const archived = await archiveAdminProduct(id, actor);
    return ok(archived);
  } catch (error) {
    return handleApiError(error);
  }
}
