import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminInventory } from "@/modules/admin/admin-catalogue.service";
import { InventoryManager } from "@/components/admin/inventory-manager";
import { formatIstDateTime } from "@/lib/timezone";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  await requirePagePermission(PERMISSIONS.INVENTORY_READ, "/admin/inventory");
  const { items, recentTransactions } = await listAdminInventory();

  return (
    <div className="space-y-8">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Inventory &amp; Stock Ledger
        </h1>
        <p className="text-xs text-ink-muted">
          Transactional stock levels, checkout reservations, and adjustment
          history.
        </p>
      </div>

      <InventoryManager items={items} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider">
          Recent Stock Ledger Transactions
        </h2>
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3">Time (IST)</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Type</th>
                <th className="p-3">Delta</th>
                <th className="p-3">New On Hand</th>
                <th className="p-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {recentTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="p-3 text-ink-muted">
                    {formatIstDateTime(tx.createdAt)}
                  </td>
                  <td className="p-3 font-medium">
                    {tx.inventory.variant.sku}
                  </td>
                  <td className="p-3">{tx.type}</td>
                  <td className="p-3 tabular-nums font-semibold">
                    {tx.quantityDelta > 0
                      ? `+${tx.quantityDelta}`
                      : tx.quantityDelta}
                  </td>
                  <td className="p-3 tabular-nums">{tx.newOnHand}</td>
                  <td className="p-3 text-ink-secondary">{tx.reason ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
