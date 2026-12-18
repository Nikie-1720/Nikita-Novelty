import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { NotFoundError, UnprocessableError } from "@/lib/errors";
import type { InventoryAdjustmentInput } from "./inventory.schemas";

export interface StockRequestItem {
  variantId: string;
  quantity: number;
  label: string;
}

/**
 * Releases expired ACTIVE stock reservations back into available stock.
 */
export async function releaseExpiredReservationsInTx(
  tx: Prisma.TransactionClient,
  variantIds?: string[]
) {
  const now = new Date();
  const expired = await tx.stockReservation.findMany({
    where: {
      status: "ACTIVE",
      expiresAt: { lt: now },
      ...(variantIds && variantIds.length > 0
        ? { inventory: { variantId: { in: variantIds } } }
        : {}),
    },
    include: { inventory: true },
  });

  for (const res of expired) {
    await tx.stockReservation.update({
      where: { id: res.id },
      data: { status: "EXPIRED" },
    });

    const nextReserved = Math.max(0, res.inventory.reserved - res.quantity);
    await tx.inventory.update({
      where: { id: res.inventoryId },
      data: { reserved: nextReserved },
    });
  }

  return expired.length;
}

/**
 * Acquires row-level FOR UPDATE locks in deterministic variantId order to prevent
 * deadlocks and overselling under concurrent checkouts.
 */
export async function reserveStockInTransaction(
  tx: Prisma.TransactionClient,
  orderId: string,
  items: StockRequestItem[],
  ttlMinutes = 15
) {
  const sorted = [...items].sort((a, b) =>
    a.variantId.localeCompare(b.variantId)
  );

  await releaseExpiredReservationsInTx(
    tx,
    sorted.map((i) => i.variantId)
  );

  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  for (const item of sorted) {
    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; onHand: number; reserved: number }>
    >`
      SELECT id, "onHand", reserved
      FROM inventories
      WHERE "variantId" = ${item.variantId}::uuid
      FOR UPDATE
    `;

    const inventory = lockedRows[0];
    if (!inventory) {
      throw new UnprocessableError(
        `Inventory record missing for "${item.label}"`
      );
    }

    const available = inventory.onHand - inventory.reserved;
    if (available < item.quantity) {
      throw new UnprocessableError(
        available <= 0
          ? `"${item.label}" is out of stock.`
          : `Only ${available} unit(s) of "${item.label}" left in stock.`
      );
    }

    await tx.inventory.update({
      where: { id: inventory.id },
      data: { reserved: inventory.reserved + item.quantity },
    });

    await tx.stockReservation.create({
      data: {
        inventoryId: inventory.id,
        orderId,
        quantity: item.quantity,
        status: "ACTIVE",
        expiresAt,
      },
    });
  }
}

/**
 * Finalizes ACTIVE reservations for an order and deducts physical onHand inventory once.
 * Idempotent if reservations are already COMMITTED.
 */
export async function commitOrderReservationsInTransaction(
  tx: Prisma.TransactionClient,
  orderId: string,
  actorUserId?: string
): Promise<{ committedCount: number; alreadyCommitted: boolean }> {
  const reservations = await tx.stockReservation.findMany({
    where: { orderId },
    orderBy: { inventoryId: "asc" },
  });

  const active = reservations.filter((r) => r.status === "ACTIVE");
  if (active.length === 0) {
    const hasCommitted = reservations.some((r) => r.status === "COMMITTED");
    return { committedCount: 0, alreadyCommitted: hasCommitted };
  }

  for (const res of active) {
    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; onHand: number; reserved: number }>
    >`
      SELECT id, "onHand", reserved
      FROM inventories
      WHERE id = ${res.inventoryId}::uuid
      FOR UPDATE
    `;

    const inv = lockedRows[0];
    if (!inv) continue;

    const newOnHand = Math.max(0, inv.onHand - res.quantity);
    const newReserved = Math.max(0, inv.reserved - res.quantity);

    await tx.inventory.update({
      where: { id: inv.id },
      data: {
        onHand: newOnHand,
        reserved: newReserved,
      },
    });

    await tx.stockReservation.update({
      where: { id: res.id },
      data: { status: "COMMITTED" },
    });

    await tx.inventoryTransaction.create({
      data: {
        inventoryId: inv.id,
        type: "SALE",
        quantityDelta: -res.quantity,
        previousOnHand: inv.onHand,
        newOnHand,
        referenceType: "ORDER",
        referenceId: orderId,
        reason: "Order stock committed",
        actorUserId: actorUserId ?? null,
      },
    });
  }

  return { committedCount: active.length, alreadyCommitted: false };
}

/**
 * Releases ACTIVE reservations or restores COMMITTED stock when an eligible order is cancelled.
 */
export async function releaseOrRestoreOrderStockInTransaction(
  tx: Prisma.TransactionClient,
  orderId: string,
  actorUserId?: string,
  reason = "Order cancelled"
) {
  const reservations = await tx.stockReservation.findMany({
    where: {
      orderId,
      status: { in: ["ACTIVE", "COMMITTED"] },
    },
    orderBy: { inventoryId: "asc" },
  });

  for (const res of reservations) {
    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; onHand: number; reserved: number }>
    >`
      SELECT id, "onHand", reserved
      FROM inventories
      WHERE id = ${res.inventoryId}::uuid
      FOR UPDATE
    `;

    const inv = lockedRows[0];
    if (!inv) continue;

    if (res.status === "ACTIVE") {
      await tx.inventory.update({
        where: { id: inv.id },
        data: { reserved: Math.max(0, inv.reserved - res.quantity) },
      });
      await tx.stockReservation.update({
        where: { id: res.id },
        data: { status: "RELEASED" },
      });
    } else if (res.status === "COMMITTED") {
      const newOnHand = inv.onHand + res.quantity;
      await tx.inventory.update({
        where: { id: inv.id },
        data: { onHand: newOnHand },
      });
      await tx.stockReservation.update({
        where: { id: res.id },
        data: { status: "RELEASED" },
      });
      await tx.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type: "RETURN",
          quantityDelta: res.quantity,
          previousOnHand: inv.onHand,
          newOnHand,
          referenceType: "ORDER",
          referenceId: orderId,
          reason,
          actorUserId: actorUserId ?? null,
        },
      });
    }
  }
}

/**
 * Sweeps expired ACTIVE stock reservations across the store.
 */
export async function sweepExpiredStockReservations(): Promise<number> {
  return prisma.$transaction(async (tx) => releaseExpiredReservationsInTx(tx));
}

/**
 * Admin transactional stock adjustment with immutable ledger entry.
 */
export async function adjustInventoryStock(
  input: InventoryAdjustmentInput,
  actorUserId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.inventory.findUnique({
      where: { variantId: input.variantId },
    });

    if (!existing) {
      throw new NotFoundError("Inventory record not found for variant");
    }

    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; onHand: number; reserved: number }>
    >`
      SELECT id, "onHand", reserved
      FROM inventories
      WHERE id = ${existing.id}::uuid
      FOR UPDATE
    `;
    const inv = lockedRows[0];
    if (!inv) {
      throw new NotFoundError("Inventory record not found");
    }

    const newOnHand = inv.onHand + input.quantityDelta;
    if (newOnHand < inv.reserved) {
      throw new UnprocessableError(
        `Cannot reduce stock below currently reserved quantity (${inv.reserved}).`
      );
    }

    const updated = await tx.inventory.update({
      where: { id: inv.id },
      data: {
        onHand: newOnHand,
        ...(input.lowStockThreshold !== undefined
          ? { lowStockThreshold: input.lowStockThreshold }
          : {}),
      },
    });

    await tx.inventoryTransaction.create({
      data: {
        inventoryId: inv.id,
        type: input.type,
        quantityDelta: input.quantityDelta,
        previousOnHand: inv.onHand,
        newOnHand,
        referenceType: "ADMIN_ADJUSTMENT",
        reason: input.reason,
        actorUserId,
      },
    });

    return updated;
  });
}
