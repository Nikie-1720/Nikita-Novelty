"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorialBackdrop } from "@/components/storefront/editorial-backdrop";
import { ResilientImage } from "@/components/storefront/resilient-image";
import { cn } from "@/lib/utils";

interface HeroSlideshowProps {
  heroOverline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  videoSrc?: string;
}

const SLIDE_INTERVAL_MS = 8500;
const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSlideshow({
  heroOverline,
  heroTitle,
  heroSubtitle,
  heroCtaLabel,
  heroCtaHref,
  videoSrc = "/videos/hero-showcase.mp4",
}: HeroSlideshowProps) {
  const prefersReduced = useReducedMotion();
  const [activeSlide, setActiveSlide] = React.useState<0 | 1>(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);

  const toggleNext = React.useCallback(() => {
    setActiveSlide((prev) => (prev === 0 ? 1 : 0));
  }, []);

  const togglePrev = React.useCallback(() => {
    setActiveSlide((prev) => (prev === 0 ? 1 : 0));
  }, []);

  React.useEffect(() => {
    if (prefersReduced || isPaused || isHovered) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused, isHovered]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured storefront hero slideshow"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden border-b border-hairline bg-obsidian"
    >
      <div className="relative min-h-[600px] overflow-hidden lg:min-h-[680px]">
        {/* Slide 1 (Default): Continuous Background Video Showcase */}
        <motion.div
          aria-hidden={activeSlide !== 0}
          initial={false}
          animate={{
            x: activeSlide === 0 ? "0%" : "-100%",
            opacity: activeSlide === 0 ? 1 : 0,
          }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.7, ease: LUXURY_EASE }
          }
          className={cn(
            "flex min-h-[600px] w-full items-center bg-obsidian lg:min-h-[680px]",
            activeSlide === 0
              ? "relative z-10"
              : "pointer-events-none absolute inset-0 z-0"
          )}
        >
          {/* Continuous Background Video */}
          <video
            aria-hidden="true"
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          {/* Editorial Scrim for WCAG AA Contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/50 to-obsidian/20"
          />

          <div className="relative mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-12 lg:py-24">
            <div className="max-w-2xl space-y-6 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-champagne-soft">
                Nikita Novelty · Handcrafted Atelier
              </p>
              <h1 className="font-editorial text-4xl font-medium leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[56px]">
                Trousseau Boxes, Silk Covers &amp; Hand-Embroidered Batuas
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-white/85">
                Designed to safeguard fine sarees, ceremonial jewellery, and
                festive gifts with timeless grace.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button asChild variant="champagne" size="lg">
                  <Link
                    href={heroCtaHref}
                    tabIndex={activeSlide === 0 ? 0 : -1}
                  >
                    {heroCtaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white/70 text-white hover:bg-white hover:text-obsidian"
                >
                  <Link
                    href="/categories"
                    tabIndex={activeSlide === 0 ? 0 : -1}
                  >
                    Explore All Collections
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Slide 2: Editorial Lattice & Atelier Curations */}
        <motion.div
          aria-hidden={activeSlide !== 1}
          initial={false}
          animate={{
            x: activeSlide === 1 ? "0%" : "100%",
            opacity: activeSlide === 1 ? 1 : 0,
          }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.7, ease: LUXURY_EASE }
          }
          className={cn(
            "bg-atelier-lattice flex min-h-[600px] w-full items-center lg:min-h-[680px]",
            activeSlide === 1
              ? "relative z-10"
              : "pointer-events-none absolute inset-0 z-0"
          )}
        >
          <EditorialBackdrop />
          <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-12 lg:py-20">
            <div className="space-y-6 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne">
                {heroOverline}
              </p>
              <h2 className="font-editorial text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[56px]">
                {heroTitle}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-ink-secondary">
                {heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button asChild size="lg">
                  <Link
                    href={heroCtaHref}
                    tabIndex={activeSlide === 1 ? 0 : -1}
                  >
                    {heroCtaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link
                    href="/categories"
                    tabIndex={activeSlide === 1 ? 0 : -1}
                  >
                    Browse Categories
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative flex w-full flex-col justify-between gap-4 border border-champagne/40 bg-canvas/90 p-4 shadow-[0_24px_60px_-28px_rgba(17,17,17,0.18)] backdrop-blur-[2px] sm:p-5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  <span>Signature Lookbook</span>
                  <span className="text-champagne">Handcrafted in India</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { src: "/catalogue/saree-embroidered-group.jpg", alt: "Saree Covers", label: "Saree Covers", href: "/categories/saree-cover" },
                    { src: "/catalogue/potli-d1-group.jpg", alt: "Bridal Potli Bags", label: "Potli Bags", href: "/categories/potli-bag" },
                    { src: "/catalogue/batua-group.jpg", alt: "Embroidered Batua", label: "Batua", href: "/categories/batua" },
                    { src: "/catalogue/blouse-cover-group.jpg", alt: "Blouse Covers", label: "Blouse Covers", href: "/categories/blouse-cover" },
                    { src: "/catalogue/bangle-rod-cylindrical-group.jpg", alt: "Jewellery Organizers", label: "Jewellery Boxes", href: "/categories/jewellery-box" },
                    { src: "/catalogue/pooja-bag-group.jpg", alt: "Pooja Bags", label: "Pooja Bags", href: "/categories/pooja-bag" },
                    { src: "/catalogue/pouch-embroidered-group.jpg", alt: "Embroidered Pouches", label: "Pouches", href: "/categories/pouches" },
                    { src: "/catalogue/watch-box-group.jpg", alt: "Watch Boxes", label: "Watch Boxes", href: "/categories/watch-box" },
                    { src: "/catalogue/mens-shirt-cover-clear.jpg", alt: "Shirt & Pant Covers", label: "Shirt Covers", href: "/categories/mens-shirt-cover" },
                    { src: "/catalogue/elephant-bag-group.jpg", alt: "Elephant Printed Bags", label: "Elephant Bags", href: "/categories/elephant-printed-bags" },
                    { src: "/catalogue/designer-bags-group.jpg", alt: "Designer Bags", label: "Designer Bags", href: "/categories/designer-bags" },
                    { src: "/catalogue/jewelry-12pocket-group.jpg", alt: "Gift Boxes", label: "Gift Boxes", href: "/categories/gift-box" },
                  ].map((item) => (
                    <Link
                      key={item.alt}
                      href={item.href}
                      tabIndex={activeSlide === 1 ? 0 : -1}
                      className="group/tile relative aspect-[4/3] overflow-hidden border border-hairline bg-white"
                    >
                      <ResilientImage
                        src={item.src}
                        alt={item.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 30vw, 150px"
                        className="object-contain p-0.5 transition-transform duration-500 group-hover/tile:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/85 via-obsidian/50 to-transparent px-1.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-white">
                        {item.label}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
                  <div>
                    <p className="font-editorial text-lg font-medium text-ink">
                      Bridal Trousseau &amp; Festive Gift Editions
                    </p>
                    <p className="text-xs text-ink-secondary">
                      Wholesale &amp; retail packaging crafted with pearl, zari &amp; silk detail.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom Slider Controls */}
        <div className="pointer-events-none absolute bottom-5 left-0 right-0 z-20">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-12">
            {/* Slide Indicators */}
            <div
              className="pointer-events-auto flex items-center gap-2.5 border border-hairline bg-canvas/90 px-3 py-1.5 backdrop-blur-sm"
              role="tablist"
              aria-label="Choose hero slide"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSlide === 0}
                aria-label="Slide 1: Continuous showcase video"
                onClick={() => setActiveSlide(0)}
                className={cn(
                  "flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] transition-colors",
                  activeSlide === 0
                    ? "text-ink"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                <span>01</span>
                <span
                  className={cn(
                    "h-[2px] transition-all duration-300",
                    activeSlide === 0 ? "w-6 bg-champagne" : "w-3 bg-hairline"
                  )}
                />
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSlide === 1}
                aria-label="Slide 2: Editorial overview"
                onClick={() => setActiveSlide(1)}
                className={cn(
                  "flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] transition-colors",
                  activeSlide === 1
                    ? "text-ink"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                <span>02</span>
                <span
                  className={cn(
                    "h-[2px] transition-all duration-300",
                    activeSlide === 1 ? "w-6 bg-champagne" : "w-3 bg-hairline"
                  )}
                />
              </button>
            </div>

            {/* Prev / Pause / Next Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5 border border-hairline bg-canvas/90 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={togglePrev}
                aria-label="Previous hero slide"
                className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-silk"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-silk"
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleNext}
                aria-label="Next hero slide"
                className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-silk"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
