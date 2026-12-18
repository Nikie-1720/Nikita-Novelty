import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminPayments } from "@/modules/admin/admin-orders.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requirePagePermission(PERMISSIONS.PAYMENTS_READ, "/admin/payments");
  const result = await listAdminPayments({ limit: 40 });

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Payment &amp; Refund Ledger
        </h1>
        <p className="text-xs text-ink-muted">
          Authoritative gateway records. Manual payment overrides are disabled by
          security policy.
        </p>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-md border border-hairline bg-canvas p-10 text-center text-xs text-ink-secondary">
          No payment records yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Provider</th>
                <th className="p-3.5">Gateway Order ID</th>
                <th className="p-3.5">Gateway Payment ID</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Created (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {result.items.map((pay) => (
                <tr key={pay.id}>
                  <td className="p-3.5 font-semibold">
                    {pay.order.orderNumber}
                  </td>
                  <td className="p-3.5">{pay.provider}</td>
                  <td className="p-3.5 font-mono text-[11px]">
                    {pay.razorpayOrderId ?? "—"}
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">
                    {pay.razorpayPaymentId ?? "—"}
                  </td>
                  <td className="p-3.5 tabular-nums font-medium">
                    {formatInrFromPaise(pay.amountPaise)}
                  </td>
                  <td className="p-3.5">
                    <Badge variant="outline">{pay.status}</Badge>
                  </td>
                  <td className="p-3.5 text-ink-muted">
                    {formatIstDateTime(pay.createdAt)}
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
