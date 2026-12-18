import "server-only";
import { timingSafeEqual } from "crypto";
import type { Prisma, ShipmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { emitOrderNotificationEvent } from "@/inngest/dispatch";
import {
  isShiprocketConfigured,
  ShiprocketAdapter,
} from "@/integrations/shiprocket/shiprocket-client";
import {
  calculateShippingFeePaise,
  isValidIndianPincode,
} from "@/modules/orders/shipping-calculator";

export function verifyShiprocketWebhookToken(
  providedToken: string | null,
  expectedToken: string
): boolean {
  if (!providedToken || !expectedToken) return false;
  const a = Buffer.from(providedToken.trim());
  const b = Buffer.from(expectedToken.trim());
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Checks delivery pincode serviceability and shipping fee using Shiprocket when configured,
 * falling back cleanly to configurable StoreSettings shipping rules.
 */
export async function checkPincodeServiceabilityAndRate(params: {
  pincode: string;
  subtotalPaise: number;
  weightGrams?: number;
}) {
  if (!isValidIndianPincode(params.pincode)) {
    throw new ValidationError("Enter a valid 6-digit Indian pincode");
  }

  const settings = hasDatabaseConfig()
    ? await prisma.storeSettings.findUnique({ where: { id: "default" } })
    : null;

  const fallbackFeePaise = calculateShippingFeePaise(params.subtotalPaise, {
    flatShippingPaise: settings?.flatShippingPaise ?? 0,
    freeShippingThresholdPaise: settings?.freeShippingThresholdPaise ?? null,
  });

  const addr = settings?.businessAddress as { pincode?: string } | null;
  const pickupPincode = addr?.pincode;

  if (
    isShiprocketConfigured() &&
    pickupPincode &&
    isValidIndianPincode(pickupPincode)
  ) {
    try {
      const adapter = new ShiprocketAdapter();
      const sr = await adapter.checkServiceability({
        pickupPincode,
        deliveryPincode: params.pincode.trim(),
        weightKg: Math.max(0.25, (params.weightGrams ?? 500) / 1000),
        cod: settings?.codEnabled ?? false,
      });

      const isFreeByThreshold =
        settings?.freeShippingThresholdPaise !== null &&
        settings?.freeShippingThresholdPaise !== undefined &&
        params.subtotalPaise >= settings.freeShippingThresholdPaise;

      return {
        pincode: params.pincode.trim(),
        serviceable: sr.serviceable,
        courierName: sr.courierName ?? null,
        estimatedDays: sr.estimatedDays ?? null,
        shippingPaise: isFreeByThreshold ? 0 : sr.ratePaise ?? fallbackFeePaise,
        codEnabled: settings?.codEnabled ?? false,
        provider: "SHIPROCKET",
      };
    } catch {
      // Fall back cleanly if external API has transient downtime
    }
  }

  return {
    pincode: params.pincode.trim(),
    serviceable: true,
    courierName: null,
    estimatedDays: null,
    shippingPaise: fallbackFeePaise,
    codEnabled: settings?.codEnabled ?? false,
    provider: "MANUAL",
  };
}

function mapCarrierStatus(rawStatus: string): ShipmentStatus {
  const s = rawStatus.toUpperCase();
  if (s.includes("DELIVERED")) return "DELIVERED";
  if (s.includes("OUT FOR DELIVERY")) return "OUT_FOR_DELIVERY";
  if (s.includes("TRANSIT")) return "IN_TRANSIT";
  if (s.includes("PICKED")) return "PICKED_UP";
  if (s.includes("CANCEL")) return "CANCELLED";
  if (s.includes("RTO")) return "RTO";
  return "IN_TRANSIT";
}

export async function processShiprocketTrackingWebhook(params: {
  tokenHeader: string | null;
  payload: {
    awb?: string;
    current_status?: string;
    location?: string;
    current_timestamp?: string;
  };
}) {
  const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN?.trim() ?? "";
  if (expectedToken && !verifyShiprocketWebhookToken(params.tokenHeader, expectedToken)) {
    throw new UnauthorizedError("Invalid Shiprocket webhook token");
  }

  const awb = params.payload.awb?.trim();
  if (!awb) {
    return { updated: false };
  }

  const shipment = await prisma.shipment.findFirst({
    where: { awbCode: awb },
    include: { order: true },
  });

  if (!shipment) {
    return { updated: false };
  }

  const rawStatus = params.payload.current_status ?? "IN_TRANSIT";
  const nextStatus = mapCarrierStatus(rawStatus);
  const occurredAt = params.payload.current_timestamp
    ? new Date(params.payload.current_timestamp)
    : new Date();

  await prisma.$transaction(async (tx) => {
    await tx.shipment.update({
      where: { id: shipment.id },
      data: {
        status: nextStatus,
        ...(nextStatus === "DELIVERED" ? { deliveredAt: occurredAt } : {}),
      },
    });

    await tx.shipmentEvent.create({
      data: {
        shipmentId: shipment.id,
        status: rawStatus,
        location: params.payload.location ?? null,
        description: rawStatus,
        occurredAt,
        rawPayload: params.payload as Prisma.InputJsonValue,
      },
    });

    if (nextStatus === "OUT_FOR_DELIVERY") {
      await tx.order.update({
        where: { id: shipment.orderId },
        data: { status: "OUT_FOR_DELIVERY" },
      });
    } else if (nextStatus === "DELIVERED") {
      await tx.order.update({
        where: { id: shipment.orderId },
        data: { status: "DELIVERED" },
      });
    }
  });

  if (nextStatus === "OUT_FOR_DELIVERY") {
    await emitOrderNotificationEvent({
      orderId: shipment.orderId,
      eventType: "OUT_FOR_DELIVERY",
    }).catch(() => null);
  } else if (nextStatus === "DELIVERED") {
    await emitOrderNotificationEvent({
      orderId: shipment.orderId,
      eventType: "ORDER_DELIVERED",
    }).catch(() => null);
  }

  return { updated: true, status: nextStatus };
}
