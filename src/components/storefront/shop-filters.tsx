"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CategorySummary } from "@/modules/content/store-config.service";

interface ShopFiltersProps {
  categories: CategorySummary[];
  hideCategorySelect?: boolean;
}

export function ShopFilters({
  categories,
  hideCategorySelect = false,
}: ShopFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const paramSig = searchParams.toString();
  const [prevParamSig, setPrevParamSig] = React.useState(paramSig);
  const [query, setQuery] = React.useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = React.useState(
    searchParams.get("minPriceRupees") ?? ""
  );
  const [maxPrice, setMaxPrice] = React.useState(
    searchParams.get("maxPriceRupees") ?? ""
  );

  if (prevParamSig !== paramSig) {
    setPrevParamSig(paramSig);
    setQuery(searchParams.get("q") ?? "");
    setMinPrice(searchParams.get("minPriceRupees") ?? "");
    setMaxPrice(searchParams.get("maxPriceRupees") ?? "");
  }

  const activeCategory = searchParams.get("category") ?? "";
  const activeSort = searchParams.get("sort") ?? "featured";
  const inStockOnly = searchParams.get("inStock") === "true";

  const applyParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      next.delete("page");

      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyParams({
      q: query.trim() || null,
      minPriceRupees: minPrice.trim() || null,
      maxPriceRupees: maxPrice.trim() || null,
    });
  };

  const handleReset = () => {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    router.push(pathname);
  };

  const hasActiveFilters =
    Boolean(searchParams.get("q")) ||
    Boolean(activeCategory && !hideCategorySelect) ||
    Boolean(searchParams.get("minPriceRupees")) ||
    Boolean(searchParams.get("maxPriceRupees")) ||
    inStockOnly ||
    activeSort !== "featured";

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter and sort products"
      className="space-y-4 border border-hairline bg-alabaster p-5"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        {/* Search */}
        <div className="space-y-1.5 md:col-span-4">
          <Label htmlFor="shop-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              id="shop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saree cover, batua, SKU..."
              className="pl-9"
            />
          </div>
        </div>

        {/* Category */}
        {!hideCategorySelect ? (
          <div className="space-y-1.5 md:col-span-3">
            <Label htmlFor="shop-category">Category</Label>
            <select
              id="shop-category"
              value={activeCategory}
              onChange={(e) =>
                applyParams({ category: e.target.value || null })
              }
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-sm text-ink focus-visible:border-obsidian focus-visible:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {/* INR Price Range */}
        <div className="grid grid-cols-2 gap-2 md:col-span-3">
          <div className="space-y-1.5">
            <Label htmlFor="shop-min-price">Min ₹</Label>
            <Input
              id="shop-min-price"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-max-price">Max ₹</Label>
            <Input
              id="shop-max-price"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
            />
          </div>
        </div>

        {/* Sort */}
        <div
          className={
            hideCategorySelect
              ? "space-y-1.5 md:col-span-5"
              : "space-y-1.5 md:col-span-2"
          }
        >
          <Label htmlFor="shop-sort">Sort By</Label>
          <select
            id="shop-sort"
            value={activeSort}
            onChange={(e) => applyParams({ sort: e.target.value })}
            className="flex h-11 w-full border border-hairline bg-canvas px-3 text-sm text-ink focus-visible:border-obsidian focus-visible:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-ink">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              applyParams({ inStock: e.target.checked ? "true" : null })
            }
            className="h-4 w-4 accent-obsidian"
          />
          <span>In Stock Only</span>
        </label>

        <div className="flex items-center gap-3">
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Filters
            </Button>
          ) : null}
          <Button type="submit" size="sm">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Apply
          </Button>
        </div>
      </div>
    </form>
  );
}
