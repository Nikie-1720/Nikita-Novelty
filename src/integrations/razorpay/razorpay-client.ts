import "server-only";
import { AppError } from "@/lib/errors";

const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";

export interface RazorpayOrderResponse {
  id: string;
  entity: "order";
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export interface RazorpayPaymentResponse {
  id: string;
  entity: "payment";
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  order_id: string | null;
  method: string;
  captured: boolean;
  error_code?: string | null;
  error_description?: string | null;
}

export interface RazorpayRefundResponse {
  id: string;
  entity: "refund";
  amount: number;
  currency: string;
  payment_id: string;
  status: "pending" | "processed" | "failed";
}

export function getRazorpayCredentials() {
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";

  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
    isTestMode: keyId.startsWith("rzp_test_"),
  };
}

async function razorpayFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const { keyId, keySecret, isConfigured } = getRazorpayCredentials();
  if (!isConfigured) {
    throw new AppError(
      "Razorpay API credentials are not configured.",
      503,
      "RAZORPAY_NOT_CONFIGURED"
    );
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch(`${RAZORPAY_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const data = (await res.json()) as T & {
    error?: { description?: string; code?: string };
  };

  if (!res.ok) {
    throw new AppError(
      data.error?.description ?? "Razorpay gateway request failed",
      502,
      "RAZORPAY_GATEWAY_ERROR"
    );
  }

  return data;
}

export async function createRazorpayGatewayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  return razorpayFetch<RazorpayOrderResponse>("/orders", {
    method: "POST",
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes ?? {},
    }),
  });
}

export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPaymentResponse> {
  return razorpayFetch<RazorpayPaymentResponse>(
    `/payments/${encodeURIComponent(paymentId)}`,
    { method: "GET" }
  );
}

export async function fetchRazorpayOrderPayments(
  razorpayOrderId: string
): Promise<{ items: RazorpayPaymentResponse[] }> {
  return razorpayFetch<{ items: RazorpayPaymentResponse[] }>(
    `/orders/${encodeURIComponent(razorpayOrderId)}/payments`,
    { method: "GET" }
  );
}

export async function createRazorpayRefund(params: {
  razorpayPaymentId: string;
  amountPaise: number;
  notes?: Record<string, string>;
}): Promise<RazorpayRefundResponse> {
  return razorpayFetch<RazorpayRefundResponse>(
    `/payments/${encodeURIComponent(params.razorpayPaymentId)}/refund`,
    {
      method: "POST",
      body: JSON.stringify({
        amount: params.amountPaise,
        notes: params.notes ?? {},
      }),
    }
  );
}
