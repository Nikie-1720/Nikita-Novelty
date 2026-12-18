import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { adminShipmentCreateSchema } from "@/modules/admin/admin.schemas";
import {
  createAdminManualShipment,
  createAdminShiprocketShipment,
} from "@/modules/admin/admin-orders.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ORDERS_FULFIL);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = adminShipmentCreateSchema.parse(body);

    const shipment =
      parsed.provider === "SHIPROCKET"
        ? await createAdminShiprocketShipment(id, parsed, actor)
        : await createAdminManualShipment(id, parsed, actor);

    return ok(shipment, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
