import "server-only";
import { AppError } from "@/lib/errors";
import type {
  CreateShipmentRequest,
  CreateShipmentResult,
  ServiceabilityQuery,
  ServiceabilityResult,
  ShippingProviderAdapter,
} from "@/modules/shipping/shipping.types";

const SHIPROCKET_BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: { token: string; expiresAtMs: number } | null = null;

export function getShiprocketConfigStatus() {
  const email = process.env.SHIPROCKET_EMAIL?.trim() ?? "";
  const password = process.env.SHIPROCKET_PASSWORD?.trim() ?? "";
  const webhookToken = process.env.SHIPROCKET_WEBHOOK_TOKEN?.trim() ?? "";
  const pickupLocation =
    process.env.SHIPROCKET_PICKUP_LOCATION?.trim() || "Primary";

  return {
    hasEmail: Boolean(email),
    hasPassword: Boolean(password),
    hasWebhookToken: Boolean(webhookToken),
    pickupLocation,
    isConfigured: Boolean(email && password),
  };
}

export function isShiprocketConfigured(): boolean {
  return getShiprocketConfigStatus().isConfigured;
}

function clearShiprocketTokenCache() {
  cachedToken = null;
}

async function getShiprocketToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAtMs) {
    return cachedToken.token;
  }

  const email = process.env.SHIPROCKET_EMAIL?.trim() ?? "";
  const password = process.env.SHIPROCKET_PASSWORD?.trim() ?? "";

  if (!email || !password) {
    throw new AppError(
      "Shiprocket credentials are not configured.",
      503,
      "SHIPROCKET_NOT_CONFIGURED"
    );
  }

  const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = (await res.json()) as { token?: string; message?: string };
  if (!res.ok || !data.token) {
    throw new AppError(
      data.message ?? "Shiprocket authentication failed",
      502,
      "SHIPROCKET_AUTH_ERROR"
    );
  }

  cachedToken = {
    token: data.token,
    expiresAtMs: Date.now() + 8 * 24 * 60 * 60 * 1000,
  };
  return data.token;
}

export class ShiprocketAdapter implements ShippingProviderAdapter {
  public readonly providerName = "SHIPROCKET";

  async checkServiceability(
    query: ServiceabilityQuery
  ): Promise<ServiceabilityResult> {
    const token = await getShiprocketToken();
    const qs = new URLSearchParams({
      pickup_postcode: query.pickupPincode,
      delivery_postcode: query.deliveryPincode,
      weight: String(Math.max(0.2, query.weightKg)),
      cod: query.cod ? "1" : "0",
    });

    const res = await fetch(
      `${SHIPROCKET_BASE}/courier/serviceability/?${qs.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (res.status === 401) {
      clearShiprocketTokenCache();
    }

    if (!res.ok) {
      throw new AppError(
        "Shiprocket serviceability lookup failed",
        502,
        "SHIPROCKET_ERROR"
      );
    }

    const json = (await res.json()) as {
      data?: {
        available_courier_companies?: Array<{
          courier_name: string;
          rate: number;
          estimated_delivery_days?: string;
        }>;
      };
    };

    const couriers = json.data?.available_courier_companies ?? [];
    if (couriers.length === 0) {
      return { serviceable: false };
    }

    const cheapest = [...couriers].sort((a, b) => a.rate - b.rate)[0]!;
    return {
      serviceable: true,
      courierName: cheapest.courier_name,
      estimatedDays: cheapest.estimated_delivery_days
        ? Number(cheapest.estimated_delivery_days)
        : undefined,
      ratePaise: Math.round(cheapest.rate * 100),
    };
  }

  async createShipment(
    req: CreateShipmentRequest
  ): Promise<CreateShipmentResult> {
    const token = await getShiprocketToken();
    const res = await fetch(`${SHIPROCKET_BASE}/orders/create/adhoc`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        order_id: req.orderNumber,
        order_date: req.orderDateIso,
        pickup_location:
          req.pickupLocation?.trim() ||
          getShiprocketConfigStatus().pickupLocation,
        billing_customer_name: req.recipientName,
        billing_last_name: "",
        billing_address: req.line1,
        billing_address_2: req.line2 ?? "",
        billing_city: req.city,
        billing_pincode: req.pincode,
        billing_state: req.state,
        billing_country: "India",
        billing_email: req.email,
        billing_phone: req.phone,
        shipping_is_billing: true,
        order_items: req.items.map((item) => ({
          name: item.name,
          sku: item.sku,
          units: item.units,
          selling_price: item.sellingPriceRupees,
        })),
        payment_method: req.paymentMethod,
        sub_total: req.subtotalRupees,
        length: 25,
        breadth: 20,
        height: 8,
        weight: Math.max(0.25, req.weightKg),
      }),
    });

    const data = (await res.json()) as {
      order_id?: number;
      shipment_id?: number;
      awb_code?: string;
      courier_name?: string;
      message?: string;
    };

    if (res.status === 401) {
      clearShiprocketTokenCache();
    }

    if (!res.ok || !data.order_id || !data.shipment_id) {
      throw new AppError(
        data.message ?? "Shiprocket shipment creation failed",
        502,
        "SHIPROCKET_ERROR"
      );
    }

    return {
      externalOrderId: String(data.order_id),
      externalShipmentId: String(data.shipment_id),
      awbCode: data.awb_code || undefined,
      courierName: data.courier_name || undefined,
      trackingUrl: data.awb_code
        ? `https://shiprocket.co/tracking/${encodeURIComponent(data.awb_code)}`
        : undefined,
    };
  }

  async cancelShipment(externalOrderId: string): Promise<void> {
    const token = await getShiprocketToken();
    const res = await fetch(`${SHIPROCKET_BASE}/orders/cancel`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: [Number(externalOrderId)] }),
    });

    if (!res.ok) {
      throw new AppError(
        "Shiprocket shipment cancellation failed",
        502,
        "SHIPROCKET_ERROR"
      );
    }
  }
}
