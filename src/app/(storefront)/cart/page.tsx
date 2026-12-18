import type { Metadata } from "next";
import { CartView } from "@/components/storefront/cart-view";
import { getHydratedCart } from "@/modules/cart/cart.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const cart = await getHydratedCart();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <div className="mb-8 space-y-2 border-b border-hairline pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Your Selection
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
          Shopping Bag
        </h1>
      </div>

      <CartView initialCart={cart} />
    </div>
  );
}
