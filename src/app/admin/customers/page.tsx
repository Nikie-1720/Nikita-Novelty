import Link from "next/link";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminCustomers } from "@/modules/admin/admin-operations.service";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requirePagePermission(PERMISSIONS.CUSTOMERS_READ, "/admin/customers");
  const customers = await listAdminCustomers();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Customers</h1>
        <p className="text-xs text-ink-muted">
          Registered customer accounts, order counts, and lifetime INR spend.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-md border border-hairline bg-canvas p-10 text-center text-xs text-ink-secondary">
          No customer profiles yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Total Spend</th>
                <th className="p-3.5">Joined</th>
                <th className="p-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5 font-medium">{c.user.name}</td>
                  <td className="p-3.5 text-ink-secondary">{c.user.email}</td>
                  <td className="p-3.5 text-ink-muted">{c.phone ?? "—"}</td>
                  <td className="p-3.5 tabular-nums">{c.totalOrders}</td>
                  <td className="p-3.5 tabular-nums font-medium">
                    {formatInrFromPaise(c.totalSpentPaise)}
                  </td>
                  <td className="p-3.5 text-ink-muted">
                    {formatIstDate(c.user.createdAt)}
                  </td>
                  <td className="p-3.5 text-right">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      View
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
