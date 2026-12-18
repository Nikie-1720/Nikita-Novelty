"use client";

import * as React from "react";
import Link from "next/link";
import {
  ProductCard,
  type ProductCardData,
} from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";

interface WishlistGridProps {
  initialItems: ProductCardData[];
}

export function WishlistGrid({ initialItems }: WishlistGridProps) {
  const [items, setItems] = React.useState(initialItems);

  const handleToggle = async (productId: string) => {
    const res = await fetch("/api/v1/wishlist/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== productId));
    }
  };

  if (items.length === 0) {
    return (
      <div className="border border-hairline bg-alabaster p-12 text-center">
        <p className="font-editorial text-2xl font-medium text-ink">
          Your wishlist is empty
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
          Save your favourite saree covers, batuas, and gift boxes to revisit
          anytime.
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href="/shop">Explore Collections</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
      {items.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted
          onToggleWishlist={handleToggle}
        />
      ))}
    </div>
  );
}
