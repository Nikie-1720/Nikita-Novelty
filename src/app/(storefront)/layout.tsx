import {
  getActiveCategories,
  getStorefrontConfig,
} from "@/modules/content/store-config.service";
import { getHydratedCart } from "@/modules/cart/cart.service";
import { StorefrontHeader } from "@/components/storefront/storefront-header";
import { StorefrontFooter } from "@/components/storefront/storefront-footer";
import { WhatsAppFloat } from "@/components/storefront/whatsapp-float";
import { ScrollProgressHairline } from "@/components/shared/motion-reveal";

export default async function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ config }, { categories }, cart] = await Promise.all([
    getStorefrontConfig(),
    getActiveCategories(),
    getHydratedCart(),
  ]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-canvas text-ink">
      <ScrollProgressHairline />
      <StorefrontHeader
        brandName={config.brandName}
        announcementText={config.homepageConfig.announcementText}
        categories={categories}
        cartCount={cart.itemCount}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter
        brandName={config.brandName}
        tagline={config.tagline}
        supportEmail={config.supportEmail}
        supportPhone={config.supportPhone}
        whatsappNumber={config.whatsappNumber}
        businessAddress={config.businessAddress}
        categories={categories}
      />
      <WhatsAppFloat
        whatsappNumber={config.whatsappNumber}
        brandName={config.brandName}
      />
    </div>
  );
}
