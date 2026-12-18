import Link from "next/link";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePagePermission } from "@/modules/auth/rbac";
import { getAdminAnalyticsOverview } from "@/modules/analytics/analytics.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requirePagePermission(PERMISSIONS.ANALYTICS_READ, "/admin");
  const data = await getAdminAnalyticsOverview();
  const maxDailyRev = Math.max(
    1,
    ...data.dailySales.map((d) => d.revenuePaise)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
            Business Control Centre
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Operations &amp; Revenue Overview
          </h1>
        </div>
        <p className="text-xs text-ink-muted">
          Live metrics computed from PostgreSQL (Timezone: Asia/Kolkata)
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-md border border-hairline bg-canvas p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Total Revenue
          </p>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-ink">
            {formatInrFromPaise(data.totalRevenuePaise)}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Today&apos;s Revenue
          </p>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-ink">
            {formatInrFromPaise(data.todayRevenuePaise)}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Monthly Revenue
          </p>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-ink">
            {formatInrFromPaise(data.monthlyRevenuePaise)}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Total Customers
          </p>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-ink">
            {data.totalCustomers}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-md border border-hairline bg-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Total Orders
          </p>
          <p className="mt-1 tabular-nums text-xl font-semibold">
            {data.totalOrders}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Pending / Processing
          </p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-warning">
            {data.pendingOrders}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Delivered
          </p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-success">
            {data.completedOrders}
          </p>
        </div>
        <div className="rounded-md border border-hairline bg-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Cancelled
          </p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-danger">
            {data.cancelledOrders}
          </p>
        </div>
      </div>

      {/* 14-Day Sales Bar Chart */}
      <section className="rounded-md border border-hairline bg-canvas p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink">
          14-Day Revenue Trend (INR)
        </h2>
        <div className="flex h-40 items-end gap-2">
          {data.dailySales.map((day) => {
            const pct = Math.max(
              day.revenuePaise > 0 ? 8 : 2,
              Math.round((day.revenuePaise / maxDailyRev) * 100)
            );
            return (
              <div
                key={day.date}
                className="flex flex-1 flex-col items-center gap-1.5"
                title={`${day.date}: ${formatInrFromPaise(day.revenuePaise)}`}
              >
                <div className="flex w-full flex-1 items-end">
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full rounded-t-sm bg-obsidian/85 transition-all hover:bg-champagne"
                  />
                </div>
                <span className="text-[10px] text-ink-muted">
                  {day.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low Stock */}
        <section className="rounded-md border border-hairline bg-canvas p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
              Low-Stock Alerts
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium underline underline-offset-4"
            >
              Manage Stock
            </Link>
          </div>
          {data.lowStockItems.length === 0 ? (
            <p className="text-xs text-ink-secondary">
              No low-stock variants right now.
            </p>
          ) : (
            <div className="divide-y divide-hairline text-xs">
              {data.lowStockItems.map((item) => (
                <div
                  key={item.inventoryId}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-medium text-ink">{item.productName}</p>
                    <p className="text-ink-muted">
                      {item.variantTitle} · {item.sku}
                    </p>
                  </div>
                  <Badge variant={item.available === 0 ? "danger" : "warning"}>
                    {item.available} avail
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Best Selling */}
        <section className="rounded-md border border-hairline bg-canvas p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink">
            Best-Selling Products
          </h2>
          {data.bestSellingProducts.length === 0 ? (
            <p className="text-xs text-ink-secondary">
              Sales rankings appear once orders are recorded.
            </p>
          ) : (
            <div className="divide-y divide-hairline text-xs">
              {data.bestSellingProducts.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between py-2.5"
                >
                  <p className="font-medium text-ink">{item.name}</p>
                  <p className="tabular-nums text-ink-secondary">
                    {item.unitsSold} sold ·{" "}
                    {formatInrFromPaise(item.revenuePaise)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Transactions */}
      <section className="rounded-md border border-hairline bg-canvas p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
            Recent Payment Events
          </h2>
          <Link
            href="/admin/payments"
            className="text-xs font-medium underline underline-offset-4"
          >
            View All
          </Link>
        </div>
        {data.recentPayments.length === 0 ? (
          <p className="text-xs text-ink-secondary">
            No payment records yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hairline text-ink-muted">
                <tr>
                  <th className="pb-2">Order</th>
                  <th className="pb-2">Provider</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Amount</th>
                  <th className="pb-2">Created (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {data.recentPayments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-2.5 font-medium">
                      {pay.order.orderNumber}
                    </td>
                    <td className="py-2.5">{pay.provider}</td>
                    <td className="py-2.5">
                      <Badge variant="outline">{pay.status}</Badge>
                    </td>
                    <td className="py-2.5 tabular-nums">
                      {formatInrFromPaise(pay.amountPaise)}
                    </td>
                    <td className="py-2.5 text-ink-muted">
                      {formatIstDateTime(pay.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
