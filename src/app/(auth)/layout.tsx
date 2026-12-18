import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { EditorialBackdrop } from "@/components/storefront/editorial-backdrop";
import { getStorefrontConfig } from "@/modules/content/store-config.service";

const ATELIER_HIGHLIGHTS = [
  {
    src: "/catalogue/saree-embroidered-group.jpg",
    alt: "Embroidered Bridal Saree Covers",
    caption: "Trousseau Covers",
  },
  {
    src: "/catalogue/potli-d1-group.jpg",
    alt: "Handcrafted Pearl & Velvet Bridal Potlis",
    caption: "Festive Potlis",
  },
  {
    src: "/catalogue/batua-group.jpg",
    alt: "Embellished Silk Wedding Batua Pouches",
    caption: "Silk Batua",
  },
  {
    src: "/catalogue/watch-box-group.jpg",
    alt: "Collector Watch & Jewellery Cases",
    caption: "Gifting Cases",
  },
] as const;

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { config } = await getStorefrontConfig();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-alabaster text-ink">
      <EditorialBackdrop />

      {/* Minimal Luxury Header */}
      <header className="relative z-10 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Storefront</span>
            <span className="sm:hidden">Home</span>
          </Link>

          <Link
            href="/"
            className="font-editorial text-xl font-bold uppercase tracking-[0.1em] text-ink sm:text-2xl"
          >
            {config.brandName}
          </Link>

          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-champagne"
          >
            Browse Catalogue
          </Link>
        </div>
      </header>

      {/* Main Split Editorial Container */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-12 lg:py-14">
        <div className="grid w-full max-w-[1060px] grid-cols-1 overflow-hidden border border-hairline bg-canvas shadow-[0_28px_80px_-34px_rgba(20,20,22,0.22)] lg:grid-cols-12">
          {/* Left Editorial Craft Panel (displays cleanly below on mobile, left on desktop) */}
          <aside className="order-2 flex flex-col justify-between bg-obsidian p-7 text-white sm:p-10 lg:order-1 lg:col-span-6 lg:p-11">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8C29D]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bhuleshwar · Mumbai Atelier</span>
              </div>

              <div className="space-y-3">
                <h2 className="font-editorial text-3xl font-medium leading-[1.15] text-white sm:text-[34px]">
                  Thoughtfully Tailored Trousseau &amp; Gifting Care.
                </h2>
                <p className="text-sm leading-relaxed text-[#E3DED5]">
                  Sign in to track active dispatches, download archived PDF tax
                  invoices, manage delivery addresses, and revisit your saved
                  trousseau pieces.
                </p>
              </div>

              {/* 2x2 Real Catalogue Photo Showcase */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {ATELIER_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.src}
                    className="group relative aspect-[4/3] overflow-hidden border border-white/15 bg-black/30"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 1024px) 45vw, 240px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 py-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F2E4CA]">
                        {item.caption}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Boutique Reassurance List */}
            <div className="mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-[#E3DED5]">
              <p className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#D8C29D]"
                  aria-hidden="true"
                />
                <span>Instant PDF bill archive &amp; live WhatsApp concierge</span>
              </p>
              <p className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#D8C29D]"
                  aria-hidden="true"
                />
                <span>Saved wishlists &amp; one-tap wedding/festive re-orders</span>
              </p>
            </div>
          </aside>

          {/* Right Authentication Card */}
          <div className="order-1 relative flex flex-col justify-between bg-canvas p-7 sm:p-10 lg:order-2 lg:col-span-6 lg:p-12">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-champagne/30 via-champagne to-champagne/30"
            />

            <div className="my-auto py-2">{children}</div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-5 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                Encrypted private client access
              </span>
              <span>{config.brandName} · INR Boutique</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
