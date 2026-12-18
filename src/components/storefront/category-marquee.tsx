"use client";

import Link from "next/link";
import { ResilientImage } from "@/components/storefront/resilient-image";
import {
  Flame,
  Footprints,
  Gem,
  Gift,
  Layers,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
  Watch,
} from "lucide-react";
import type { CategorySummary } from "@/modules/content/store-config.service";

interface CategoryMarqueeProps {
  categories: CategorySummary[];
}

function renderCategoryIcon(slug: string) {
  const iconClass =
    "h-5 w-5 text-champagne transition-transform duration-300 group-hover:scale-110";

  switch (slug) {
    case "saree-cover":
      return <Layers className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "mens-shirt-cover":
      return <Shirt className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "blouse-cover":
      return <Tag className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "pooja-bag":
      return <Flame className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "batua":
      return <ShoppingBag className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "shoe-cover":
      return <Footprints className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "jewellery-box":
      return <Gem className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "gift-box":
      return <Gift className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "watch-box":
      return <Watch className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "potli-bag":
    case "elephant-printed-bags":
    case "designer-bags":
      return <ShoppingBag className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "pouches":
    case "embroidery-pouch":
    default:
      return <Sparkles className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
  }
}

function MarqueeCard({ cat }: { cat: CategorySummary }) {
  return (
    <Link
      href={`/categories/${cat.slug}`}
      className="group flex shrink-0 items-center gap-3.5 border border-hairline bg-canvas px-4 py-3 transition-all duration-300 hover:border-champagne hover:shadow-[0_10px_24px_-16px_rgba(17,17,17,0.3)]"
    >
      <div className="relative flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden border border-champagne/30 bg-alabaster transition-colors group-hover:bg-champagne-soft">
        {cat.imageUrl ? (
          <ResilientImage
            src={cat.imageUrl}
            alt={cat.name}
            fill
            sizes="64px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          renderCategoryIcon(cat.slug)
        )}
      </div>
      <div className="pr-2">
        <p className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.13em] text-ink transition-colors group-hover:text-champagne">
          {cat.name}
        </p>
        <p className="mt-0.5 whitespace-nowrap text-[11px] text-ink-muted">
          Explore Collection
        </p>
      </div>
    </Link>
  );
}

/**
 * Continuously moving horizontal category showcase placed below the hero.
 * Pauses smoothly on hover/focus and duplicates the track seamlessly for infinite looping.
 */
export function CategoryMarquee({ categories }: CategoryMarqueeProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Moving category showcase"
      className="marquee-container overflow-hidden border-b border-hairline bg-silk/70 py-5"
    >
      <div className="animate-marquee flex items-center gap-4 px-2">
        {categories.map((cat) => (
          <MarqueeCard key={`primary-${cat.id}`} cat={cat} />
        ))}
        <div aria-hidden="true" className="flex items-center gap-4">
          {categories.map((cat) => (
            <MarqueeCard key={`loop-${cat.id}`} cat={cat} />
          ))}
        </div>
      </div>
    </section>
  );
}
