import "server-only";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { NotFoundError, UnprocessableError } from "@/lib/errors";
import { recordAuditLog } from "@/modules/audit/audit.service";
import type { AuthenticatedContext } from "@/modules/auth/rbac";
import { releaseOrRestoreOrderStockInTransaction } from "@/modules/inventory/inventory.service";
import { assertOrderTransition } from "@/modules/orders/order-state-machine";
import { emitOrderNotificationEvent } from "@/inngest/dispatch";
import {
  isShiprocketConfigured,
  ShiprocketAdapter,
} from "@/integrations/shiprocket/shiprocket-client";
import type { z } from "zod";
import type {
  adminManualShipmentSchema,
  adminOrderStatusSchema,
  adminShiprocketShipmentSchema,
} from "./admin.schemas";

type UpdateOrderStatusInput = z.infer<typeof adminOrderStatusSchema>;
type ManualShipmentInput = z.infer<typeof adminManualShipmentSchema>;
type ShiprocketShipmentInput = z.infer<typeof adminShiprocketShipmentSchema>;

export async function listAdminOrders(params: {
  status?: OrderStatus;
  q?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 20));

  const where: Prisma.OrderWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.q
      ? {
          OR: [
            { orderNumber: { contains: params.q, mode: "insensitive" } },
            { guestEmail: { contains: params.q, mode: "insensitive" } },
            {
              address: {
                recipientName: { contains: params.q, mode: "insensitive" },
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        address: { select: { recipientName: true, city: true, pincode: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getAdminOrderById(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      address: true,
      customer: {
        include: { user: { select: { name: true, email: true } } },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        include: { refunds: true },
      },
      shipments: {
        orderBy: { createdAt: "desc" },
        include: { events: { orderBy: { occurredAt: "desc" } } },
      },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  return order;
}

export async function transitionAdminOrderStatus(
  orderId: string,
  input: UpdateOrderStatusInput,
  actor: AuthenticatedContext
) {
  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundError("Order not found");
    }

    if (input.status !== order.status) {
      assertOrderTransition(order.status, input.status);
    }

    if (input.status === "CANCELLED" && order.status !== "CANCELLED") {
      await releaseOrRestoreOrderStockInTransaction(
        tx,
        order.id,
        actor.userId,
        input.cancelledReason || "Cancelled by administrator"
      );

      if (
        order.customerId &&
        order.status !== "PENDING_PAYMENT" &&
        (order.paymentStatus === "CAPTURED" ||
          order.paymentStatus === "AUTHORIZED" ||
          order.paymentStatus === "COD_PENDING" ||
          order.paymentStatus === "COD_COLLECTED")
      ) {
        const cust = await tx.customerProfile.findUnique({
          where: { id: order.customerId },
          select: { totalOrders: true, totalSpentPaise: true },
        });
        if (cust) {
          await tx.customerProfile.update({
            where: { id: order.customerId },
            data: {
              totalOrders: Math.max(0, cust.totalOrders - 1),
              totalSpentPaise: Math.max(0, cust.totalSpentPaise - order.totalPaise),
            },
          });
        }
      }
    }

    const saved = await tx.order.update({
      where: { id: orderId },
      data: {
        status: input.status,
        ...(input.internalNotes !== undefined
          ? { internalNotes: input.internalNotes }
          : {}),
        ...(input.status === "CANCELLED"
          ? {
              cancelledReason:
                input.cancelledReason || "Cancelled by administrator",
            }
          : {}),
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "ORDER_STATUS_UPDATED",
        entityType: "Order",
        entityId: order.id,
        beforeState: { status: order.status },
        afterState: {
          status: saved.status,
          internalNotes: saved.internalNotes,
        },
      },
      tx
    );

    return saved;
  });

  if (updated.status === "SHIPPED") {
    await emitOrderNotificationEvent({
      orderId: updated.id,
      eventType: "ORDER_SHIPPED",
    });
  } else if (updated.status === "OUT_FOR_DELIVERY") {
    await emitOrderNotificationEvent({
      orderId: updated.id,
      eventType: "OUT_FOR_DELIVERY",
    });
  } else if (updated.status === "DELIVERED") {
    await emitOrderNotificationEvent({
      orderId: updated.id,
      eventType: "ORDER_DELIVERED",
    });
  } else if (updated.status === "CANCELLED") {
    if (isShiprocketConfigured()) {
      const activeSrShipments = await prisma.shipment.findMany({
        where: {
          orderId: updated.id,
          provider: "SHIPROCKET",
          externalOrderId: { not: null },
          status: { not: "CANCELLED" },
        },
        select: { id: true, externalOrderId: true },
      });
      if (activeSrShipments.length > 0) {
        const adapter = new ShiprocketAdapter();
        for (const s of activeSrShipments) {
          if (!s.externalOrderId) continue;
          await adapter
            .cancelShipment(s.externalOrderId)
            .then(() =>
              prisma.shipment.update({
                where: { id: s.id },
                data: { status: "CANCELLED" },
              })
            )
            .catch(() => null);
        }
      }
    }

    await emitOrderNotificationEvent({
      orderId: updated.id,
      eventType: "ORDER_CANCELLED",
    });
  }

  return updated;
}

export async function createAdminManualShipment(
  orderId: string,
  input: ManualShipmentInput,
  actor: AuthenticatedContext
) {
  const { shipment, markedShipped } = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { shipments: { select: { awbCode: true } } },
    });
    if (!order) {
      throw new NotFoundError("Order not found");
    }

    if (
      order.status === "PENDING_PAYMENT" ||
      order.status === "CANCELLED" ||
      order.status === "RETURNED"
    ) {
      throw new UnprocessableError(
        `Cannot create shipment for order in status ${order.status}.`
      );
    }

    if (
      order.shipments.some(
        (s) => s.awbCode?.toLowerCase() === input.awbCode.trim().toLowerCase()
      )
    ) {
      throw new UnprocessableError(
        `A shipment with AWB ${input.awbCode} already exists on this order.`
      );
    }

    const now = new Date();
    const createdShipment = await tx.shipment.create({
      data: {
        orderId: order.id,
        provider: "MANUAL",
        courierName: input.courierName,
        awbCode: input.awbCode,
        trackingUrl: input.trackingUrl || null,
        status: "PICKED_UP",
        shippedAt: now,
        events: {
          create: {
            status: "PICKED_UP",
            description: `Dispatched via ${input.courierName} (AWB: ${input.awbCode})`,
            occurredAt: now,
          },
        },
      },
    });

    const willMarkShipped =
      input.markOrderShipped &&
      (order.status === "CONFIRMED" || order.status === "PROCESSING");

    if (willMarkShipped) {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "SHIPPED" },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "SHIPMENT_CREATED",
        entityType: "Order",
        entityId: order.id,
        afterState: {
          shipmentId: createdShipment.id,
          courierName: input.courierName,
          awbCode: input.awbCode,
        },
      },
      tx
    );

    return { shipment: createdShipment, markedShipped: willMarkShipped };
  });

  if (markedShipped) {
    await emitOrderNotificationEvent({
      orderId,
      eventType: "ORDER_SHIPPED",
    });
  }

  return shipment;
}

/**
 * Books a shipment directly through the Shiprocket Orders API, stores AWB/courier IDs,
 * records ShipmentEvent history, and optionally marks the order SHIPPED.
 */
export async function createAdminShiprocketShipment(
  orderId: string,
  input: ShiprocketShipmentInput,
  actor: AuthenticatedContext
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      address: true,
      shipments: { select: { id: true, provider: true, status: true } },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  if (
    order.status === "PENDING_PAYMENT" ||
    order.status === "CANCELLED" ||
    order.status === "RETURNED"
  ) {
    throw new UnprocessableError(
      `Cannot book Shiprocket shipment for order in status ${order.status}.`
    );
  }

  if (!order.address) {
    throw new UnprocessableError(
      "Order has no shipping address for Shiprocket booking."
    );
  }

  const existingActive = order.shipments.find(
    (s) => s.provider === "SHIPROCKET" && s.status !== "CANCELLED"
  );
  if (existingActive) {
    throw new UnprocessableError(
      "An active Shiprocket shipment already exists for this order."
    );
  }

  const adapter = new ShiprocketAdapter();
  const created = await adapter.createShipment({
    orderNumber: order.orderNumber,
    orderDateIso: order.placedAt.toISOString().slice(0, 10),
    recipientName: order.address.recipientName,
    phone: order.address.phone,
    email: order.address.email ?? order.guestEmail ?? "orders@nikitanovelty.in",
    line1: order.address.line1,
    line2: order.address.line2,
    city: order.address.city,
    state: order.address.state,
    pincode: order.address.pincode,
    pickupLocation: input.pickupLocation,
    items: order.items.map((i) => ({
      name: `${i.productNameSnapshot} (${i.variantTitleSnapshot})`.slice(0, 120),
      sku: i.skuSnapshot,
      units: i.quantity,
      sellingPriceRupees: Math.round(i.unitPricePaise) / 100,
    })),
    paymentMethod: order.paymentMethod === "COD" ? "COD" : "Prepaid",
    subtotalRupees: Math.round(order.subtotalPaise) / 100,
    weightKg: Math.max(0.25, (input.weightGrams ?? 500) / 1000),
  });

  const { shipment, markedShipped } = await prisma.$transaction(async (tx) => {
    const now = new Date();
    const row = await tx.shipment.create({
      data: {
        orderId: order.id,
        provider: "SHIPROCKET",
        externalOrderId: created.externalOrderId,
        externalShipmentId: created.externalShipmentId,
        courierName: created.courierName ?? "Shiprocket",
        awbCode: created.awbCode ?? null,
        trackingUrl: created.trackingUrl ?? null,
        status: created.awbCode ? "PICKED_UP" : "READY_TO_SHIP",
        shippedAt: created.awbCode ? now : null,
        events: {
          create: {
            status: created.awbCode ? "PICKED_UP" : "READY_TO_SHIP",
            description: created.awbCode
              ? `Shiprocket shipment booked (${created.courierName ?? "Courier"}, AWB: ${created.awbCode})`
              : `Shiprocket order #${created.externalOrderId} created (Shipment #${created.externalShipmentId})`,
            occurredAt: now,
          },
        },
      },
    });

    const willMarkShipped =
      input.markOrderShipped &&
      (order.status === "CONFIRMED" || order.status === "PROCESSING");

    if (willMarkShipped) {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "SHIPPED" },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "SHIPROCKET_SHIPMENT_CREATED",
        entityType: "Order",
        entityId: order.id,
        afterState: {
          shipmentId: row.id,
          externalOrderId: created.externalOrderId,
          externalShipmentId: created.externalShipmentId,
          awbCode: created.awbCode ?? null,
        },
      },
      tx
    );

    return { shipment: row, markedShipped: willMarkShipped };
  });

  if (markedShipped) {
    await emitOrderNotificationEvent({
      orderId: order.id,
      eventType: "ORDER_SHIPPED",
    });
  }

  return shipment;
}

export async function listAdminPayments(params: {
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 25));

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        order: { select: { orderNumber: true, status: true } },
        refunds: true,
      },
    }),
    prisma.payment.count(),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
