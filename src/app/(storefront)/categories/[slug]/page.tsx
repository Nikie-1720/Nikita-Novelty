import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { PaginationControls } from "@/components/storefront/pagination-controls";
import { productListQuerySchema } from "@/modules/catalogue/catalogue.schemas";
import {
  getCategoryBySlug,
  listCategoryIndividualCards,
} from "@/modules/catalogue/catalogue.service";
import {
  CORE_CATEGORY_FALLBACK,
  getActiveCategories,
} from "@/modules/content/store-config.service";
import { Button } from "@/components/ui/button";
import { getSiteMetadataBaseUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dbCat = await getCategoryBySlug(slug);
  const fallbackCat = CORE_CATEGORY_FALLBACK.find((c) => c.slug === slug);
  const category = dbCat ?? fallbackCat;

  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: dbCat?.seoTitle || category.name,
    description:
      dbCat?.seoDescription ||
      category.description ||
      `Explore ${category.name} crafted for timeless storage and gifting.`,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  if (slug === "embroidery-pouch") {
    redirect("/categories/pouches");
  }
  const raw = await searchParams;
  const normalized: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v.length > 0) {
      normalized[k] = v;
    }
  }

  const parsed = productListQuerySchema.safeParse({
    ...normalized,
    category: slug,
    limit: normalized.limit ?? "100",
  });
  const query = parsed.success
    ? parsed.data
    : { category: slug, sort: "featured" as const, page: 1, limit: 100 };

  const [dbCategory, productsResult, { categories }] = await Promise.all([
    getCategoryBySlug(slug),
    listCategoryIndividualCards(query, { onePerProduct: true }),
    getActiveCategories(),
  ]);

  const fallbackCat = CORE_CATEGORY_FALLBACK.find((c) => c.slug === slug);
  if (!dbCategory && !fallbackCat) {
    notFound();
  }

  const categoryName = dbCategory?.name ?? fallbackCat?.name ?? slug;
  const categoryDescription =
    dbCategory?.description ?? fallbackCat?.description ?? null;

  const baseUrl = getSiteMetadataBaseUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${baseUrl}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: categoryName,
        item: `${baseUrl}/categories/${slug}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/categories" className="hover:text-ink">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-ink">{categoryName}</span>
      </nav>

      {/* Category Header */}
      <div className="mb-8 space-y-3 border-b border-hairline pb-6">
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
          {categoryName}
        </h1>
        {categoryDescription ? (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {categoryDescription}
          </p>
        ) : null}

        {dbCategory && dbCategory.children.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-2">
            {dbCategory.children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="border border-hairline bg-alabaster px-3 py-1.5 text-xs font-medium text-ink hover:border-obsidian"
              >
                {child.name}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <Suspense fallback={null}>
        <ShopFilters categories={categories} hideCategorySelect />
      </Suspense>

      {productsResult.items.length > 0 ? (
        <>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
            {productsResult.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Suspense fallback={null}>
            <PaginationControls
              page={productsResult.meta.page}
              totalPages={productsResult.meta.totalPages}
            />
          </Suspense>
        </>
      ) : (
        <div className="mt-12 border border-hairline bg-alabaster px-6 py-16 text-center">
          <p className="font-editorial text-2xl font-medium text-ink">
            Products in {categoryName} coming soon
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            No active products have been published in this category yet.
            Catalogue items added in the Admin Control Centre appear here
            automatically.
          </p>
          <div className="mt-6">
            <Button asChild variant="outline">
              <Link href="/shop">Browse All Collections</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
