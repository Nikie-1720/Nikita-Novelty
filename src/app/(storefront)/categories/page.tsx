import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ResilientImage } from "@/components/storefront/resilient-image";
import { listAllActiveCategories } from "@/modules/catalogue/catalogue.service";
import { getActiveCategories } from "@/modules/content/store-config.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections & Categories",
  description:
    "Explore our complete range of saree covers, shirt covers, blouse covers, pooja bags, batuas, potli bags, elephant printed bags, designer bags, watch boxes, jewellery boxes, gift boxes, and pouches.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [dbCategories, { categories: fallbackList }] = await Promise.all([
    listAllActiveCategories(),
    getActiveCategories(),
  ]);

  const items =
    dbCategories.length > 0
      ? dbCategories
      : fallbackList.map((c) => ({ ...c, activeProductCount: 0 }));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <div className="mb-10 space-y-2 border-b border-hairline pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Collections
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
          All Product Categories
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary">
          Select a category to browse tailored storage organizers, ceremonial
          bags, and presentation packaging.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="group flex flex-col overflow-hidden border border-hairline bg-alabaster transition-colors hover:border-obsidian hover:bg-canvas"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-white">
              {cat.imageUrl ? (
                <ResilientImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-silk/70 px-6 text-center">
                  <span className="font-editorial text-2xl text-ink-muted">
                    {cat.name}
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <span>Collection</span>
                  <span className="tabular-nums">
                    {cat.activeProductCount}{" "}
                    {cat.activeProductCount === 1 ? "Item" : "Items"}
                  </span>
                </div>
                <h2 className="font-editorial text-2xl font-medium text-ink transition-colors group-hover:text-champagne">
                  {cat.name}
                </h2>
                {cat.description ? (
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {cat.description}
                  </p>
                ) : null}
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                <span>View Collection</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
