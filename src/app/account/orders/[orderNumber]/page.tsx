import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, MessageCircle } from "lucide-react";
import { requirePageSession } from "@/modules/auth/rbac";
import { getCustomerOrderByNumber } from "@/modules/customers/customers.service";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import { buildWhatsAppClickToChatUrl } from "@/lib/whatsapp-links";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isCustomerCancellable } from "@/modules/orders/order-state-machine";
import { CancelOrderButton } from "@/components/account/cancel-order-button";

export const dynamic = "force-dynamic";

interface OrderDetailPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function AccountOrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const session = await requirePageSession("/account/orders");
  const { orderNumber } = await params;

  let order;
  try {
    order = await getCustomerOrderByNumber(session.userId, orderNumber);
  } catch {
    notFound();
  }
  const { config } = await getStorefrontConfig();
  const supportWaUrl = config.whatsappNumber
    ? buildWhatsAppClickToChatUrl({
        businessPhone: config.whatsappNumber,
        message: `Hello ${config.brandName}, regarding my order ${order.orderNumber} (${order.status}, Total ${formatInrFromPaise(order.totalPaise)}):`,
      })
    : null;

  return (
    <div className="space-y-8">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl font-medium text-ink">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-ink-muted">
            Placed on {formatIstDateTime(order.placedAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge>{order.status}</Badge>
          <Badge variant="champagne">{order.paymentStatus}</Badge>
          <Button asChild size="sm" variant="outline">
            <a href={`/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill?download=1`}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              PDF Bill
            </a>
          </Button>
          {supportWaUrl ? (
            <Button asChild size="sm" variant="outline">
              <a href={supportWaUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                Order Support on WhatsApp
              </a>
            </Button>
          ) : null}
          {isCustomerCancellable(order.status) ? (
            <CancelOrderButton orderNumber={order.orderNumber} />
          ) : null}
        </div>
      </div>

      {/* Items */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
          Items Ordered
        </h2>
        <div className="divide-y divide-hairline border border-hairline">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 p-4 text-sm"
            >
              <div>
                <p className="font-medium text-ink">
                  {item.productNameSnapshot}
                </p>
                <p className="text-xs text-ink-muted">
                  {item.variantTitleSnapshot} · SKU: {item.skuSnapshot} · Qty:{" "}
                  {item.quantity}
                </p>
              </div>
              <p className="tabular-nums font-semibold text-ink">
                {formatInrFromPaise(item.lineTotalPaise)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary & Shipping Address */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {order.address ? (
          <div className="space-y-2 border border-hairline bg-alabaster p-5 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              Shipping Address
            </h2>
            <p className="font-medium text-ink">
              {order.address.recipientName}
            </p>
            <p className="text-ink-secondary">{order.address.line1}</p>
            {order.address.line2 ? (
              <p className="text-ink-secondary">{order.address.line2}</p>
            ) : null}
            <p className="text-ink-secondary">
              {order.address.city}, {order.address.state} —{" "}
              {order.address.pincode}
            </p>
            <p className="text-xs text-ink-muted">
              Phone: {order.address.phone}
            </p>
          </div>
        ) : null}

        <div className="space-y-2 border border-hairline bg-alabaster p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            Payment Summary
          </h2>
          <div className="flex justify-between text-ink-secondary">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatInrFromPaise(order.subtotalPaise)}
            </span>
          </div>
          {order.discountPaise > 0 ? (
            <div className="flex justify-between text-success">
              <span>Discount ({order.couponCode})</span>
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
            <span>Total Paid / Due</span>
            <span className="tabular-nums">
              {formatInrFromPaise(order.totalPaise)}
            </span>
          </div>
        </div>
      </div>

      {/* Shipment Tracking */}
      {order.shipments.length > 0 ? (
        <div className="space-y-3 border border-hairline p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            Shipment Tracking
          </h2>
          {order.shipments.map((shipment) => (
            <div key={shipment.id} className="space-y-2 text-sm">
              <p className="text-ink">
                Courier: <strong>{shipment.courierName ?? "Standard"}</strong>{" "}
                {shipment.awbCode ? `· AWB: ${shipment.awbCode}` : ""} · Status:{" "}
                <Badge variant="secondary">{shipment.status}</Badge>
              </p>
              {shipment.trackingUrl ? (
                <a
                  href={shipment.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-semibold uppercase tracking-[0.1em] underline underline-offset-4"
                >
                  Open Carrier Tracking
                </a>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
