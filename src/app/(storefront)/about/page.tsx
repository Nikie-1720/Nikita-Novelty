import type { Metadata } from "next";
import { getPublishedPageBySlug } from "@/modules/content/content.service";
import { getStorefrontConfig } from "@/modules/content/store-config.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover our craftsmanship, material standards, and attention to detail in wardrobe organizers and gifting packaging.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [page, { config }] = await Promise.all([
    getPublishedPageBySlug("about"),
    getStorefrontConfig(),
  ]);

  return (
    <div className="mx-auto max-w-[960px] px-4 py-14 sm:px-6 lg:py-20">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Our Shop
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {page?.title ?? `About ${config.brandName}`}
        </h1>
        <p className="text-sm text-ink-secondary">{config.tagline}</p>
      </div>

      <article className="prose-editorial mt-10 space-y-6 text-base leading-relaxed text-ink-secondary whitespace-pre-line">
        <p>{page?.content}</p>
      </article>
    </div>
  );
}
