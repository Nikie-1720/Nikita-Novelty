import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { listAdminInventory } from "@/modules/admin/admin-catalogue.service";
import { inventoryAdjustmentSchema } from "@/modules/inventory/inventory.schemas";
import { adjustInventoryStock } from "@/modules/inventory/inventory.service";
import { recordAuditLog } from "@/modules/audit/audit.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.INVENTORY_READ);
    const data = await listAdminInventory();
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.INVENTORY_ADJUST);
    const body: unknown = await request.json();
    const parsed = inventoryAdjustmentSchema.parse(body);
    const updated = await adjustInventoryStock(parsed, actor.userId);
    await recordAuditLog({
      actorUserId: actor.userId,
      actorRole: actor.roleCode,
      action: "INVENTORY_ADJUSTED",
      entityType: "Inventory",
      entityId: updated.id,
      afterState: {
        variantId: parsed.variantId,
        type: parsed.type,
        quantityDelta: parsed.quantityDelta,
        newOnHand: updated.onHand,
      },
    });
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
