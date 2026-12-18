"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ORDER_TRANSITIONS } from "@/modules/orders/order-state-machine";

interface OrderFulfilmentPanelProps {
  orderId: string;
  currentStatus: OrderStatus;
  paymentStatus?: string;
  initialNotes: string | null;
  refundablePaise?: number;
  shiprocketConfigured?: boolean;
}

export function OrderFulfilmentPanel({
  orderId,
  currentStatus,
  paymentStatus,
  initialNotes,
  refundablePaise = 0,
  shiprocketConfigured = false,
}: OrderFulfilmentPanelProps) {
  const router = useRouter();
  const allowedNext = ORDER_TRANSITIONS[currentStatus];
  const [nextStatus, setNextStatus] = React.useState<OrderStatus>(
    allowedNext[0] ?? currentStatus
  );
  const [internalNotes, setInternalNotes] = React.useState(initialNotes ?? "");
  const [cancelledReason, setCancelledReason] = React.useState("");
  const [courierName, setCourierName] = React.useState("");
  const [awbCode, setAwbCode] = React.useState("");
  const [trackingUrl, setTrackingUrl] = React.useState("");
  const [refundRupees, setRefundRupees] = React.useState(
    refundablePaise > 0 ? String(refundablePaise / 100) : ""
  );
  const [refundReason, setRefundReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          internalNotes,
          cancelledReason:
            nextStatus === "CANCELLED" ? cancelledReason : undefined,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback(json.error?.message ?? "Status update failed.");
        return;
      }
      setFeedback("Order status updated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}/shipments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courierName,
          awbCode,
          trackingUrl,
          markOrderShipped: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback(json.error?.message ?? "Could not create shipment.");
        return;
      }
      setCourierName("");
      setAwbCode("");
      setTrackingUrl("");
      setFeedback("Shipment recorded.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleBookShiprocketShipment = async () => {
    setBusy(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}/shipments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "SHIPROCKET",
          markOrderShipped: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback(
          json.error?.message ?? "Could not book Shiprocket shipment."
        );
        return;
      }
      setFeedback("Shiprocket shipment booked cleanly.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountPaise: refundRupees
            ? Math.round(Number(refundRupees) * 100)
            : undefined,
          reason: refundReason,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback(json.error?.message ?? "Refund request failed.");
        return;
      }
      setRefundReason("");
      setFeedback("Razorpay refund initiated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyManualPayment = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}/verify-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback(json.error?.message ?? "Payment verification failed.");
        return;
      }
      setFeedback("Payment status reconciled cleanly.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className="rounded-md border border-hairline bg-alabaster px-4 py-2.5 text-xs text-ink"
        >
          {feedback}
        </div>
      ) : null}

      {paymentStatus === "AUTHORIZED" || paymentStatus === "COD_PENDING" ? (
        <div className="space-y-3 rounded-md border border-champagne/60 bg-alabaster p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
            Payment Reconciliation ({paymentStatus})
          </h2>
          <p className="text-xs text-ink-secondary">
            {paymentStatus === "AUTHORIZED"
              ? "Confirm after verifying the customer's UPI UTR transaction reference on your bank statement."
              : "Mark Cash on Delivery collected after courier settlement."}
          </p>
          <Button
            type="button"
            size="sm"
            isLoading={busy}
            onClick={handleVerifyManualPayment}
          >
            {paymentStatus === "AUTHORIZED"
              ? "Verify UPI Payment as Captured"
              : "Mark COD Collected"}
          </Button>
        </div>
      ) : null}

      <form
        onSubmit={handleStatusUpdate}
        className="space-y-4 rounded-md border border-hairline bg-canvas p-5"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Order Status &amp; Internal Notes
        </h2>

        <div className="space-y-1.5">
          <Label htmlFor="ord-next-status">Transition Status</Label>
          <select
            id="ord-next-status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
            className="flex h-10 w-full border border-hairline bg-canvas px-3 text-xs"
          >
            <option value={currentStatus}>{currentStatus} (Current)</option>
            {allowedNext.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {nextStatus === "CANCELLED" ? (
          <div className="space-y-1.5">
            <Label htmlFor="ord-cancel-reason">Cancellation Reason</Label>
            <Input
              id="ord-cancel-reason"
              required
              value={cancelledReason}
              onChange={(e) => setCancelledReason(e.target.value)}
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="ord-notes">Internal Notes</Label>
          <Textarea
            id="ord-notes"
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
          />
        </div>

        <Button type="submit" size="sm" isLoading={busy}>
          Save Order Update
        </Button>
      </form>

      <div className="space-y-3 rounded-md border border-hairline bg-canvas p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider">
            Shiprocket Dispatch
          </h2>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
            {shiprocketConfigured ? "API Ready" : "Not Configured"}
          </span>
        </div>
        {shiprocketConfigured ? (
          <>
            <p className="text-xs text-ink-secondary">
              Book an automated adhoc shipment in Shiprocket and mark this order
              as dispatched.
            </p>
            <Button
              type="button"
              size="sm"
              isLoading={busy}
              onClick={handleBookShiprocketShipment}
            >
              Book Shiprocket Shipment
            </Button>
          </>
        ) : (
          <p className="text-xs text-ink-muted">
            Add <code>SHIPROCKET_EMAIL</code> and{" "}
            <code>SHIPROCKET_PASSWORD</code> in <code>.env</code> to enable
            1-click Shiprocket booking, or enter manual courier details below.
          </p>
        )}
      </div>

      <form
        onSubmit={handleCreateShipment}
        className="space-y-4 rounded-md border border-hairline bg-canvas p-5"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Record Manual Dispatch / Shipment
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="ship-courier">Courier Partner</Label>
          <Input
            id="ship-courier"
            required
            placeholder="Delhivery / Blue Dart / DTDC"
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ship-awb">AWB / Tracking Code</Label>
          <Input
            id="ship-awb"
            required
            value={awbCode}
            onChange={(e) => setAwbCode(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ship-url">Tracking URL (Optional)</Label>
          <Input
            id="ship-url"
            type="url"
            value={trackingUrl}
            onChange={(e) => setTrackingUrl(e.target.value)}
          />
        </div>
        <Button type="submit" variant="outline" size="sm" isLoading={busy}>
          Dispatch &amp; Mark Shipped
        </Button>
      </form>

      {refundablePaise > 0 ? (
        <form
          onSubmit={handleRefund}
          className="space-y-4 rounded-md border border-hairline bg-canvas p-5"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-danger">
            Initiate Razorpay Refund
          </h2>
          <div className="space-y-1.5">
            <Label htmlFor="ref-amount">Refund Amount (₹)</Label>
            <Input
              id="ref-amount"
              type="number"
              min={1}
              max={refundablePaise / 100}
              step="0.01"
              required
              value={refundRupees}
              onChange={(e) => setRefundRupees(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-reason">Refund Reason</Label>
            <Input
              id="ref-reason"
              required
              minLength={3}
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="Customer return / partial adjustment"
            />
          </div>
          <Button type="submit" variant="destructive" size="sm" isLoading={busy}>
            Process Gateway Refund
          </Button>
        </form>
      ) : null}
    </div>
  );
}
