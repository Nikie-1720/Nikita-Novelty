import type { Metadata } from "next";
import { Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/storefront/contact-form";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
} from "@/lib/whatsapp-links";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Enquiries",
  description:
    "Reach out for product assistance, trousseau orders, corporate gifting, or order support.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { config } = await getStorefrontConfig();
  const whatsappUrl = config.whatsappNumber
    ? buildWhatsAppClickToChatUrl({
        businessPhone: config.whatsappNumber,
        message: `Hello ${config.brandName}, I have an enquiry.`,
      })
    : null;
  const whatsappDisplay = formatWhatsAppDisplay(config.whatsappNumber);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-12 lg:py-20">
      <div className="mb-12 space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Client Care
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          Contact Us
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Questions about custom sizing, wedding trousseau hampers, or an
          existing order? Send us a note and our team will respond promptly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-4 border border-hairline bg-canvas p-6">
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Direct Channels
            </h2>
            <div className="space-y-4 text-sm text-ink-secondary">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-champagne" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                    Email
                  </p>
                  <p>{config.supportEmail ?? "Configurable in Admin Settings"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-champagne" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                    Phone
                  </p>
                  <p>{config.supportPhone ?? "Configurable in Admin Settings"}</p>
                </div>
              </div>
              {whatsappUrl ? (
                <div className="flex items-start gap-3">
                  <MessageCircle
                    className="mt-0.5 h-4 w-4 text-champagne"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                      WhatsApp ({whatsappDisplay})
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-ink"
                    >
                      Start WhatsApp Chat
                    </a>
                  </div>
                </div>
              ) : null}
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                    Our Shop
                  </p>
                  <p>
                    {config.businessAddress?.line1
                      ? `${config.businessAddress.line1}, ${config.businessAddress.city ?? "Mumbai"} ${config.businessAddress.pincode ?? "400002"}`
                      : "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
