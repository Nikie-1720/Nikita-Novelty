import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listPublishedBlogPosts } from "@/modules/content/content.service";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Care & Gifting Journal",
  description:
    "Editorial guides on saree preservation, trousseau organization, and thoughtful festive packaging.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const posts = await listPublishedBlogPosts();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-12 lg:py-20">
      <div className="mb-12 space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Editorial
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          The Care &amp; Gifting Journal
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary">
          Guides on garment storage, jewellery care, and curating ceremonial
          trousseau hampers.
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between border border-hairline bg-alabaster p-7"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <span>{post.category}</span>
                  {post.publishedAt ? (
                    <span>{formatIstDate(post.publishedAt)}</span>
                  ) : null}
                </div>
                <h2 className="font-editorial text-2xl font-medium text-ink">
                  <Link
                    href={`/journal/${post.slug}`}
                    className="hover:text-champagne"
                  >
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt ? (
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {post.excerpt}
                  </p>
                ) : null}
              </div>
              <Link
                href={`/journal/${post.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:text-champagne"
              >
                <span>Read Guide</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-hairline bg-alabaster p-12 text-center">
          <p className="font-editorial text-2xl font-medium text-ink">
            Journal Articles Managed via Admin
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Editorial buying guides and garment care articles published from
            Admin &gt; Content will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
