import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getPublishedBlogPostBySlug } from "@/modules/content/content.service";
import { formatIstDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

interface JournalArticleProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: JournalArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || undefined,
    alternates: { canonical: `/journal/${post.slug}` },
  };
}

export default async function JournalArticlePage({
  params,
}: JournalArticleProps) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-[820px] px-4 py-14 sm:px-6 lg:py-20">
      <Link
        href="/journal"
        className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Journal
      </Link>

      <header className="space-y-4 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          {post.category}
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
          <span>By {post.authorName}</span>
          {post.publishedAt ? (
            <span>· {formatIstDate(post.publishedAt)}</span>
          ) : null}
        </div>
      </header>

      <div className="mt-10 space-y-6 whitespace-pre-line text-base leading-relaxed text-ink-secondary">
        {post.content}
      </div>

      {post.authorBio ? (
        <aside className="mt-12 border border-hairline bg-alabaster p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            About the Author — {post.authorName}
          </p>
          <p className="mt-2 text-sm text-ink-secondary">{post.authorBio}</p>
        </aside>
      ) : null}
    </article>
  );
}
