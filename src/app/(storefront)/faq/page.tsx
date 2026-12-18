import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedFaqs } from "@/modules/content/content.service";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers regarding product care, sizing, pan-India shipping, Razorpay payments, and return policies.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const faqs = await getPublishedFaqs();

  const grouped = faqs.reduce<Record<string, typeof faqs>>((acc, item) => {
    const bucket = acc[item.category] ?? [];
    bucket.push(item);
    acc[item.category] = bucket;
    return acc;
  }, {});

  const faqJsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-[960px] px-4 py-14 sm:px-6 lg:py-20">
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <div className="mb-12 space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Client Care
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          Frequently Asked Questions
        </h1>
      </div>

      {Object.keys(grouped).length > 0 ? (
        <div className="space-y-12">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category} className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
                {category}
              </h2>
              <div className="divide-y divide-hairline border-y border-hairline">
                {items.map((item) => (
                  <details key={item.id} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink">
                      <span>{item.question}</span>
                      <span className="text-ink-muted transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="border border-hairline bg-alabaster p-10 text-center">
          <p className="font-editorial text-2xl font-medium text-ink">
            FAQs Managed via Admin Control Centre
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Published FAQs added in Admin &gt; Content appear here automatically
            with structured FAQ schema.
          </p>
          <div className="mt-6">
            <Button asChild variant="outline">
              <Link href="/contact">Ask a Question</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
