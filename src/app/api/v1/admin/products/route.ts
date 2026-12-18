import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { productUpsertSchema } from "@/modules/admin/admin.schemas";
import {
  createAdminProduct,
  listAdminProducts,
} from "@/modules/admin/admin-catalogue.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.PRODUCTS_READ);
    const sp = request.nextUrl.searchParams;
    const statusParam = sp.get("status");
    const result = await listAdminProducts({
      q: sp.get("q") ?? undefined,
      status:
        statusParam === "DRAFT" ||
        statusParam === "ACTIVE" ||
        statusParam === "ARCHIVED"
          ? statusParam
          : undefined,
      page: Number(sp.get("page") ?? "1"),
      limit: Number(sp.get("limit") ?? "20"),
    });
    return ok(result.items, result.meta);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.PRODUCTS_WRITE);
    const body: unknown = await request.json();
    const parsed = productUpsertSchema.parse(body);
    const created = await createAdminProduct(parsed, actor);
    return ok(created, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
