import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/storefront/checkout-form";
import { Button } from "@/components/ui/button";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { getCheckoutContext } from "@/modules/orders/orders.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const session = await getServerSessionContext();
  if (!session) {
    redirect("/login?redirect=/checkout");
  }

  let ctx;
  try {
    ctx = await getCheckoutContext();
  } catch {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
        <div className="border border-hairline bg-alabaster px-6 py-16 text-center">
          <h1 className="font-editorial text-2xl font-medium text-ink">
            Checkout Temporarily Unavailable
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            We are temporarily unable to load your checkout session. Please try
            refreshing in a moment or return to your shopping bag.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/cart">Return to Bag</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <div className="mb-8 space-y-2 border-b border-hairline pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Secure Checkout
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
          Delivery &amp; Payment
        </h1>
      </div>

      {ctx.cart.items.length === 0 ? (
        <div className="border border-hairline bg-alabaster px-6 py-16 text-center">
          <h2 className="font-editorial text-2xl font-medium text-ink">
            Your bag is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Add products to your shopping bag before proceeding to checkout.
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/shop">Explore Shop</Link>
            </Button>
          </div>
        </div>
      ) : (
        <CheckoutForm
          cart={ctx.cart}
          customer={ctx.customer}
          addresses={ctx.addresses}
          codEnabled={ctx.codEnabled}
          codMaxPaise={ctx.codMaxPaise}
          upiConfig={ctx.upiConfig}
          razorpayEnabled={ctx.razorpayEnabled}
          razorpayTestMode={ctx.razorpayTestMode}
        />
      )}
    </div>
  );
}
