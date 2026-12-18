import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { ProductPurchaseShowcase } from "@/components/storefront/product-purchase-showcase";
import { ProductCard } from "@/components/storefront/product-card";
import { getPublicShareBaseUrl, getSiteMetadataBaseUrl } from "@/lib/site-url";
import { getProductBySlug } from "@/modules/catalogue/catalogue.service";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { isProductWishlistedByUser } from "@/modules/customers/customers.service";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string; sku?: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.shortDescription ||
      `${product.name} — handcrafted organizer and packaging.`,
    alternates: {
      canonical: product.canonicalUrl || `/products/${product.slug}`,
    },
    openGraph: product.images[0]
      ? {
          images: [{ url: product.images[0].url, alt: product.images[0].altText }],
        }
      : undefined,
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: ProductPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const initialVariantKey =
    typeof query.variant === "string" && query.variant.length > 0
      ? query.variant
      : typeof query.sku === "string" && query.sku.length > 0
        ? query.sku
        : undefined;
  const [product, { config }, session, reqHeaders] = await Promise.all([
    getProductBySlug(slug),
    getStorefrontConfig(),
    getServerSessionContext(),
    headers(),
  ]);

  if (!product) {
    notFound();
  }

  const initialWishlisted = session
    ? await isProductWishlistedByUser(session.userId, product.id)
    : false;

  const requestHost =
    reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host");
  const baseUrl = getSiteMetadataBaseUrl();
  const productUrl = `${baseUrl}/products/${product.slug}`;
  const shareProductUrl = `${getPublicShareBaseUrl(requestHost)}/products/${product.slug}`;
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const anyInStock = product.variants.some((v) => v.availableStock > 0);

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: defaultVariant?.sku ?? product.baseSku,
    description: product.shortDescription || product.description || product.name,
    image: product.images.map((img) => img.url),
    url: productUrl,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: defaultVariant ? (defaultVariant.pricePaise / 100).toFixed(2) : "0",
      availability: anyInStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  if (
    product.reviewSummary.count > 0 &&
    product.reviewSummary.averageRating !== null
  ) {
    productJsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.reviewSummary.averageRating,
      reviewCount: product.reviewSummary.count,
    };
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
      >
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        {product.primaryCategory ? (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href={`/categories/${product.primaryCategory.slug}`}
              className="hover:text-ink"
            >
              {product.primaryCategory.name}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-ink">{product.name}</span>
      </nav>

      {/* Main Split View with Variant-Linked Gallery */}
      <ProductPurchaseShowcase
        productId={product.id}
        productName={product.name}
        productUrl={shareProductUrl}
        shortDescription={product.shortDescription}
        primaryCategory={product.primaryCategory}
        images={product.images}
        variants={product.variants}
        whatsappNumber={config.whatsappNumber}
        initialVariantId={initialVariantKey}
        initialWishlisted={initialWishlisted}
      />

      {/* Description & Specifications */}
      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-hairline pt-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-editorial text-2xl font-medium text-ink">
            Craftsmanship &amp; Details
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
            {product.description ||
              product.shortDescription ||
              "Product details managed in the catalogue."}
          </p>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-editorial text-2xl font-medium text-ink">
            Specifications
          </h2>
          <dl className="divide-y divide-hairline border-y border-hairline text-sm">
            {product.specifications.map((spec, idx) => (
              <div
                key={`${spec.key}-${idx}`}
                className="flex justify-between gap-4 py-3"
              >
                <dt className="text-ink-muted">{spec.key}</dt>
                <dd className="text-right font-medium text-ink">{spec.value}</dd>
              </div>
            ))}
            {product.weightGrams ? (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-muted">Weight</dt>
                <dd className="tabular-nums font-medium text-ink">
                  {product.weightGrams} g
                </dd>
              </div>
            ) : null}
            {product.lengthCm && product.widthCm && product.heightCm ? (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-muted">Dimensions (L × W × H)</dt>
                <dd className="tabular-nums font-medium text-ink">
                  {product.lengthCm} × {product.widthCm} × {product.heightCm} cm
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>

      {/* Verified Customer Reviews (Real DB Data Only) */}
      <section className="mt-16 border-t border-hairline pt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl font-medium text-ink">
            Customer Reviews
          </h2>
          {product.reviewSummary.count > 0 ? (
            <p className="tabular-nums text-sm text-ink-secondary">
              {product.reviewSummary.averageRating} / 5 ({product.reviewSummary.count}{" "}
              verified reviews)
            </p>
          ) : null}
        </div>

        {product.reviews.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {product.reviews.map((rev) => (
              <article
                key={rev.id}
                className="space-y-2 border border-hairline bg-alabaster p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-champagne">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-champagne"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-ink-muted">
                    {formatIstDate(rev.createdAt)}
                  </span>
                </div>
                {rev.title ? (
                  <h3 className="text-sm font-semibold text-ink">{rev.title}</h3>
                ) : null}
                {rev.comment ? (
                  <p className="text-sm text-ink-secondary">{rev.comment}</p>
                ) : null}
                <p className="pt-1 text-xs text-ink-muted">
                  {rev.reviewerName}
                  {rev.isVerifiedPurchase ? " · Verified Purchase" : ""}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-secondary">
            No customer reviews yet for this piece. Verified buyers can share
            their review after delivery.
          </p>
        )}
      </section>

      {/* Related Products */}
      {product.relatedProducts.length > 0 ? (
        <section className="mt-16 border-t border-hairline pt-12">
          <h2 className="mb-8 font-editorial text-3xl font-medium text-ink">
            Complementary Pieces
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {product.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
