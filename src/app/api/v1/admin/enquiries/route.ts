import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import {
  listContactEnquiries,
  updateEnquiryStatus,
} from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

const enquiryStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
});

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.SUPPORT_READ);
    const items = await listContactEnquiries();
    return ok(items);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.SUPPORT_READ);
    const body: unknown = await request.json();
    const parsed = enquiryStatusSchema.parse(body);
    const updated = await updateEnquiryStatus(parsed.id, parsed.status);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
