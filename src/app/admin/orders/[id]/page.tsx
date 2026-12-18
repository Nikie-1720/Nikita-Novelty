import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { getAdminOrderById } from "@/modules/admin/admin-orders.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";
import { OrderFulfilmentPanel } from "@/components/admin/order-fulfilment-panel";
import { buildWhatsAppClickToChatUrl } from "@/lib/whatsapp-links";
import { saveOrderBillOnServer } from "@/modules/orders/bill.service";
import { isShiprocketConfigured } from "@/integrations/shiprocket/shiprocket-client";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requirePagePermission(PERMISSIONS.ORDERS_READ, `/admin/orders/${id}`);

  const order = await getAdminOrderById(id).catch(() => null);
  if (!order) {
    notFound();
  }

  const billSnapshot =
    order.status !== "PENDING_PAYMENT"
      ? await saveOrderBillOnServer(order.id, "id").catch(() => null)
      : null;

  const capturedRzpPayment = order.payments.find(
    (p) =>
      p.provider === "RAZORPAY" &&
      (p.status === "CAPTURED" || p.status === "PARTIALLY_REFUNDED")
  );
  const refundedSoFar = capturedRzpPayment
    ? capturedRzpPayment.refunds
        .filter((r) => r.status !== "FAILED")
        .reduce((sum, r) => sum + r.amountPaise, 0)
    : 0;
  const refundablePaise = capturedRzpPayment
    ? Math.max(0, capturedRzpPayment.amountPaise - refundedSoFar)
    : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-ink">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-ink-muted">
            Placed {formatIstDateTime(order.placedAt)}
          </p>
          {billSnapshot ? (
            <p className="mt-1 font-mono text-[11px] text-ink-muted">
              Server Bill Archive: {billSnapshot.relativePath}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded border border-hairline px-3 py-1 text-xs font-semibold text-ink hover:border-obsidian"
          >
            View PDF Bill
          </a>
          <a
            href={`/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill?download=1`}
            className="inline-flex items-center rounded border border-obsidian bg-obsidian px-3 py-1 text-xs font-semibold text-white hover:bg-champagne hover:border-champagne"
          >
            Download PDF
          </a>
          <Badge>{order.status}</Badge>
          <Badge variant="outline">{order.paymentStatus}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-md border border-hairline bg-canvas p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider">
              Items
            </h2>
            <div className="divide-y divide-hairline text-xs">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-medium">{item.productNameSnapshot}</p>
                    <p className="text-ink-muted">
                      {item.variantTitleSnapshot} · {item.skuSnapshot} ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="tabular-nums font-semibold">
                    {formatInrFromPaise(item.lineTotalPaise)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1 border-t border-hairline pt-3 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatInrFromPaise(order.subtotalPaise)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span className="tabular-nums">
                  -{formatInrFromPaise(order.discountPaise)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {formatInrFromPaise(order.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Final Total</span>
                <span className="tabular-nums">
                  {formatInrFromPaise(order.totalPaise)}
                </span>
              </div>
            </div>
          </div>

          {order.address ? (
            <div className="rounded-md border border-hairline bg-canvas p-5 text-xs">
              <h2 className="mb-2 font-semibold uppercase tracking-wider">
                Shipping Destination
              </h2>
              <p className="font-medium">{order.address.recipientName}</p>
              <p>{order.address.line1}</p>
              <p>
                {order.address.city}, {order.address.state} —{" "}
                {order.address.pincode}
              </p>
              <p className="text-ink-muted">
                Phone: {order.address.phone} · Email: {order.address.email}
              </p>
              {(() => {
                const customerWaUrl = buildWhatsAppClickToChatUrl({
                  businessPhone: order.address.phone,
                  message:
                    billSnapshot?.whatsappText ??
                    `Hello ${order.address.recipientName}, update regarding your order ${order.orderNumber} (${order.status}): `,
                });
                return customerWaUrl ? (
                  <a
                    href={customerWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center rounded border border-obsidian bg-obsidian px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-obsidian/90"
                  >
                    {billSnapshot
                      ? "Send Full Bill on WhatsApp"
                      : "Message Customer on WhatsApp"}
                  </a>
                ) : null;
              })()}
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-5">
          <OrderFulfilmentPanel
            orderId={order.id}
            currentStatus={order.status}
            paymentStatus={order.paymentStatus}
            initialNotes={order.internalNotes}
            refundablePaise={refundablePaise}
            shiprocketConfigured={isShiprocketConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
