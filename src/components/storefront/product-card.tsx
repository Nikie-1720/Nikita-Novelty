"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { PriceDisplay } from "@/components/shared/price-display";
import { MotionHoverLift } from "@/components/shared/motion-reveal";
import { ResilientImage } from "@/components/storefront/resilient-image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  href?: string;
  variantLabel?: string | null;
  categoryName?: string | null;
  pricePaise: number;
  mrpPaise?: number | null;
  primaryImageUrl?: string | null;
  primaryImageAlt?: string | null;
  secondaryImageUrl?: string | null;
  inStock: boolean;
  isFeatured?: boolean;
}

interface ProductCardProps {
  product: ProductCardData;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  className?: string;
}

export function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist,
  className,
}: ProductCardProps) {
  const targetHref = product.href ?? `/products/${product.slug}`;

  return (
    <MotionHoverLift className={cn("h-full", className)}>
      <article className="group flex h-full flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-white transition-colors duration-300 group-hover:border-champagne">
        <Link
          href={targetHref}
          className="relative block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          {product.primaryImageUrl ? (
            <>
              <ResilientImage
                src={product.primaryImageUrl}
                alt={product.primaryImageAlt ?? product.name}
                fill
                quality={92}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={cn(
                  "object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.03]",
                  product.secondaryImageUrl &&
                    "transition-opacity duration-300 group-hover:opacity-0"
                )}
              />
              {product.secondaryImageUrl ? (
                <ResilientImage
                  src={product.secondaryImageUrl}
                  alt={product.primaryImageAlt ?? product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-contain p-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              ) : null}
            </>
          ) : (
            <div
              className="flex h-full w-full items-center justify-center px-6 text-center"
              aria-hidden="true"
            >
              <span className="font-editorial text-lg text-ink-muted">
                {product.name}
              </span>
            </div>
          )}
        </Link>

        {/* Top-left Status Badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {!product.inStock ? (
            <Badge variant="secondary">Sold Out</Badge>
          ) : product.isFeatured ? (
            <Badge variant="champagne">Featured</Badge>
          ) : null}
        </div>

        {/* Wishlist Toggle */}
        {onToggleWishlist ? (
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center bg-canvas/90 text-ink transition-colors hover:bg-canvas hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            <Heart
              className={cn(
                "h-4 w-4",
                isWishlisted && "fill-champagne text-champagne"
              )}
              strokeWidth={1.6}
            />
          </button>
        ) : null}
      </div>

      {/* Product Metadata */}
      <div className="mt-3.5 flex flex-1 flex-col gap-1">
        {product.categoryName ? (
          <p className="text-[11px] font-medium uppercase tracking-[0.11em] text-ink-muted">
            {product.categoryName}
          </p>
        ) : null}
        <h3 className="text-[15px] font-medium leading-snug text-ink">
          <Link
            href={targetHref}
            className="transition-colors hover:text-champagne"
          >
            {product.name}
          </Link>
        </h3>
        {product.variantLabel ? (
          <p className="text-xs text-ink-secondary">{product.variantLabel}</p>
        ) : null}
        <div className="mt-auto pt-1">
          <PriceDisplay
            pricePaise={product.pricePaise}
            mrpPaise={product.mrpPaise}
            size="sm"
          />
        </div>
      </div>
      </article>
    </MotionHoverLift>
  );
}
