"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useIsHydrated } from "@/lib/use-is-hydrated";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DirectPaymentPanel,
  type UpiQrDetails,
} from "@/components/storefront/direct-payment-panel";
import { buildUpiPaymentUri } from "@/lib/upi";
import { formatInrFromPaise } from "@/lib/money";
import { openRazorpayStandardCheckout } from "@/lib/razorpay-browser";
import type { HydratedCart } from "@/modules/cart/cart.service";
import type { SavedAddressDto } from "@/components/account/addresses-manager";

interface CheckoutFormProps {
  cart: HydratedCart;
  customer: {
    name: string;
    email: string;
    phone: string;
    whatsappOptIn: boolean;
  } | null;
  addresses: SavedAddressDto[];
  codEnabled: boolean;
  codMaxPaise: number | null;
  upiConfig: {
    upiId: string;
    payeeName: string;
    isConfiguredVpa: boolean;
  };
  razorpayEnabled?: boolean;
  razorpayTestMode?: boolean;
}

export function CheckoutForm({
  cart,
  customer,
  addresses,
  codEnabled,
  codMaxPaise,
  upiConfig,
  razorpayEnabled = false,
  razorpayTestMode = false,
}: CheckoutFormProps) {
  const router = useRouter();
  const defaultAddr =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;

  const [recipientName, setRecipientName] = React.useState(
    defaultAddr?.recipientName ?? customer?.name ?? ""
  );
  const [email, setEmail] = React.useState(customer?.email ?? "");
  const [phone, setPhone] = React.useState(
    defaultAddr?.phone ?? customer?.phone ?? ""
  );
  const [line1, setLine1] = React.useState(defaultAddr?.line1 ?? "");
  const [line2, setLine2] = React.useState(defaultAddr?.line2 ?? "");
  const [landmark, setLandmark] = React.useState(defaultAddr?.landmark ?? "");
  const [city, setCity] = React.useState(defaultAddr?.city ?? "");
  const [state, setState] = React.useState(defaultAddr?.state ?? "");
  const [pincode, setPincode] = React.useState(defaultAddr?.pincode ?? "");
  const [customerNotes, setCustomerNotes] = React.useState("");
  const [whatsappOptIn, setWhatsappOptIn] = React.useState(
    customer?.whatsappOptIn ?? true
  );
  const [paymentMethod, setPaymentMethod] = React.useState<
    "RAZORPAY" | "UPI_QR" | "COD"
  >(razorpayEnabled ? "RAZORPAY" : "UPI_QR");
  const [pendingPayment, setPendingPayment] = React.useState<{
    orderNumber: string;
    amountPaise: number;
    initialMode: "UPI_QR" | "RAZORPAY";
    upiQr: UpiQrDetails;
    initialMessage?: string | null;
  } | null>(null);
  const [shippingPaise, setShippingPaise] = React.useState(
    cart.estimatedShippingPaise
  );
  const [pincodeStatus, setPincodeStatus] = React.useState<string | null>(null);
  const hydrated = useIsHydrated();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const codEligible =
    codEnabled &&
    (codMaxPaise === null ||
      cart.subtotalPaise - cart.discountPaise + shippingPaise <= codMaxPaise);

  const totalPaise =
    Math.max(0, cart.subtotalPaise - cart.discountPaise) + shippingPaise;

  const applySavedAddress = (addr: SavedAddressDto) => {
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? "");
    setLandmark(addr.landmark ?? "");
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
  };

  const checkPincode = async () => {
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPincodeStatus("Enter a valid 6-digit Indian pincode.");
      return;
    }
    const netSubtotal = Math.max(0, cart.subtotalPaise - cart.discountPaise);
    const res = await fetch(
      `/api/v1/shipping/check-pincode?pincode=${encodeURIComponent(
        pincode.trim()
      )}&subtotalPaise=${netSubtotal}`
    ).catch(() => null);
    if (!res || !res.ok) {
      setPincodeStatus("Could not validate pincode right now.");
      return;
    }
    const json = (await res.json()) as {
      success: boolean;
      data?: { serviceable: boolean; shippingPaise: number };
    };
    if (json.success && json.data) {
      setShippingPaise(json.data.shippingPaise);
      setPincodeStatus(
        json.data.serviceable
          ? `Delivery available to ${pincode.trim()} (${
              json.data.shippingPaise === 0
                ? "Free shipping"
                : formatInrFromPaise(json.data.shippingPaise)
            }).`
          : "This pincode is currently not serviceable."
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    let modalActive = false;

    try {
      const res = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          email,
          phone,
          line1,
          line2,
          landmark,
          city,
          state,
          pincode,
          customerNotes,
          paymentMethod,
          whatsappOptIn,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: {
          orderNumber: string;
          paymentMethod: string;
          totalPaise: number;
          razorpay: {
            keyId: string;
            razorpayOrderId: string;
            amountPaise: number;
            currency: string;
          } | null;
          upiQr: UpiQrDetails | null;
        };
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data) {
        setError(json.error?.message ?? "Unable to complete checkout.");
        return;
      }

      const {
        orderNumber,
        upiQr,
        razorpay,
        totalPaise: serverTotal,
      } = json.data;
      const resolvedUpiQr: UpiQrDetails = upiQr ?? {
        ...upiConfig,
        upiUrl: buildUpiPaymentUri({
          upiId: upiConfig.upiId,
          payeeName: upiConfig.payeeName,
          amountPaise: serverTotal ?? totalPaise,
          orderNumber,
        }),
      };

      if (paymentMethod === "RAZORPAY") {
        if (!razorpay) {
          setPendingPayment({
            orderNumber,
            amountPaise: serverTotal ?? totalPaise,
            initialMode: "UPI_QR",
            upiQr: resolvedUpiQr,
            initialMessage:
              "Razorpay online gateway is currently unavailable. Complete payment via UPI QR Code below or switch to COD.",
          });
          return;
        }

        const { opened } = await openRazorpayStandardCheckout({
          keyId: razorpay.keyId,
          razorpayOrderId: razorpay.razorpayOrderId,
          amountPaise: razorpay.amountPaise,
          currency: razorpay.currency,
          brandName: "Nikita Novelty",
          orderNumber,
          prefill: {
            name: recipientName.trim(),
            email: email.trim(),
            contact: phone.trim(),
          },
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
                setSubmitting(false);
                setPendingPayment({
                  orderNumber,
                  amountPaise: serverTotal ?? totalPaise,
                  initialMode: "RAZORPAY",
                  upiQr: resolvedUpiQr,
                  initialMessage:
                    verifyJson.error?.message ??
                    "Signature verification failed. Your order is saved—please retry Razorpay or use UPI QR below.",
                });
                return;
              }
              router.push(
                `/checkout/success?order=${encodeURIComponent(orderNumber)}&paid=1`
              );
            } catch {
              setSubmitting(false);
              setPendingPayment({
                orderNumber,
                amountPaise: serverTotal ?? totalPaise,
                initialMode: "RAZORPAY",
                upiQr: resolvedUpiQr,
                initialMessage:
                  "Network error while verifying payment. Please retry below.",
              });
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
                  payload.error?.metadata?.order_id ?? razorpay.razorpayOrderId,
                razorpay_payment_id: payload.error?.metadata?.payment_id,
                code,
                description,
              }),
            }).catch(() => null);
            setSubmitting(false);
            setPendingPayment({
              orderNumber,
              amountPaise: serverTotal ?? totalPaise,
              initialMode: "RAZORPAY",
              upiQr: resolvedUpiQr,
              initialMessage: `${description} Please retry Razorpay, scan the UPI QR code below, or switch to COD.`,
            });
          },
          onDismiss: () => {
            setSubmitting(false);
            setPendingPayment({
              orderNumber,
              amountPaise: serverTotal ?? totalPaise,
              initialMode: "RAZORPAY",
              upiQr: resolvedUpiQr,
              initialMessage:
                "Razorpay checkout was closed before completing payment. Your inventory is reserved for 15 minutes — retry Razorpay, pay by UPI QR, or switch to COD below.",
            });
          },
        });

        if (opened) {
          modalActive = true;
          return;
        }

        setPendingPayment({
          orderNumber,
          amountPaise: serverTotal ?? totalPaise,
          initialMode: "RAZORPAY",
          upiQr: resolvedUpiQr,
          initialMessage:
            "Unable to open the Razorpay popup right now. Click 'Pay via Razorpay' below or scan the UPI QR code.",
        });
        return;
      }

      if (paymentMethod === "UPI_QR") {
        setPendingPayment({
          orderNumber,
          amountPaise: serverTotal ?? totalPaise,
          initialMode: "UPI_QR",
          upiQr: resolvedUpiQr,
        });
        return;
      }

      modalActive = true;
      router.push(
        `/checkout/success?order=${encodeURIComponent(orderNumber)}`
      );
    } catch {
      modalActive = false;
      setError("Network error during checkout. Please try again.");
    } finally {
      if (!modalActive) {
        setSubmitting(false);
      }
    }
  };

  if (pendingPayment) {
    return (
      <div className="mx-auto max-w-[920px] space-y-6">
        <div className="border border-hairline bg-alabaster p-5 text-sm text-ink-secondary">
          Inventory for <strong className="text-ink">{pendingPayment.orderNumber}</strong> is reserved for 15 minutes. Complete your payment below — your bill will automatically be saved on the server and sent to <strong className="text-ink">{email}</strong> and WhatsApp <strong className="text-ink">{phone}</strong>.
        </div>
        <DirectPaymentPanel
          orderNumber={pendingPayment.orderNumber}
          amountPaise={pendingPayment.amountPaise}
          initialMode={pendingPayment.initialMode}
          upiQr={pendingPayment.upiQr}
          codEligible={codEligible}
          razorpayEnabled={razorpayEnabled}
          razorpayTestMode={razorpayTestMode}
          initialMessage={pendingPayment.initialMessage ?? null}
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-10 lg:grid-cols-12"
    >
      <div className="space-y-8 lg:col-span-7">
        {/* Saved Addresses Picker */}
        {addresses.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Saved Addresses
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => applySavedAddress(addr)}
                  className="flex flex-col items-start gap-1 border border-hairline bg-alabaster p-4 text-left text-xs transition-colors hover:border-obsidian"
                >
                  <span className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.1em] text-ink">
                    <MapPin className="h-3.5 w-3.5 text-champagne" />
                    {addr.label}
                  </span>
                  <span className="font-medium text-ink">
                    {addr.recipientName}
                  </span>
                  <span className="text-ink-secondary">
                    {addr.line1}, {addr.city} — {addr.pincode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Contact & Shipping Address */}
        <div className="space-y-5 border border-hairline bg-canvas p-6 sm:p-8">
          <h2 className="border-b border-hairline pb-4 font-editorial text-2xl font-medium text-ink">
            Delivery Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="co-name">Recipient Full Name</Label>
              <Input
                id="co-name"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-phone">Mobile Number</Label>
              <Input
                id="co-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXXXXXXX"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="co-email">Email for Order Receipt</Label>
            <Input
              id="co-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="co-line1">Address Line 1</Label>
            <Input
              id="co-line1"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="House / Flat / Building / Street"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="co-line2">Address Line 2 (Optional)</Label>
              <Input
                id="co-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                placeholder="Area / Locality"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-landmark">Landmark (Optional)</Label>
              <Input
                id="co-landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="co-city">City</Label>
              <Input
                id="co-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-state">State</Label>
              <Input
                id="co-state"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-pincode">Delivery Pincode</Label>
              <div className="flex gap-2">
                <Input
                  id="co-pincode"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400001"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={checkPincode}
                >
                  Check
                </Button>
              </div>
            </div>
          </div>

          {pincodeStatus ? (
            <p className="text-xs text-ink-secondary">{pincodeStatus}</p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="co-notes">Gift / Delivery Notes (Optional)</Label>
            <Textarea
              id="co-notes"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Optional delivery or packaging instructions"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={whatsappOptIn}
              onChange={(e) => setWhatsappOptIn(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-obsidian"
            />
            <span>Send order bill &amp; shipment updates on WhatsApp &amp; Email</span>
          </label>
        </div>

        {/* Payment Method */}
        <div className="space-y-4 border border-hairline bg-canvas p-6 sm:p-8">
          <h2 className="border-b border-hairline pb-4 font-editorial text-2xl font-medium text-ink">
            Payment Method
          </h2>

          {razorpayEnabled ? (
            <label
              className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                paymentMethod === "RAZORPAY"
                  ? "border-obsidian bg-alabaster"
                  : "border-hairline bg-canvas hover:border-obsidian/40"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="RAZORPAY"
                checked={paymentMethod === "RAZORPAY"}
                onChange={() => setPaymentMethod("RAZORPAY")}
                className="mt-1 accent-obsidian"
              />
              <div className="flex-1 space-y-1 text-sm">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                  <CreditCard
                    className="h-4 w-4 text-champagne"
                    aria-hidden="true"
                  />
                  Razorpay Online Payment (Cards, UPI, NetBanking)
                  {razorpayTestMode ? (
                    <span className="border border-champagne/40 bg-alabaster px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-champagne">
                      Test Mode
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-ink-secondary">
                  Pay securely via Razorpay Standard Checkout with instant
                  server-side signature verification.
                </p>
              </div>
            </label>
          ) : null}

          <label
            className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
              paymentMethod === "UPI_QR"
                ? "border-obsidian bg-alabaster"
                : "border-hairline bg-canvas hover:border-obsidian/40"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value="UPI_QR"
              checked={paymentMethod === "UPI_QR"}
              onChange={() => setPaymentMethod("UPI_QR")}
              className="mt-1 accent-obsidian"
            />
            <div className="flex-1 space-y-1 text-sm">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <QrCode className="h-4 w-4 text-champagne" aria-hidden="true" />
                UPI QR Code (GPay, PhonePe, Paytm, BHIM)
              </p>
              <p className="text-xs text-ink-secondary">
                Displays a dynamic INR QR code in the next step so you can scan
                and pay immediately.
              </p>
            </div>
          </label>

          {codEligible ? (
            <label
              className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                paymentMethod === "COD"
                  ? "border-obsidian bg-alabaster"
                  : "border-hairline bg-canvas hover:border-obsidian/40"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
                className="mt-1 accent-obsidian"
              />
              <div className="flex-1 space-y-1 text-sm">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Truck className="h-4 w-4 text-champagne" aria-hidden="true" />
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-ink-secondary">
                  Pay in cash or UPI upon delivery at your doorstep.
                </p>
              </div>
            </label>
          ) : null}
        </div>
      </div>

      {/* Order Summary */}
      <aside className="space-y-6 border border-hairline bg-alabaster p-6 lg:col-span-5 lg:self-start">
        <h2 className="border-b border-hairline pb-4 font-editorial text-2xl font-medium text-ink">
          Order Summary
        </h2>

        <div className="divide-y divide-hairline">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-ink">{item.productName}</p>
                <p className="text-xs text-ink-muted">
                  {item.variantTitle} × {item.quantity}
                </p>
              </div>
              <p className="tabular-nums font-medium text-ink">
                {formatInrFromPaise(item.lineTotalPaise)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 border-t border-hairline pt-4 text-sm">
          <div className="flex justify-between text-ink-secondary">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatInrFromPaise(cart.subtotalPaise)}
            </span>
          </div>
          {cart.discountPaise > 0 ? (
            <div className="flex justify-between text-success">
              <span>Discount ({cart.couponCode})</span>
              <span className="tabular-nums">
                -{formatInrFromPaise(cart.discountPaise)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between text-ink-secondary">
            <span>Shipping</span>
            <span className="tabular-nums">
              {shippingPaise === 0 ? "Free" : formatInrFromPaise(shippingPaise)}
            </span>
          </div>
          <div className="flex justify-between border-t border-hairline pt-3 text-base font-semibold text-ink">
            <span>Payable Total (INR)</span>
            <span className="tabular-nums">
              {formatInrFromPaise(totalPaise)}
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger"
          >
            {error}
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={submitting}
          disabled={!hydrated || cart.hasOutOfStockItems}
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          {submitting
            ? paymentMethod === "RAZORPAY"
              ? "Opening Razorpay Checkout..."
              : "Reserving Inventory..."
            : paymentMethod === "COD"
              ? "Confirm Cash on Delivery Order"
              : paymentMethod === "RAZORPAY"
                ? `Pay ${formatInrFromPaise(totalPaise)} with Razorpay`
                : "Show UPI QR Code & Pay"}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-champagne" />
          Inventory reserved transactionally for 15 minutes at checkout
        </p>
      </aside>
    </form>
  );
}
