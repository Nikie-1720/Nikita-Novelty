import { notFound } from "next/navigation";
import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  getAdminProductById,
  listAdminCategories,
} from "@/modules/admin/admin-catalogue.service";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requirePagePermission(PERMISSIONS.PRODUCTS_WRITE, `/admin/products/${id}`);

  const [product, categories] = await Promise.all([
    getAdminProductById(id).catch(() => null),
    listAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const specs = Array.isArray(product.specifications)
    ? (product.specifications as Array<{ key: string; value: string }>)
    : [];

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Edit: {product.name}
        </h1>
      </div>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initialProduct={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          baseSku: product.baseSku,
          shortDescription: product.shortDescription,
          description: product.description,
          status: product.status,
          isFeatured: product.isFeatured,
          categoryIds: product.categories.map((c) => c.categoryId),
          specifications: specs,
          hsnCode: product.hsnCode,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            title: v.title,
            attributes:
              v.attributes &&
              typeof v.attributes === "object" &&
              !Array.isArray(v.attributes)
                ? (v.attributes as Record<string, string>)
                : {},
            priceRupees: String(v.pricePaise / 100),
            mrpRupees: v.mrpPaise ? String(v.mrpPaise / 100) : "",
            initialStock: String(v.inventory?.onHand ?? 0),
            lowStockThreshold: String(v.inventory?.lowStockThreshold ?? 5),
            isDefault: v.isDefault,
            isActive: v.isActive,
          })),
          images: product.images.map((img) => ({
            url: img.url,
            cloudinaryPublicId: img.cloudinaryPublicId,
            altText: img.altText,
            isPrimary: img.isPrimary,
          })),
        }}
      />
    </div>
  );
}
