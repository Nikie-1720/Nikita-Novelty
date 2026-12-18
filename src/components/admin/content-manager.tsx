"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CmsPageItem {
  id: string;
  slug: string;
  title: string;
  content: string;
  pageType: "LEGAL" | "INFORMATIONAL" | "LANDING";
  isPublished: boolean;
}

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export function ContentManager({
  pages,
  faqs,
}: {
  pages: CmsPageItem[];
  faqs: FaqItem[];
}) {
  const router = useRouter();
  const [pageSlug, setPageSlug] = React.useState(pages[0]?.slug ?? "about");
  const selectedPage = pages.find((p) => p.slug === pageSlug);

  const [pageTitle, setPageTitle] = React.useState(selectedPage?.title ?? "");
  const [pageContent, setPageContent] = React.useState(
    selectedPage?.content ?? ""
  );
  const [pageType, setPageType] = React.useState<
    "LEGAL" | "INFORMATIONAL" | "LANDING"
  >(selectedPage?.pageType ?? "INFORMATIONAL");

  const [faqCategory, setFaqCategory] = React.useState("Shipping & Orders");
  const [faqQuestion, setFaqQuestion] = React.useState("");
  const [faqAnswer, setFaqAnswer] = React.useState("");

  const [blogSlug, setBlogSlug] = React.useState("");
  const [blogTitle, setBlogTitle] = React.useState("");
  const [blogAuthor, setBlogAuthor] = React.useState("");
  const [blogCategory, setBlogCategory] = React.useState("Care Guides");
  const [blogContent, setBlogContent] = React.useState("");

  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const handleSlugSelect = (nextSlug: string) => {
    setPageSlug(nextSlug);
    const found = pages.find((p) => p.slug === nextSlug);
    setPageTitle(found?.title ?? "");
    setPageContent(found?.content ?? "");
    setPageType(found?.pageType ?? "INFORMATIONAL");
  };

  const savePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "page",
          data: {
            slug: pageSlug,
            title: pageTitle,
            content: pageContent,
            pageType,
            isPublished: true,
          },
        }),
      });
      if (res.ok) {
        setMessage(`Page "/${pageSlug}" saved.`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "faq",
          data: {
            category: faqCategory,
            question: faqQuestion,
            answer: faqAnswer,
            sortOrder: faqs.length,
            isPublished: true,
          },
        }),
      });
      if (res.ok) {
        setFaqQuestion("");
        setFaqAnswer("");
        setMessage("FAQ added.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const removeFaq = async (id: string) => {
    await fetch(`/api/v1/admin/content?faqId=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    router.refresh();
  };

  const publishBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "blog",
          data: {
            slug: blogSlug,
            title: blogTitle,
            authorName: blogAuthor,
            category: blogCategory,
            content: blogContent,
            isPublished: true,
          },
        }),
      });
      if (res.ok) {
        setBlogSlug("");
        setBlogTitle("");
        setBlogContent("");
        setMessage("Journal article published.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      {message ? (
        <div
          role="status"
          className="rounded-md border border-success/30 bg-success/10 px-4 py-2.5 text-xs text-success"
        >
          {message}
        </div>
      ) : null}

      {/* Static & Legal Pages */}
      <form
        onSubmit={savePage}
        className="space-y-4 rounded-md border border-hairline bg-canvas p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider">
          Legal &amp; Informational Pages
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="cms-slug">Page Slug</Label>
            <select
              id="cms-slug"
              value={pageSlug}
              onChange={(e) => handleSlugSelect(e.target.value)}
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-xs"
            >
              <option value="about">about</option>
              <option value="privacy">privacy</option>
              <option value="terms">terms</option>
              <option value="shipping">shipping</option>
              <option value="cancellation">cancellation</option>
              <option value="refunds">refunds</option>
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="cms-title">Page Title</Label>
            <Input
              id="cms-title"
              required
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cms-content">Content</Label>
          <Textarea
            id="cms-content"
            required
            className="min-h-[160px]"
            value={pageContent}
            onChange={(e) => setPageContent(e.target.value)}
          />
        </div>
        <Button type="submit" size="sm" isLoading={saving}>
          Save Page
        </Button>
      </form>

      {/* FAQs */}
      <div className="space-y-4 rounded-md border border-hairline bg-canvas p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider">
          Frequently Asked Questions
        </h2>
        <form onSubmit={addFaq} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              required
              placeholder="Category (e.g. Sizing & Care)"
              value={faqCategory}
              onChange={(e) => setFaqCategory(e.target.value)}
            />
            <Input
              required
              placeholder="Question"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
            />
          </div>
          <Textarea
            required
            placeholder="Clear direct answer..."
            value={faqAnswer}
            onChange={(e) => setFaqAnswer(e.target.value)}
          />
          <Button type="submit" size="sm" variant="outline" isLoading={saving}>
            Add FAQ
          </Button>
        </form>

        {faqs.length > 0 ? (
          <div className="divide-y divide-hairline border-t border-hairline pt-2 text-xs">
            {faqs.map((f) => (
              <div
                key={f.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div>
                  <p className="font-semibold">
                    [{f.category}] {f.question}
                  </p>
                  <p className="mt-1 text-ink-secondary">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFaq(f.id)}
                  className="text-danger hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Journal Articles */}
      <form
        onSubmit={publishBlog}
        className="space-y-4 rounded-md border border-hairline bg-canvas p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider">
          Publish Journal Guide (GEO / AEO)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            required
            placeholder="Title"
            value={blogTitle}
            onChange={(e) => {
              setBlogTitle(e.target.value);
              setBlogSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "")
              );
            }}
          />
          <Input
            required
            placeholder="Slug (e.g. silk-saree-storage-guide)"
            value={blogSlug}
            onChange={(e) => setBlogSlug(e.target.value)}
          />
          <Input
            required
            placeholder="Author Name"
            value={blogAuthor}
            onChange={(e) => setBlogAuthor(e.target.value)}
          />
          <Input
            required
            placeholder="Category"
            value={blogCategory}
            onChange={(e) => setBlogCategory(e.target.value)}
          />
        </div>
        <Textarea
          required
          minLength={20}
          className="min-h-[140px]"
          placeholder="Article body..."
          value={blogContent}
          onChange={(e) => setBlogContent(e.target.value)}
        />
        <Button type="submit" size="sm" isLoading={saving}>
          Publish Article
        </Button>
      </form>
    </div>
  );
}
