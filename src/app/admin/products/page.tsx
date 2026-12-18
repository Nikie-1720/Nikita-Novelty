import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminProducts } from "@/modules/admin/admin-catalogue.service";
import { formatInrFromPaise } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requirePagePermission(PERMISSIONS.PRODUCTS_READ, "/admin/products");
  const result = await listAdminProducts({ limit: 50 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Products</h1>
          <p className="text-xs text-ink-muted">
            Manage catalogue items, variants, pricing, and SEO metadata.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" />
            New Product
          </Link>
        </Button>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-md border border-hairline bg-canvas p-10 text-center">
          <p className="text-sm font-medium text-ink">No products created yet</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Create your first saree cover, batua, or gift box to publish to the
            storefront.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Stock</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {result.items.map((product) => {
                const defVar =
                  product.variants.find((v) => v.isDefault) ??
                  product.variants[0];
                const totalStock = product.variants.reduce(
                  (acc, v) =>
                    acc +
                    (v.inventory
                      ? Math.max(0, v.inventory.onHand - v.inventory.reserved)
                      : 0),
                  0
                );
                return (
                  <tr key={product.id}>
                    <td className="p-3.5 font-medium text-ink">
                      {product.name}
                    </td>
                    <td className="p-3.5 text-ink-muted">{product.baseSku}</td>
                    <td className="p-3.5">
                      <Badge
                        variant={
                          product.status === "ACTIVE" ? "success" : "secondary"
                        }
                      >
                        {product.status}
                      </Badge>
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {defVar ? formatInrFromPaise(defVar.pricePaise) : "—"}
                    </td>
                    <td className="p-3.5 tabular-nums">{totalStock}</td>
                    <td className="p-3.5 text-right">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="font-semibold underline underline-offset-4"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
