import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { storeSettingsUpdateSchema } from "@/modules/admin/admin.schemas";
import {
  getAdminStoreSettings,
  updateAdminStoreSettings,
} from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.SETTINGS_WRITE);
    const settings = await getAdminStoreSettings();
    return ok(settings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.SETTINGS_WRITE);
    const body: unknown = await request.json();
    const parsed = storeSettingsUpdateSchema.parse(body);
    const updated = await updateAdminStoreSettings(parsed, actor);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
