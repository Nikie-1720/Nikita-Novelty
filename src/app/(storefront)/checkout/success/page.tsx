import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DirectPaymentPanel } from "@/components/storefront/direct-payment-panel";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { buildWhatsAppClickToChatUrl } from "@/lib/whatsapp-links";
import { getRazorpayCredentials } from "@/integrations/razorpay/razorpay-client";
import { getAuthorizedOrderReceipt } from "@/modules/orders/orders.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Status",
  robots: { index: false, follow: false },
};

interface CheckoutSuccessPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const { order: orderNumber } = await searchParams;
  const order = orderNumber
    ? await getAuthorizedOrderReceipt(orderNumber)
    : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Order Receipt Unavailable
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          Sign in to your account to view your full order history and receipts.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/account/orders">My Orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isPendingPayment = order.status === "PENDING_PAYMENT";
  const rzpConfig = getRazorpayCredentials();
  const latestPaymentFailureNote =
    order.paymentStatus === "FAILED"
      ? (order.payments[0]?.failureDescription ??
        "Previous payment attempt failed. Please retry via Razorpay, pay by UPI QR Code, or switch to COD.")
      : null;
  const codEligible =
    order.codEnabled &&
    (order.codMaxPaise === null || order.totalPaise <= order.codMaxPaise);

  const emailLog =
    order.notifications.find((n) => n.channel === "EMAIL") ?? null;
  const whatsappLog =
    order.notifications.find((n) => n.channel === "WHATSAPP") ?? null;
  const customerPhone = order.address?.phone ?? order.guestPhone ?? "";
  const storeWaTarget =
    order.businessWhatsappNumber ?? (customerPhone || "918452831800");
  const customerWaBillUrl =
    !isPendingPayment && order.whatsappBillText
      ? buildWhatsAppClickToChatUrl({
          businessPhone: storeWaTarget,
          message: order.whatsappBillText,
        })
      : null;
  const recipientEmail =
    order.address?.email ?? order.guestEmail ?? emailLog?.recipient ?? "";
  const customerMailtoUrl =
    !isPendingPayment && recipientEmail && order.whatsappBillText
      ? `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
          `${order.brandName}: PDF Bill INV-${order.orderNumber}`
        )}&body=${encodeURIComponent(
          order.whatsappBillText.replaceAll("*", "")
        )}`
      : null;

  return (
    <div className="mx-auto max-w-[900px] space-y-8 px-4 py-14 sm:px-6 lg:py-20">
      <div className="space-y-4 border border-hairline bg-alabaster p-8">
        <div className="flex items-center gap-3">
          {isPendingPayment ? (
            <Clock className="h-7 w-7 text-warning" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="h-7 w-7 text-success"
              aria-hidden="true"
            />
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
              {isPendingPayment ? "Awaiting Payment" : "Order Confirmed & Bill Ready"}
            </p>
            <h1 className="font-editorial text-3xl font-medium text-ink">
              Order {order.orderNumber}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge>{order.status}</Badge>
          <Badge variant="outline">{order.paymentStatus}</Badge>
          <Badge variant="secondary">{order.paymentMethod}</Badge>
        </div>

        <p className="text-sm text-ink-secondary">
          {isPendingPayment
            ? "Your order and inventory are reserved for 15 minutes. Complete your payment below via Razorpay, UPI QR Code, or switch to Cash on Delivery."
            : "Thank you for your order. Your itemized PDF invoice is ready below and available anytime in My Orders."}
        </p>
        <p className="text-xs text-ink-muted">
          Placed on {formatIstDateTime(order.placedAt)}
        </p>
      </div>

      {isPendingPayment ? (
        <DirectPaymentPanel
          orderNumber={order.orderNumber}
          amountPaise={order.totalPaise}
          initialMode={
            order.paymentMethod === "RAZORPAY"
              ? "RAZORPAY"
              : order.paymentMethod === "CARD"
                ? "CARD"
                : "UPI_QR"
          }
          upiQr={order.upiQr}
          codEligible={codEligible}
          razorpayEnabled={rzpConfig.isConfigured}
          razorpayTestMode={rzpConfig.isTestMode}
          brandName={order.brandName}
          initialMessage={latestPaymentFailureNote}
        />
      ) : (
        <div className="space-y-4 border border-hairline bg-canvas p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-champagne" aria-hidden="true" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                Bill &amp; Multi-Channel Delivery
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a
                  href={order.billUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  View PDF Bill
                </a>
              </Button>
              <Button asChild size="sm">
                <a
                  href={`${order.billUrl}?download=1`}
                  download={`INV-${order.orderNumber}.pdf`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PDF Bill
                </a>
              </Button>
              {customerWaBillUrl ? (
                <Button asChild size="sm" variant="outline">
                  <a
                    href={customerWaBillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle
                      className="h-3.5 w-3.5 text-[#25D366]"
                      aria-hidden="true"
                    />
                    Send Bill on WhatsApp
                  </a>
                </Button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="border border-hairline bg-alabaster p-3.5 space-y-1">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <FileText className="h-3.5 w-3.5 text-champagne" />
                PDF Invoice Ready
              </p>
              <p className="text-ink-secondary">
                Use &ldquo;Download PDF Bill&rdquo; above to save invoice{" "}
                <span className="font-semibold text-ink">
                  INV-{order.orderNumber}.pdf
                </span>{" "}
                directly to your device.
              </p>
            </div>
            <div className="border border-hairline bg-alabaster p-3.5 space-y-1.5">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <Mail className="h-3.5 w-3.5 text-champagne" />
                Client Email Bill
              </p>
              <p className="text-ink-secondary">
                {emailLog?.status === "SENT"
                  ? `Sent with PDF attachment to ${emailLog.recipient}`
                  : `Order bill prepared for ${recipientEmail || "your account email"}.`}
              </p>
              {emailLog?.status !== "SENT" && customerMailtoUrl ? (
                <a
                  href={customerMailtoUrl}
                  className="inline-block font-semibold text-ink underline underline-offset-4 hover:text-champagne"
                >
                  Open in Email App →
                </a>
              ) : null}
            </div>
            <div className="border border-hairline bg-alabaster p-3.5 space-y-1.5">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                WhatsApp Order &amp; Bill
              </p>
              <p className="text-ink-secondary">
                {whatsappLog?.status === "SENT"
                  ? `Dispatched on WhatsApp for +${whatsappLog.recipient}`
                  : customerPhone
                    ? `Itemized bill prepared for ${customerPhone} — click "Send Bill on WhatsApp" above to share directly on WhatsApp.`
                    : `Click "Send Bill on WhatsApp" above to share order ${order.orderNumber} directly with ${order.brandName}.`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 space-y-4 border border-hairline bg-canvas p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
          Order Summary
        </h2>
        <div className="divide-y divide-hairline">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3 text-sm"
            >
              <div>
                <p className="font-medium text-ink">
                  {item.productNameSnapshot}
                </p>
                <p className="text-xs text-ink-muted">
                  {item.variantTitleSnapshot} × {item.quantity}
                </p>
              </div>
              <p className="tabular-nums font-medium text-ink">
                {formatInrFromPaise(item.lineTotalPaise)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 border-t border-hairline pt-4 text-sm">
          <div className="flex justify-between text-ink-secondary">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatInrFromPaise(order.subtotalPaise)}
            </span>
          </div>
          {order.discountPaise > 0 ? (
            <div className="flex justify-between text-success">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatInrFromPaise(order.discountPaise)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between text-ink-secondary">
            <span>Shipping</span>
            <span className="tabular-nums">
              {order.shippingPaise === 0
                ? "Free"
                : formatInrFromPaise(order.shippingPaise)}
            </span>
          </div>
          <div className="flex justify-between border-t border-hairline pt-2 font-semibold text-ink">
            <span>Total</span>
            <span className="tabular-nums">
              {formatInrFromPaise(order.totalPaise)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/shop">Continue Shopping</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/account/orders">View My Orders</Link>
        </Button>
      </div>
    </div>
  );
}
