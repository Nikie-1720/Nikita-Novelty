"use client";

import * as React from "react";
import { ResilientImage } from "@/components/storefront/resilient-image";
import { cn } from "@/lib/utils";
import type {
  ProductImageDetail,
  ProductVariantDetail,
} from "@/modules/catalogue/catalogue.service";

interface ProductGalleryProps {
  productName: string;
  images: ProductImageDetail[];
  variants?: ProductVariantDetail[];
  selectedVariantId?: string;
}

export function ProductGallery({
  productName,
  images,
  variants,
  selectedVariantId,
}: ProductGalleryProps) {
  const [manualOverride, setManualOverride] = React.useState<{
    variantId?: string;
    index: number;
  } | null>(null);

  const variantMatchedIndex = React.useMemo(() => {
    if (!selectedVariantId || images.length === 0) return -1;

    const exactIdx = images.findIndex((img) => img.variantId === selectedVariantId);
    if (exactIdx !== -1) return exactIdx;

    if (variants) {
      const activeVar = variants.find((v) => v.id === selectedVariantId);
      const activeColor = activeVar?.attributes?.color?.toLowerCase();
      if (activeColor) {
        const sameColorVariantIds = new Set(
          variants
            .filter((v) => v.attributes?.color?.toLowerCase() === activeColor)
            .map((v) => v.id)
        );
        const colorImgIdx = images.findIndex(
          (img) => img.variantId && sameColorVariantIds.has(img.variantId)
        );
        if (colorImgIdx !== -1) return colorImgIdx;

        const altMatchIdx = images.findIndex((img) =>
          img.altText.toLowerCase().includes(activeColor)
        );
        if (altMatchIdx !== -1) return altMatchIdx;
      }
    }

    return -1;
  }, [images, selectedVariantId, variants]);

  const selectedIndex =
    manualOverride && manualOverride.variantId === selectedVariantId
      ? manualOverride.index
      : variantMatchedIndex !== -1
        ? variantMatchedIndex
        : 0;

  const activeImage = images[selectedIndex] ?? images[0];

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center border border-hairline bg-alabaster p-8 text-center">
        <p className="font-editorial text-2xl text-ink-muted">{productName}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-white">
        {activeImage ? (
          <ResilientImage
            src={activeImage.url}
            alt={activeImage.altText || productName}
            fill
            priority
            quality={92}
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-contain p-2"
          />
        ) : null}
      </div>

      {images.length > 1 ? (
        <div
          className="grid grid-cols-5 gap-2.5 sm:grid-cols-6"
          role="list"
          aria-label="Product gallery thumbnails"
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() =>
                setManualOverride({ variantId: selectedVariantId, index: idx })
              }
              aria-label={`View image ${idx + 1} of ${images.length}: ${img.altText || productName}`}
              aria-current={idx === selectedIndex ? "true" : undefined}
              className={cn(
                "relative aspect-[4/3] overflow-hidden border bg-white transition-colors",
                idx === selectedIndex
                  ? "border-obsidian ring-1 ring-obsidian"
                  : "border-hairline hover:border-ink-secondary"
              )}
            >
              <ResilientImage
                src={img.url}
                alt={img.altText || `${productName} view ${idx + 1}`}
                fill
                sizes="120px"
                className="object-contain p-0.5"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
