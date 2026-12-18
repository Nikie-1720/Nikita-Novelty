import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/product-card";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { PaginationControls } from "@/components/storefront/pagination-controls";
import { productListQuerySchema } from "@/modules/catalogue/catalogue.schemas";
import { listCategoryIndividualCards } from "@/modules/catalogue/catalogue.service";
import { getActiveCategories } from "@/modules/content/store-config.service";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Collections",
  description:
    "Browse handcrafted saree covers, shirt covers, blouse covers, pooja bags, batuas, potli bags, elephant printed bags, designer bags, watch boxes, shoe covers, jewellery boxes, gift boxes, and pouches.",
  alternates: { canonical: "/shop" },
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const raw = await searchParams;
  const normalized: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v.length > 0) {
      normalized[k] = v;
    }
  }

  const parsed = productListQuerySchema.safeParse({
    ...normalized,
    limit: normalized.limit ?? "24",
  });
  const query = parsed.success
    ? parsed.data
    : { sort: "featured" as const, page: 1, limit: 24 };

  const [{ items, meta, dbConnected }, { categories }] = await Promise.all([
    listCategoryIndividualCards(query, { onePerProduct: true }),
    getActiveCategories(),
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <div className="mb-8 space-y-2 border-b border-hairline pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Catalogue
        </p>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
            Shop All Creations
          </h1>
          <p className="tabular-nums text-xs uppercase tracking-[0.1em] text-ink-muted">
            {meta.total} {meta.total === 1 ? "Product" : "Products"}
          </p>
        </div>
      </div>

      <Suspense fallback={null}>
        <ShopFilters categories={categories} />
      </Suspense>

      {items.length > 0 ? (
        <>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <Suspense fallback={null}>
            <PaginationControls page={meta.page} totalPages={meta.totalPages} />
          </Suspense>
        </>
      ) : (
        <div className="mt-12 border border-hairline bg-alabaster px-6 py-16 text-center">
          <p className="font-editorial text-2xl font-medium text-ink">
            {dbConnected
              ? "No products match your current selection"
              : "Catalogue Ready for Database Connection"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            {dbConnected
              ? "Try clearing active filters or add active products from the Admin Control Centre."
              : "Configure DATABASE_URL and run migrations to browse live inventory from PostgreSQL."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/shop">Reset Filters</Link>
            </Button>
            <Button asChild>
              <Link href="/categories">Explore Categories</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
