import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import type {
  BusinessAddressConfig,
  CategorySummary,
} from "@/modules/content/store-config.service";
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
} from "@/lib/whatsapp-links";

const DEFAULT_SHOP_ADDRESS =
  "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002";

function formatShopAddress(address?: BusinessAddressConfig | null): string {
  if (!address?.line1 && !address?.city && !address?.pincode) {
    return DEFAULT_SHOP_ADDRESS;
  }
  const parts = [
    address.line1,
    address.city && address.pincode
      ? `${address.city} ${address.pincode}`
      : address.city ?? address.pincode,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : DEFAULT_SHOP_ADDRESS;
}

interface StorefrontFooterProps {
  brandName: string;
  tagline: string;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsappNumber?: string | null;
  businessAddress?: BusinessAddressConfig | null;
  categories: CategorySummary[];
}

export function StorefrontFooter({
  brandName,
  tagline,
  supportEmail,
  supportPhone,
  whatsappNumber,
  businessAddress,
  categories,
}: StorefrontFooterProps) {
  const whatsappUrl = whatsappNumber
    ? buildWhatsAppClickToChatUrl({
        businessPhone: whatsappNumber,
        message: `Hello ${brandName}, I would like assistance with your collection.`,
      })
    : null;
  const shopAddressText = formatShopAddress(businessAddress);
  const encodedMapQuery = encodeURIComponent(shopAddressText);
  const googleMapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedMapQuery}`;
  const googleMapsEmbedUrl = `https://www.google.com/maps?q=${encodedMapQuery}&output=embed`;

  return (
    <footer className="border-t border-hairline bg-silk text-ink">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <p className="font-editorial text-2xl font-medium tracking-[0.06em] uppercase">
              {brandName}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-ink-secondary">
              {tagline}
            </p>
            {(supportEmail || supportPhone || whatsappUrl) && (
              <div className="space-y-1 pt-2 text-xs text-ink-secondary">
                {supportEmail ? <p>Email: {supportEmail}</p> : null}
                {supportPhone ? <p>Phone: {supportPhone}</p> : null}
                {whatsappUrl ? (
                  <p>
                    WhatsApp:{" "}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-ink"
                    >
                      {formatWhatsAppDisplay(whatsappNumber)}
                    </a>
                  </p>
                ) : null}
              </div>
            )}
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Collections
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="transition-colors hover:text-ink"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/categories"
                  className="font-medium text-ink underline underline-offset-4"
                >
                  View All Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Client Care
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/about" className="hover:text-ink">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink">
                  Contact &amp; Bulk Enquiries
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-ink">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-ink">
                  Care &amp; Gifting Journal
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-ink">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Policies
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/policies/shipping" className="hover:text-ink">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/policies/cancellation" className="hover:text-ink">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/refunds" className="hover:text-ink">
                  Returns &amp; Refunds
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-ink">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-ink">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Offline Shop Address & Map */}
        <div className="mt-12 grid grid-cols-1 items-center gap-8 border-t border-hairline pt-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-champagne">
              Our Shop · Mumbai
            </p>
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Visit Our Shop
            </h2>
            <div className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                aria-hidden="true"
              />
              <address className="not-italic">{shopAddressText}</address>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-obsidian bg-obsidian px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-champagne hover:bg-champagne"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center border border-hairline bg-canvas px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-obsidian"
                >
                  Directions on WhatsApp
                </a>
              ) : null}
            </div>
          </div>

          <div className="overflow-hidden border border-hairline bg-alabaster lg:col-span-7">
            <iframe
              title={`Map to ${brandName} offline shop at ${shopAddressText}`}
              src={googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-56 w-full border-0 sm:h-64"
            />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 pr-16 text-xs text-ink-muted sm:flex-row sm:items-center sm:pr-20">
          <p>
            &copy; {new Date().getFullYear()} {brandName}. All prices in INR.
          </p>
          <p>Secure Checkout via UPI QR, Cards &amp; COD</p>
        </div>
      </div>
    </footer>
  );
}
