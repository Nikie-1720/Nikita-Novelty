"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  CreditCard,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatInrFromPaise } from "@/lib/money";
import { openRazorpayStandardCheckout } from "@/lib/razorpay-browser";

export interface UpiQrDetails {
  upiId: string;
  payeeName: string;
  isConfiguredVpa: boolean;
  upiUrl: string;
}

interface DirectPaymentPanelProps {
  orderNumber: string;
  amountPaise: number;
  initialMode: "UPI_QR" | "CARD" | "RAZORPAY";
  upiQr: UpiQrDetails;
  codEligible: boolean;
  razorpayEnabled?: boolean;
  razorpayTestMode?: boolean;
  brandName?: string;
  initialMessage?: string | null;
  onPaymentConfirmed?: () => void;
}

export function DirectPaymentPanel({
  orderNumber,
  amountPaise,
  upiQr,
  codEligible,
  razorpayEnabled = false,
  razorpayTestMode = false,
  brandName = "Nikita Novelty",
  initialMessage = null,
  onPaymentConfirmed,
}: DirectPaymentPanelProps) {
  const router = useRouter();
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);

  // UPI state
  const [utrReference, setUtrReference] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(initialMessage);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(upiQr.upiUrl, {
      width: 260,
      margin: 2,
      color: { dark: "#111111", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [upiQr.upiUrl]);

  const finishConfirmation = () => {
    if (onPaymentConfirmed) {
      onPaymentConfirmed();
      return;
    }
    router.push(
      `/checkout/success?order=${encodeURIComponent(orderNumber)}&paid=1`
    );
    router.refresh();
  };

  const payWithRazorpay = async () => {
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const orderRes = await fetch("/api/v1/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber }),
      });
      const orderJson = (await orderRes.json()) as {
        success: boolean;
        data?: {
          keyId: string;
          razorpayOrderId: string;
          amountPaise: number;
          currency: string;
          prefill?: { name?: string; email?: string; contact?: string };
        };
        error?: { message: string };
      };

      if (!orderRes.ok || !orderJson.success || !orderJson.data) {
        setError(
          orderJson.error?.message ?? "Unable to initialize Razorpay payment."
        );
        setSubmitting(false);
        return;
      }

      const rzp = orderJson.data;
      const { opened } = await openRazorpayStandardCheckout({
        keyId: rzp.keyId,
        razorpayOrderId: rzp.razorpayOrderId,
        amountPaise: rzp.amountPaise,
        currency: rzp.currency,
        brandName,
        orderNumber,
        prefill: rzp.prefill,
        onSuccess: async (payload) => {
          try {
            const verifyRes = await fetch("/api/v1/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber,
                razorpay_order_id: payload.razorpay_order_id,
                razorpay_payment_id: payload.razorpay_payment_id,
                razorpay_signature: payload.razorpay_signature,
              }),
            });
            const verifyJson = (await verifyRes.json()) as {
              success: boolean;
              error?: { message: string };
            };
            if (!verifyRes.ok || !verifyJson.success) {
              setError(
                verifyJson.error?.message ??
                  "Payment signature verification failed. Please retry or contact support."
              );
              setSubmitting(false);
              return;
            }
            finishConfirmation();
          } catch {
            setError(
              "Network error while verifying Razorpay payment signature."
            );
            setSubmitting(false);
          }
        },
        onFailure: async (payload) => {
          const code = payload.error?.code ?? "PAYMENT_FAILED";
          const description =
            payload.error?.description ??
            payload.error?.reason ??
            "Payment failed at Razorpay gateway.";
          await fetch("/api/v1/payments/razorpay/failure", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber,
              razorpay_order_id:
                payload.error?.metadata?.order_id ?? rzp.razorpayOrderId,
              razorpay_payment_id: payload.error?.metadata?.payment_id,
              code,
              description,
            }),
          }).catch(() => null);
          setError(
            `${description} You can retry Razorpay, scan the UPI QR code below, or switch to Cash on Delivery.`
          );
          setSubmitting(false);
        },
        onDismiss: () => {
          setNotice(
            "Razorpay checkout window was closed before completing payment. You can retry anytime below."
          );
          setSubmitting(false);
        },
      });

      if (!opened) {
        setError(
          "Unable to load Razorpay Checkout script. Please check your connection or use UPI QR below."
        );
        setSubmitting(false);
      }
    } catch {
      setError("Network error while starting Razorpay payment.");
      setSubmitting(false);
    }
  };

  const confirmUpiPayment = async () => {
    const trimmedUtr = utrReference.trim();
    if (!/^[A-Za-z0-9-]{6,36}$/.test(trimmedUtr)) {
      setError(
        "Enter your valid 6–36 character UPI Transaction / UTR reference after scanning & paying."
      );
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/payments/direct/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          mode: "UPI_QR",
          utrReference: trimmedUtr,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Could not verify UPI payment.");
        return;
      }
      finishConfirmation();
    } catch {
      setError("Network error while confirming UPI payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchToCod = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/payments/direct/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          mode: "COD",
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Unable to switch order to COD.");
        return;
      }
      finishConfirmation();
    } catch {
      setError("Network error while switching to Cash on Delivery.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 border border-obsidian bg-canvas p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne">
            Complete Payment · Order {orderNumber}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight tabular-nums text-ink">
            Pay {formatInrFromPaise(amountPaise)}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {razorpayEnabled ? (
            <div className="inline-flex items-center gap-1.5 border border-obsidian bg-obsidian px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Razorpay {razorpayTestMode ? "(Test Mode)" : ""}
            </div>
          ) : null}
          <div className="inline-flex items-center gap-1.5 border border-hairline bg-alabaster px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink">
            <QrCode className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
            UPI QR Code
          </div>
        </div>
      </div>

      {notice ? (
        <div className="border border-champagne/40 bg-alabaster px-4 py-3 text-xs text-ink-secondary">
          {notice}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger"
        >
          {error}
        </div>
      ) : null}

      {razorpayEnabled ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-obsidian/20 bg-alabaster p-4 sm:p-5">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CreditCard className="h-4 w-4 text-champagne" aria-hidden="true" />
              Pay with Razorpay Standard Checkout
              {razorpayTestMode ? (
                <span className="border border-champagne/40 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-champagne">
                  Test Mode
                </span>
              ) : null}
            </p>
            <p className="text-xs text-ink-secondary">
              Supports Cards, UPI, NetBanking &amp; Wallets with instant server-side
              signature verification.
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            isLoading={submitting}
            onClick={payWithRazorpay}
          >
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            Pay {formatInrFromPaise(amountPaise)} via Razorpay
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-sm border border-hairline bg-white p-5 text-center shadow-xs md:col-span-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-champagne">
              Scan &amp; Pay · PhonePe / GPay / Paytm
            </p>
            <p className="mt-1 text-xs font-semibold text-ink">
              {upiQr.payeeName}
            </p>
            <div className="mt-3 w-full rounded-sm border border-obsidian/15 bg-alabaster px-3 py-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Payable Amount (Auto-Locked in QR)
              </p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-ink">
                {formatInrFromPaise(amountPaise)}
              </p>
            </div>

            <div className="mt-3 rounded-sm border border-hairline bg-white p-2.5">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`UPI QR Code to pay ${formatInrFromPaise(amountPaise)} for ${orderNumber}`}
                  className="h-52 w-52 object-contain"
                />
              ) : (
                <div className="flex h-52 w-52 items-center justify-center bg-alabaster text-xs text-ink-muted">
                  Generating UPI QR...
                </div>
              )}
            </div>

            <p className="mt-2.5 text-[11px] font-medium text-ink-muted">
              Order Ref: {orderNumber}
            </p>
            <a
              href={upiQr.upiUrl}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:text-champagne"
            >
              Open UPI App on Phone
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="space-y-4 md:col-span-7">
            <div className="space-y-2 border border-hairline bg-alabaster p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Payee</span>
                <span className="font-semibold text-ink">
                  {upiQr.payeeName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Order Number</span>
                <span className="font-mono font-medium text-ink">
                  {orderNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Amount Payable</span>
                <span className="text-sm font-bold text-ink tabular-nums">
                  {formatInrFromPaise(amountPaise)}
                </span>
              </div>
            </div>

            {!upiQr.isConfiguredVpa ? (
              <p className="text-[11px] text-ink-muted">
                Tip: Store owners can set their exact bank UPI VPA in Admin →
                Store Settings.
              </p>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="upi-utr-input">
                UPI Transaction / UTR Reference *
              </Label>
              <Input
                id="upi-utr-input"
                required
                value={utrReference}
                onChange={(e) => setUtrReference(e.target.value)}
                placeholder="e.g. 432918273645"
                maxLength={36}
              />
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              isLoading={submitting}
              onClick={confirmUpiPayment}
            >
              Submit UPI UTR &amp; Generate Bill
            </Button>
          </div>
        </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-xs">
        <span className="flex items-center gap-1.5 text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-champagne" />
          Upon confirmation, your itemized bill is saved on the server and sent
          to Email &amp; WhatsApp.
        </span>
        {codEligible ? (
          <button
            type="button"
            disabled={submitting}
            onClick={switchToCod}
            className="inline-flex items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-champagne"
          >
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            Switch to Cash on Delivery
          </button>
        ) : null}
      </div>
    </div>
  );
}
