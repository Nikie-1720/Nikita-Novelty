import Link from "next/link";
import { requirePageSession } from "@/modules/auth/rbac";
import { listCustomerOrders } from "@/modules/customers/customers.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDate } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const session = await requirePageSession("/account/orders");
  const orders = await listCustomerOrders(session.userId);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-hairline pb-5">
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Order History
        </h1>
        <p className="text-sm text-ink-secondary">
          Track shipments, review payment receipts, and inspect past orders.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="border border-hairline bg-alabaster p-12 text-center">
          <p className="font-editorial text-2xl font-medium text-ink">
            No orders placed yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            When you place an order, your confirmation and live tracking will
            appear here.
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/shop">Start Shopping</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 border border-hairline bg-canvas p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-ink">
                    {order.orderNumber}
                  </span>
                  <Badge variant="secondary">{order.status}</Badge>
                  <Badge variant="outline">{order.paymentStatus}</Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  Placed on {formatIstDate(order.placedAt)} ·{" "}
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="tabular-nums text-base font-semibold text-ink">
                  {formatInrFromPaise(order.totalPaise)}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/account/orders/${order.orderNumber}`}>
                    View Details
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
