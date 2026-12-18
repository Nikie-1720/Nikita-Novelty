import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import { getActiveCategories } from "@/modules/content/store-config.service";
import { StorefrontHeader } from "@/components/storefront/storefront-header";
import { StorefrontFooter } from "@/components/storefront/storefront-footer";
import { AccountNav } from "@/components/account/account-nav";
import { getHydratedCart } from "@/modules/cart/cart.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSessionContext();
  if (!session) {
    redirect("/login?redirect=/account");
  }

  const [{ config }, { categories }, cart] = await Promise.all([
    getStorefrontConfig(),
    getActiveCategories(),
    getHydratedCart(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <StorefrontHeader
        brandName={config.brandName}
        announcementText={config.homepageConfig.announcementText}
        categories={categories}
        cartCount={cart.itemCount}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <AccountNav
              userName={session.name}
              userEmail={session.email}
            />
          </div>
          <div className="lg:col-span-9">{children}</div>
        </div>
      </main>

      <StorefrontFooter
        brandName={config.brandName}
        tagline={config.tagline}
        supportEmail={config.supportEmail}
        supportPhone={config.supportPhone}
        whatsappNumber={config.whatsappNumber}
        businessAddress={config.businessAddress}
        categories={categories}
      />
    </div>
  );
}
