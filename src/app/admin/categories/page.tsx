import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminCategories } from "@/modules/admin/admin-catalogue.service";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requirePagePermission(PERMISSIONS.CATEGORIES_WRITE, "/admin/categories");
  const categories = await listAdminCategories();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Categories</h1>
        <p className="text-xs text-ink-muted">
          Organize product collections, subcategories, and navigation order.
        </p>
      </div>
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
