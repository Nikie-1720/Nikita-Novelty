import { z } from "zod";

export const inventoryAdjustmentSchema = z.object({
  variantId: z.string().uuid("Invalid variant ID"),
  type: z.enum(["RESTOCK", "ADJUSTMENT", "RETURN", "DAMAGE"]),
  quantityDelta: z
    .number()
    .int()
    .refine((v) => v !== 0, "Quantity adjustment cannot be zero"),
  reason: z.string().trim().min(3, "Reason is required").max(240),
  lowStockThreshold: z.number().int().min(0).max(1000).optional(),
});

export type InventoryAdjustmentInput = z.infer<
  typeof inventoryAdjustmentSchema
>;
