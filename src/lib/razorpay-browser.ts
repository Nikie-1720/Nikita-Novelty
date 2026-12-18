"use client";

export interface RazorpayCheckoutSuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayCheckoutFailurePayload {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayWindowInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: RazorpayCheckoutFailurePayload) => void
  ) => void;
}

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (
      typeof window !== "undefined" &&
      (window as unknown as { Razorpay?: unknown }).Razorpay
    ) {
      resolve(true);
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayStandardCheckout(options: {
  keyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency?: string;
  brandName: string;
  orderNumber: string;
  prefill?: { name?: string; email?: string; contact?: string };
  onSuccess: (payload: RazorpayCheckoutSuccessPayload) => void | Promise<void>;
  onFailure: (payload: RazorpayCheckoutFailurePayload) => void | Promise<void>;
  onDismiss: () => void;
}): Promise<{ opened: boolean }> {
  const loaded = await loadRazorpayCheckoutScript();
  const RazorpayCtor = (
    window as unknown as {
      Razorpay?: new (cfg: Record<string, unknown>) => RazorpayWindowInstance;
    }
  ).Razorpay;

  if (!loaded || !RazorpayCtor) {
    return { opened: false };
  }

  const rzp = new RazorpayCtor({
    key: options.keyId,
    amount: options.amountPaise,
    currency: options.currency ?? "INR",
    order_id: options.razorpayOrderId,
    name: options.brandName,
    description: `Order ${options.orderNumber}`,
    prefill: options.prefill,
    theme: { color: "#111111" },
    handler: options.onSuccess,
    modal: {
      ondismiss: options.onDismiss,
    },
  });

  rzp.on("payment.failed", options.onFailure);
  rzp.open();
  return { opened: true };
}
