import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminCategories } from "@/modules/admin/admin-catalogue.service";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  await requirePagePermission(PERMISSIONS.PRODUCTS_WRITE, "/admin/products/new");
  const categories = await listAdminCategories();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Create Product</h1>
        <p className="text-xs text-ink-muted">
          Add variants, INR pricing, stock, specifications, and imagery.
        </p>
      </div>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
