"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, Tag, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInrFromPaise } from "@/lib/money";
import type { HydratedCart } from "@/modules/cart/cart.service";

interface CartViewProps {
  initialCart: HydratedCart;
}

export function CartView({ initialCart }: CartViewProps) {
  const router = useRouter();
  const [cart, setCart] = React.useState(initialCart);
  const [couponInput, setCouponInput] = React.useState("");
  const [busyItemId, setBusyItemId] = React.useState<string | null>(null);
  const [couponBusy, setCouponBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    initialCart.couponError
  );

  const updateQuantity = async (itemId: string, quantity: number) => {
    setBusyItemId(itemId);
    setError(null);
    try {
      const res = await fetch(`/api/v1/cart/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: HydratedCart;
        error?: { message: string };
      };
      if (!res.ok || !json.success || !json.data) {
        setError(json.error?.message ?? "Could not update quantity.");
        return;
      }
      setCart(json.data);
      router.refresh();
    } finally {
      setBusyItemId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setBusyItemId(itemId);
    setError(null);
    try {
      const res = await fetch(`/api/v1/cart/items/${itemId}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: HydratedCart;
      };
      if (res.ok && json.success && json.data) {
        setCart(json.data);
        router.refresh();
      }
    } finally {
      setBusyItemId(null);
    }
  };

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/cart/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim() }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: HydratedCart;
        error?: { message: string };
      };
      if (!res.ok || !json.success || !json.data) {
        setError(json.error?.message ?? "Invalid coupon code.");
        return;
      }
      setCart(json.data);
      setCouponInput("");
      router.refresh();
    } finally {
      setCouponBusy(false);
    }
  };

  const removeCoupon = async () => {
    setCouponBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/cart/coupon", { method: "DELETE" });
      const json = (await res.json()) as {
        success: boolean;
        data?: HydratedCart;
      };
      if (res.ok && json.success && json.data) {
        setCart(json.data);
        router.refresh();
      }
    } finally {
      setCouponBusy(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="border border-hairline bg-alabaster px-6 py-16 text-center">
        <h2 className="font-editorial text-3xl font-medium text-ink">
          Your shopping bag is empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
          Explore handcrafted saree covers, batuas, jewellery boxes, and
          trousseau gift packaging.
        </p>
        <div className="mt-6">
          <Button asChild size="lg">
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Items List */}
      <div className="space-y-4 lg:col-span-8">
        {error ? (
          <div
            role="alert"
            className="border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger"
          >
            {error}
          </div>
        ) : null}

        <div className="divide-y divide-hairline border border-hairline bg-canvas">
          {cart.items.map((item) => {
            const isBusy = busyItemId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden border border-hairline bg-white"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="96px"
                        className="object-contain p-1"
                      />
                    ) : null}
                  </Link>
                  <div className="space-y-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-medium text-ink hover:text-champagne"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-ink-secondary">
                      {item.variantTitle} · SKU: {item.sku}
                    </p>
                    <p className="tabular-nums text-xs text-ink-muted">
                      Unit: {formatInrFromPaise(item.unitPricePaise)}
                    </p>
                    {!item.inStock ? (
                      <p className="text-xs font-medium text-danger">
                        Only {item.availableStock} left in stock — reduce
                        quantity to proceed.
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="inline-flex h-10 items-center border border-hairline">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.productName}`}
                      className="inline-flex h-full w-9 items-center justify-center hover:bg-silk disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= item.availableStock}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.productName}`}
                      className="inline-flex h-full w-9 items-center justify-center hover:bg-silk disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-24 text-right tabular-nums text-sm font-semibold text-ink">
                    {formatInrFromPaise(item.lineTotalPaise)}
                  </p>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.productName}`}
                    className="text-ink-muted hover:text-danger disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary & Coupon */}
      <aside className="space-y-6 border border-hairline bg-alabaster p-6 lg:col-span-4 lg:self-start">
        <h2 className="border-b border-hairline pb-4 font-editorial text-2xl font-medium text-ink">
          Order Summary
        </h2>

        {/* Coupon Box */}
        {cart.couponCode ? (
          <div className="flex items-center justify-between border border-champagne/40 bg-champagne-soft px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 font-semibold text-ink">
              <Tag className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              {cart.couponCode} applied
            </span>
            <button
              type="button"
              disabled={couponBusy}
              onClick={removeCoupon}
              className="text-ink-secondary underline hover:text-ink"
            >
              Remove
            </button>
          </div>
        ) : (
          <form onSubmit={applyCoupon} className="flex gap-2">
            <Input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              aria-label="Coupon code"
            />
            <Button
              type="submit"
              variant="outline"
              isLoading={couponBusy}
              disabled={!couponInput.trim()}
            >
              Apply
            </Button>
          </form>
        )}

        <div className="space-y-2.5 border-t border-hairline pt-4 text-sm">
          <div className="flex justify-between text-ink-secondary">
            <span>
              Subtotal ({cart.itemCount}{" "}
              {cart.itemCount === 1 ? "item" : "items"})
            </span>
            <span className="tabular-nums">
              {formatInrFromPaise(cart.subtotalPaise)}
            </span>
          </div>
          {cart.discountPaise > 0 ? (
            <div className="flex justify-between text-success">
              <span>Coupon Discount</span>
              <span className="tabular-nums">
                -{formatInrFromPaise(cart.discountPaise)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between text-ink-secondary">
            <span>Estimated Shipping</span>
            <span className="tabular-nums">
              {cart.estimatedShippingPaise === 0
                ? "Free"
                : formatInrFromPaise(cart.estimatedShippingPaise)}
            </span>
          </div>
          <div className="flex justify-between border-t border-hairline pt-3 text-base font-semibold text-ink">
            <span>Estimated Total</span>
            <span className="tabular-nums">
              {formatInrFromPaise(cart.estimatedTotalPaise)}
            </span>
          </div>
        </div>

        {cart.hasOutOfStockItems ? (
          <Button disabled size="lg" className="w-full">
            <span>Adjust Out-of-Stock Items</span>
          </Button>
        ) : (
          <Button asChild size="lg" className="w-full">
            <Link href="/checkout">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        )}

        <p className="text-center text-[11px] text-ink-muted">
          You&apos;ll sign in or create an account at checkout to verify stock,
          save your order, and download your invoice.
        </p>
      </aside>
    </div>
  );
}
