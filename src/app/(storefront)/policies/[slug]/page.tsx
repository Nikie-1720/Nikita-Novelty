import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPageBySlug } from "@/modules/content/content.service";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

const ALLOWED_POLICY_SLUGS = new Set([
  "privacy",
  "terms",
  "shipping",
  "cancellation",
  "refunds",
]);

interface PolicyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PolicyPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!ALLOWED_POLICY_SLUGS.has(slug)) {
    return { title: "Policy Not Found" };
  }
  const page = await getPublishedPageBySlug(slug);
  if (!page) return { title: "Policy Not Found" };

  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || `${page.title} for our storefront.`,
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage({ params }: PolicyPageProps) {
  const { slug } = await params;
  if (!ALLOWED_POLICY_SLUGS.has(slug)) {
    notFound();
  }

  const page = await getPublishedPageBySlug(slug);
  if (!page) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[860px] px-4 py-14 sm:px-6 lg:py-20">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Store Policy
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
          {page.title}
        </h1>
        {page.updatedAt ? (
          <p className="text-xs text-ink-muted">
            Last updated: {formatIstDate(page.updatedAt)}
          </p>
        ) : null}
      </div>

      <article className="mt-10 whitespace-pre-line text-base leading-relaxed text-ink-secondary">
        {page.content}
      </article>
    </div>
  );
}
