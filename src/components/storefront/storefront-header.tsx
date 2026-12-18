"use client";

import * as React from "react";
import Link from "next/link";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  ChevronRight,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsHydrated } from "@/lib/use-is-hydrated";
import { useSession } from "@/modules/auth/auth-client";
import type { CategorySummary } from "@/modules/content/store-config.service";

interface StorefrontHeaderProps {
  brandName: string;
  announcementText: string;
  categories: CategorySummary[];
  cartCount?: number;
}

export function StorefrontHeader({
  brandName,
  announcementText,
  categories,
  cartCount = 0,
}: StorefrontHeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const hydrated = useIsHydrated();
  const { data: sessionData } = useSession();
  const signedInName = hydrated ? sessionData?.user?.name : null;

  return (
    <header className="relative z-40 w-full bg-canvas">
      {/* Announcement Bar */}
      <div className="bg-obsidian px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-white">
        <p className="mx-auto max-w-[1440px] truncate">
          <span className="font-semibold text-champagne-soft">{brandName}</span>
          {" · "}
          {announcementText.replace(/^nikita novelty\s*[·|—-]?\s*/i, "")}
        </p>
      </div>

      {/* Primary Header */}
      <div className="border-b border-hairline">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:h-[88px] lg:px-12">
          {/* Left: Mobile Menu + Primary Links */}
          <div className="flex items-center gap-3 lg:flex-1">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[320px] sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle>{brandName}</SheetTitle>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto"
                >
                  <Link
                    href="/shop"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-hairline py-3 text-sm font-medium uppercase tracking-[0.1em] text-ink"
                  >
                    <span>All Collections</span>
                    <ChevronRight className="h-4 w-4 text-ink-muted" />
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between border-b border-hairline py-3 text-sm text-ink-secondary hover:text-ink"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="h-4 w-4 text-ink-muted" />
                    </Link>
                  ))}
                  <div className="mt-6 flex flex-col gap-3 pt-2">
                    <Link
                      href="/about"
                      onClick={() => setMobileOpen(false)}
                      className="text-xs uppercase tracking-[0.1em] text-ink-secondary"
                    >
                      About
                    </Link>
                    <Link
                      href="/contact"
                      onClick={() => setMobileOpen(false)}
                      className="text-xs uppercase tracking-[0.1em] text-ink-secondary"
                    >
                      Contact
                    </Link>
                    <Link
                      href={signedInName ? "/account" : "/login"}
                      onClick={() => setMobileOpen(false)}
                      className="text-xs uppercase tracking-[0.1em] text-ink-secondary"
                    >
                      {signedInName ? `Account (${signedInName})` : "Sign In / Register"}
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            <nav
              aria-label="Primary sections"
              className="hidden items-center gap-6 lg:flex"
            >
              <Link
                href="/shop"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:text-champagne"
              >
                Shop All
              </Link>
              <Link
                href="/categories"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink"
              >
                Categories
              </Link>
              <Link
                href="/about"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink"
              >
                Craft
              </Link>
            </nav>
          </div>

          {/* Center: Clean Bold Brand Wordmark */}
          <div className="flex min-w-0 justify-center">
            <Link
              href="/"
              className="truncate font-editorial text-xl font-bold uppercase tracking-[0.1em] text-ink transition-colors hover:text-champagne sm:text-2xl lg:text-[32px]"
            >
              {brandName}
            </Link>
          </div>

          {/* Right: Search, Account, Wishlist, Cart */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:flex-1">
            <Link
              href="/shop?focus=search"
              aria-label="Search products"
              className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-champagne"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </Link>
            <Link
              href="/account"
              aria-label={signedInName ? `Account (${signedInName})` : "Sign in or manage account"}
              title={signedInName ? `Signed in as ${signedInName}` : "Sign in / Account"}
              className="relative inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-champagne"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {signedInName ? (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2.5 h-1.5 w-1.5 rounded-full bg-champagne"
                />
              ) : null}
            </Link>
            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="hidden h-10 w-10 items-center justify-center text-ink transition-colors hover:text-champagne sm:inline-flex"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </Link>
            <Link
              href="/cart"
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-10 items-center gap-1.5 px-2 text-ink transition-colors hover:text-champagne"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              <span className="tabular-nums text-xs font-semibold">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
