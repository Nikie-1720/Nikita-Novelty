import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { categoryUpsertSchema } from "@/modules/admin/admin.schemas";
import {
  createAdminCategory,
  listAdminCategories,
} from "@/modules/admin/admin-catalogue.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.PRODUCTS_READ);
    const categories = await listAdminCategories();
    return ok(categories);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORIES_WRITE);
    const body: unknown = await request.json();
    const parsed = categoryUpsertSchema.parse(body);
    const created = await createAdminCategory(parsed, actor);
    return ok(created, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
