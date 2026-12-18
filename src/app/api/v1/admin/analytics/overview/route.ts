import { handleApiError, ok } from "@/lib/api-response";
import { getAdminAnalyticsOverview } from "@/modules/analytics/analytics.service";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.ANALYTICS_READ);
    const data = await getAdminAnalyticsOverview();
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
