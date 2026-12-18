import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getSiteMetadataBaseUrl } from "@/lib/site-url";
import { ResilientImage } from "@/components/storefront/resilient-image";
import {
  MotionChampagneRule,
  MotionHoverLift,
  MotionReveal,
} from "@/components/shared/motion-reveal";
import { HeroSlideshow } from "@/components/storefront/hero-slideshow";
import { CategoryMarquee } from "@/components/storefront/category-marquee";
import { ProductCard } from "@/components/storefront/product-card";
import { listCategoryIndividualCards } from "@/modules/catalogue/catalogue.service";
import {
  getActiveCategories,
  getStorefrontConfig,
} from "@/modules/content/store-config.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [{ config }, { categories }, featuredResult, newArrivalsResult] =
    await Promise.all([
      getStorefrontConfig(),
      getActiveCategories(),
      listCategoryIndividualCards(
        { featured: true, sort: "featured", limit: 4 },
        { onePerProduct: true }
      ),
      listCategoryIndividualCards(
        { sort: "newest", limit: 4 },
        { onePerProduct: true }
      ),
    ]);

  const { homepageConfig } = config;
  const baseUrl = getSiteMetadataBaseUrl();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: config.brandName,
    url: baseUrl,
    ...(config.logoUrl ? { logo: config.logoUrl } : {}),
    ...(config.supportEmail ? { email: config.supportEmail } : {}),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: config.brandName,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      {/* Two-Slide Continuous Video & Editorial Hero */}
      <HeroSlideshow
        heroOverline={homepageConfig.heroOverline}
        heroTitle={homepageConfig.heroTitle}
        heroSubtitle={homepageConfig.heroSubtitle}
        heroCtaLabel={homepageConfig.heroCtaLabel}
        heroCtaHref={homepageConfig.heroCtaHref}
      />

      {/* Continuously Moving Category Image & Emblem Strip */}
      <CategoryMarquee categories={categories} />

      {/* Featured Categories Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-12 lg:py-20">
        <MotionReveal>
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                Curated Categories
              </p>
              <h2 className="font-editorial text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Explore by Craft &amp; Purpose
              </h2>
              <MotionChampagneRule />
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
            >
              View All Collections
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </MotionReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories
            .filter((cat) => Boolean(cat.imageUrl))
            .map((cat, idx) => (
            <MotionReveal key={cat.id} delay={Math.min(idx * 0.05, 0.3)}>
              <MotionHoverLift className="h-full">
                <Link
                  href={`/categories/${cat.slug}`}
                  className="group flex h-full flex-col overflow-hidden border border-hairline bg-alabaster transition-colors duration-300 hover:border-champagne hover:bg-canvas hover:shadow-[0_14px_34px_-20px_rgba(17,17,17,0.2)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-white">
                    {cat.imageUrl ? (
                      <ResilientImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        priority={idx < 3}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain p-1.5 transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-silk/70 px-6 text-center">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne">
                          Collection
                        </span>
                        <span className="font-editorial text-2xl text-ink-muted">
                          {cat.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div className="space-y-2">
                      <h3 className="font-editorial text-2xl font-medium text-ink transition-colors group-hover:text-champagne">
                        {cat.name}
                      </h3>
                      {cat.description ? (
                        <p className="text-sm leading-relaxed text-ink-secondary">
                          {cat.description}
                        </p>
                      ) : null}
                    </div>
                    <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                      <span>Explore Collection</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </MotionHoverLift>
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* Featured Products (DB-backed; renders when active products exist) */}
      {featuredResult.items.length > 0 ? (
        <section className="mx-auto max-w-[1440px] border-t border-hairline px-4 py-16 sm:px-6 lg:px-12 lg:py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                Selected Works
              </p>
              <h2 className="font-editorial text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Featured Pieces
              </h2>
            </div>
            <Link
              href="/shop?featured=true"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
            >
              Shop Featured
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {featuredResult.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {/* New Arrivals (DB-backed; renders when active products exist) */}
      {newArrivalsResult.items.length > 0 ? (
        <section className="mx-auto max-w-[1440px] border-t border-hairline px-4 py-16 sm:px-6 lg:px-12 lg:py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                Latest Additions
              </p>
              <h2 className="font-editorial text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
            >
              View Newest
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {newArrivalsResult.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Brand Pillars */}
      <section className="bg-silk-shimmer border-t border-hairline">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-hairline px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-12">
          <MotionReveal delay={0} className="py-10 md:pr-8">
            <div className="flex items-start gap-4">
              <Sparkles
                className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Artisanal Finishing
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Tailored linings, delicate embroidery, and structured
                  protection for heirloom garments and jewellery.
                </p>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.08} className="py-10 md:px-8">
            <div className="flex items-start gap-4">
              <Truck
                className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Pan-India Dispatch
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Configurable pincode serviceability, order tracking, and
                  protective transit packaging across India.
                </p>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.16} className="py-10 md:pl-8">
            <div className="flex items-start gap-4">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Verified INR Checkout
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Server-validated inventory &amp; pricing with Razorpay UPI,
                  cards, and netbanking support.
                </p>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
