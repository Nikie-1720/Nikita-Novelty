import Link from "next/link";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminOrders } from "@/modules/admin/admin-orders.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requirePagePermission(PERMISSIONS.ORDERS_READ, "/admin/orders");
  const result = await listAdminOrders({ limit: 40 });

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Orders</h1>
        <p className="text-xs text-ink-muted">
          Review orders, payment statuses, and fulfilment queues.
        </p>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-md border border-hairline bg-canvas p-10 text-center text-xs text-ink-secondary">
          No customer orders recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Recipient</th>
                <th className="p-3.5">Items</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Fulfilment</th>
                <th className="p-3.5">Placed (IST)</th>
                <th className="p-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {result.items.map((ord) => (
                <tr key={ord.id}>
                  <td className="p-3.5 font-semibold">{ord.orderNumber}</td>
                  <td className="p-3.5">
                    {ord.address?.recipientName ?? ord.guestEmail ?? "Customer"}
                    {ord.address ? ` (${ord.address.pincode})` : ""}
                  </td>
                  <td className="p-3.5 tabular-nums">{ord._count.items}</td>
                  <td className="p-3.5 tabular-nums font-medium">
                    {formatInrFromPaise(ord.totalPaise)}
                  </td>
                  <td className="p-3.5">
                    <Badge variant="outline">{ord.paymentStatus}</Badge>
                  </td>
                  <td className="p-3.5">
                    <Badge variant="secondary">{ord.status}</Badge>
                  </td>
                  <td className="p-3.5 text-ink-muted">
                    {formatIstDateTime(ord.placedAt)}
                  </td>
                  <td className="p-3.5 text-right">
                    <Link
                      href={`/admin/orders/${ord.id}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
