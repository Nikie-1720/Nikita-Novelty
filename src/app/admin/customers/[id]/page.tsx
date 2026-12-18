import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { getAdminCustomerById } from "@/modules/admin/admin-operations.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requirePagePermission(PERMISSIONS.CUSTOMERS_READ, `/admin/customers/${id}`);

  const customer = await getAdminCustomerById(id).catch(() => null);
  if (!customer) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to Customers
      </Link>

      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          {customer.user.name}
        </h1>
        <p className="text-xs text-ink-muted">
          {customer.user.email} · {customer.phone ?? "No phone"} ·{" "}
          {customer.totalOrders} orders ·{" "}
          {formatInrFromPaise(customer.totalSpentPaise)} spent
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-hairline bg-canvas p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider">
            Saved Addresses
          </h2>
          {customer.addresses.length === 0 ? (
            <p className="text-xs text-ink-secondary">No saved addresses.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {customer.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-hairline bg-alabaster p-3"
                >
                  <p className="font-semibold">
                    {addr.label} — {addr.recipientName}
                  </p>
                  <p>{addr.line1}</p>
                  <p>
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-md border border-hairline bg-canvas p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider">
            Recent Orders
          </h2>
          {customer.orders.length === 0 ? (
            <p className="text-xs text-ink-secondary">No orders yet.</p>
          ) : (
            <div className="divide-y divide-hairline text-xs">
              {customer.orders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${ord.id}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      {ord.orderNumber}
                    </Link>
                    <p className="text-ink-muted">
                      {formatIstDate(ord.placedAt)} · {ord.status}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium">
                    {formatInrFromPaise(ord.totalPaise)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
