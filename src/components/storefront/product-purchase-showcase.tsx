"use client";

import * as React from "react";
import Link from "next/link";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import type {
  ProductImageDetail,
  ProductVariantDetail,
} from "@/modules/catalogue/catalogue.service";

interface ProductPurchaseShowcaseProps {
  productId: string;
  productName: string;
  productUrl: string;
  shortDescription: string | null;
  primaryCategory: { id: string; name: string; slug: string } | null;
  images: ProductImageDetail[];
  variants: ProductVariantDetail[];
  whatsappNumber: string | null;
  initialVariantId?: string;
  initialWishlisted?: boolean;
}

export function ProductPurchaseShowcase({
  productId,
  productName,
  productUrl,
  shortDescription,
  primaryCategory,
  images,
  variants,
  whatsappNumber,
  initialVariantId,
  initialWishlisted = false,
}: ProductPurchaseShowcaseProps) {
  const defaultVariant =
    (initialVariantId
      ? variants.find(
          (v) => v.id === initialVariantId || v.sku === initialVariantId
        )
      : undefined) ??
    variants.find((v) => v.isDefault) ??
    variants[0];
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    defaultVariant?.id ?? ""
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <ProductGallery
          productName={productName}
          images={images}
          variants={variants}
          selectedVariantId={selectedVariantId}
        />
      </div>

      <div className="space-y-6 lg:col-span-5">
        <div className="space-y-2">
          {primaryCategory ? (
            <Link
              href={`/categories/${primaryCategory.slug}`}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne hover:underline"
            >
              {primaryCategory.name}
            </Link>
          ) : null}
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {productName}
          </h1>
        </div>

        <ProductDetailClient
          productId={productId}
          productName={productName}
          productUrl={productUrl}
          shortDescription={shortDescription}
          variants={variants}
          whatsappNumber={whatsappNumber}
          selectedVariantId={selectedVariantId}
          initialWishlisted={initialWishlisted}
          onVariantSelect={(variant) => setSelectedVariantId(variant.id)}
        />
      </div>
    </div>
  );
}
