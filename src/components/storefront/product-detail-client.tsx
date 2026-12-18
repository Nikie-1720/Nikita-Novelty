"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PriceDisplay } from "@/components/shared/price-display";
import { buildWhatsAppClickToChatUrl } from "@/lib/whatsapp-links";
import { cn } from "@/lib/utils";
import type { ProductVariantDetail } from "@/modules/catalogue/catalogue.service";

interface ProductDetailClientProps {
  productId: string;
  productName: string;
  productUrl: string;
  shortDescription: string | null;
  variants: ProductVariantDetail[];
  whatsappNumber: string | null;
  selectedVariantId?: string;
  initialWishlisted?: boolean;
  onVariantSelect?: (variant: ProductVariantDetail) => void;
}

const COLOR_HEX_MAP: Record<string, string> = {
  "emerald green": "#1D8348",
  "forest green": "#195E38",
  "sage green": "#8BA685",
  "pistachio green": "#9BBF8A",
  "aqua green": "#6AC6AA",
  "aqua teal": "#48A8A6",
  "blush pink": "#F2B5C4",
  "pink": "#E79CB3",
  "rose pink": "#E87BA1",
  "rani pink": "#D81B60",
  "mustard yellow": "#E2B227",
  "ivory off-white": "#F6F1E7",
  "ivory": "#F6F1E7",
  "cream beige": "#E8DFCF",
  "beige": "#D5C4A9",
  "champagne beige": "#D3BD9E",
  "antique gold": "#C5A059",
  "gold leaf brocade": "#C6A15B",
  "rose-gold floral brocade": "#D4AF91",
  "peach": "#F5A888",
  "crimson red": "#B81D24",
  "cherry red": "#C82333",
  "red": "#C62828",
  "deep maroon": "#6A1622",
  "wine maroon": "#6D1B2A",
  "maroon": "#6D1B2A",
  "slate grey": "#626973",
  "navy blue": "#1E2D52",
  "clear / white piping": "#E9ECEF",
  "clear / slate grey trim": "#9AA0A6",
  "sky blue": "#8EC5E8",
  "black": "#1C1C1E",
  "champagne cream": "#EAE0C8",
  "deep purple": "#431D58",
  "deep cherry red": "#8E1B24",
  "mint ivory": "#DFEAD8",
  "ivory cream": "#F4EFE6",
  "ivory white": "#F8F6F0",
  "dusty mauve": "#A77A84",
  "champagne gold": "#C8AD7F",
  "slate blue": "#7E8CA4",
  "slate grey-blue": "#8EA1B2",
  "lilac purple": "#A689B6",
  "peacock teal": "#1F6D7C",
  "mustard gold": "#C99626",
  "coral pink": "#EF7F86",
  "baby pink": "#F5BCC9",
  "silver grey": "#B4BBC2",
  "scarlet red": "#C81E27",
  "coral salmon peach": "#ED7B6E",
  "ivory black trellis": "#E6E0D4",
  "chocolate espresso brown": "#4E342E",
  "rosewood mauve": "#A2747D",
  "dove slate grey": "#9AA4AE",
  "royal plum purple": "#4C2858",
  "olive moss green": "#556B2F",
  "mustard straw gold": "#C8A03F",
  "sage mint green": "#9BB89D",
  "deep forest green": "#1D4D2F",
  "ice powder blue": "#B8CFE0",
  "pastel pistachio green": "#A8CF9A",
  "turmeric yellow": "#E0AC28",
  "ivory beige": "#E8DFC9",
  "tangerine floral": "#EA722D",
  "ivory rose floral": "#F4ECE8",
  "black hibiscus floral": "#241E20",
  "aqua pastel floral": "#9ED4D6",
  "sky blue floral": "#74B8D8",
  "teal & gold": "#1B6B68",
  "marigold & pink": "#E06D7E",
  "mustard patina": "#D49B2A",
  "ivory champagne": "#DFD1B4",
  "emerald & cream": "#1D6B4A",
  "natural ivory": "#EFE7DA",
  "midnight peacock": "#1E3F5A",
  "ivory & plum": "#8C6B7C",
  "wine magenta": "#7A1E48",
  "royal navy blue": "#192F6A",
  "aqua floral": "#7DC6B8",
  "rose pink floral": "#DF667D",
  "cream floral": "#E2D5BE",
  "botanical ivory leaf": "#E4D7BD",
  "champagne gold vine": "#C9AA6E",
  "ivory polka": "#EAE0CA",
  "champagne wheat": "#DAC59E",
  "cream ivory": "#EFE5CF",
  "pale lemon yellow": "#E7DF86",
  "seafoam green": "#7CC5AA",
  "butter yellow": "#ECD878",
  "sky aqua blue": "#7DC6DE",
  "ivory gold & blue": "#DCC79C",
  "silver & gold brocade": "#D6CEC0",
  "sage olive green": "#8F9F83",
  "dusty mauve pink": "#BE949E",
  "champagne sand gold": "#CBB282",
};

function getColorSwatchHex(colorName: string): string {
  return COLOR_HEX_MAP[colorName.trim().toLowerCase()] ?? "#C5A059";
}

export function ProductDetailClient({
  productId,
  productName,
  productUrl,
  shortDescription,
  variants,
  whatsappNumber,
  selectedVariantId: controlledVariantId,
  initialWishlisted = false,
  onVariantSelect,
}: ProductDetailClientProps) {
  const router = useRouter();
  const defaultIdx = Math.max(
    0,
    variants.findIndex((v) => v.isDefault)
  );
  const [internalVariantId, setInternalVariantId] = React.useState(
    variants[defaultIdx]?.id ?? variants[0]?.id ?? ""
  );
  const selectedVariantId = controlledVariantId ?? internalVariantId;
  const [quantity, setQuantity] = React.useState(1);
  const [adding, setAdding] = React.useState(false);
  const [wishlisted, setWishlisted] = React.useState(initialWishlisted);
  const [togglingWishlist, setTogglingWishlist] = React.useState(false);
  const [cartFeedback, setCartFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  if (!selectedVariant) {
    return null;
  }

  const inStock = selectedVariant.availableStock > 0;
  const isLowStock =
    inStock &&
    selectedVariant.availableStock <= selectedVariant.lowStockThreshold;
  const maxQty = Math.max(1, selectedVariant.availableStock);

  const waEnquiryUrl = whatsappNumber
    ? buildWhatsAppClickToChatUrl({
        businessPhone: whatsappNumber,
        message: `Hello, I would like to enquire about "${productName}" (${selectedVariant.title}, SKU: ${selectedVariant.sku}).\nProduct link: ${productUrl}`,
      })
    : null;

  const handleVariantChange = (variant: ProductVariantDetail) => {
    setInternalVariantId(variant.id);
    onVariantSelect?.(variant);
    setQuantity(1);
    setCartFeedback(null);
  };

  // Detect whether variants form a clean Size / Colour attribute structure
  const sizeList = Array.from(
    new Set(
      variants
        .map((v) => v.attributes?.size?.trim())
        .filter((s): s is string => Boolean(s))
    )
  );
  const colorList = Array.from(
    new Set(
      variants
        .map((v) => v.attributes?.color?.trim())
        .filter((c): c is string => Boolean(c))
    )
  );
  const pairKeys = new Set(
    variants.map(
      (v) =>
        `${v.attributes?.size?.trim() ?? ""}::${v.attributes?.color?.trim() ?? ""}`
    )
  );
  const useAttributeMatrix =
    variants.length > 1 &&
    pairKeys.size === variants.length &&
    (sizeList.length > 1 || colorList.length > 1);

  const activeSize = selectedVariant.attributes?.size?.trim() ?? sizeList[0] ?? "";
  const activeColor =
    selectedVariant.attributes?.color?.trim() ?? colorList[0] ?? "";

  const selectSize = (nextSize: string) => {
    const match =
      variants.find(
        (v) =>
          v.attributes?.size?.trim() === nextSize &&
          v.attributes?.color?.trim() === activeColor
      ) ?? variants.find((v) => v.attributes?.size?.trim() === nextSize);
    if (match) handleVariantChange(match);
  };

  const selectColor = (nextColor: string) => {
    const match =
      variants.find(
        (v) =>
          v.attributes?.color?.trim() === nextColor &&
          (sizeList.length === 0 || v.attributes?.size?.trim() === activeSize)
      ) ?? variants.find((v) => v.attributes?.color?.trim() === nextColor);
    if (match) handleVariantChange(match);
  };

  const handleAddToCart = async () => {
    if (!inStock) return;
    setAdding(true);
    setCartFeedback(null);

    try {
      const res = await fetch("/api/v1/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: selectedVariant.id,
          quantity,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setCartFeedback({
          type: "error",
          text: json.error?.message ?? "Unable to add item to bag.",
        });
        return;
      }

      setCartFeedback({
        type: "success",
        text: `Added ${quantity} × ${selectedVariant.title} to your bag.`,
      });
      router.refresh();
    } catch {
      setCartFeedback({
        type: "error",
        text: "Network error while adding to bag.",
      });
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (togglingWishlist) return;
    setTogglingWishlist(true);
    try {
      const res = await fetch("/api/v1/wishlist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (res.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(productUrl)}`);
        return;
      }

      const json = (await res.json()) as {
        success: boolean;
        data?: { wishlisted: boolean };
        error?: { message: string };
      };
      if (res.ok && json.success && json.data) {
        setWishlisted(json.data.wishlisted);
      } else {
        setCartFeedback({
          type: "error",
          text: json.error?.message ?? "Unable to update wishlist.",
        });
      }
    } catch {
      setCartFeedback({
        type: "error",
        text: "Network error while updating wishlist.",
      });
    } finally {
      setTogglingWishlist(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            SKU: {selectedVariant.sku}
          </span>
          {!inStock ? (
            <Badge variant="danger">Out of Stock</Badge>
          ) : isLowStock ? (
            <Badge variant="warning">
              Only {selectedVariant.availableStock} Left
            </Badge>
          ) : (
            <Badge variant="success">In Stock</Badge>
          )}
        </div>

        <PriceDisplay
          pricePaise={selectedVariant.pricePaise}
          mrpPaise={selectedVariant.mrpPaise}
          size="lg"
        />
        <p className="text-xs text-ink-muted">Inclusive of applicable taxes</p>

        {shortDescription ? (
          <p className="pt-2 text-sm leading-relaxed text-ink-secondary">
            {shortDescription}
          </p>
        ) : null}
      </div>

      {/* Variant Selector (Size × Colour matrix or flat Option buttons) */}
      {variants.length > 1 ? (
        useAttributeMatrix ? (
          <div className="space-y-4">
            {sizeList.length > 0 ? (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                  Size:{" "}
                  <span className="font-normal text-ink-secondary">
                    {activeSize}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizeList.map((sz) => {
                    const isSelected = sz === activeSize;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => selectSize(sz)}
                        aria-pressed={isSelected}
                        className={cn(
                          "border px-3.5 py-2 text-xs font-medium transition-colors",
                          isSelected
                            ? "border-obsidian bg-obsidian text-white"
                            : "border-hairline bg-canvas text-ink hover:border-obsidian"
                        )}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {colorList.length > 0 ? (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                  Colour:{" "}
                  <span className="font-normal text-ink-secondary">
                    {activeColor}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {colorList.map((clr) => {
                    const isSelected = clr === activeColor;
                    const matchingVar = variants.find(
                      (v) =>
                        v.attributes?.color?.trim() === clr &&
                        (sizeList.length === 0 ||
                          v.attributes?.size?.trim() === activeSize)
                    );
                    const colorOutOfStock =
                      matchingVar !== undefined && matchingVar.availableStock <= 0;
                    return (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => selectColor(clr)}
                        aria-pressed={isSelected}
                        className={cn(
                          "inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors",
                          isSelected
                            ? "border-obsidian bg-obsidian text-white"
                            : "border-hairline bg-canvas text-ink hover:border-obsidian",
                          colorOutOfStock && !isSelected && "opacity-55"
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: getColorSwatchHex(clr) }}
                          aria-hidden="true"
                        />
                        <span>{clr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
              Select Option:{" "}
              <span className="font-normal text-ink-secondary">
                {selectedVariant.title}
              </span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                const variantOutOfStock = variant.availableStock <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleVariantChange(variant)}
                    aria-pressed={isSelected}
                    className={cn(
                      "border px-4 py-2 text-xs font-medium transition-colors",
                      isSelected
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-hairline bg-canvas text-ink hover:border-obsidian",
                      variantOutOfStock && !isSelected && "opacity-55"
                    )}
                  >
                    {variant.title}
                  </button>
                );
              })}
            </div>
          </div>
        )
      ) : null}

      {/* Quantity & Primary Actions */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex h-12 items-center border border-hairline bg-canvas"
            aria-label="Quantity selector"
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!inStock || quantity <= 1}
              aria-label="Decrease quantity"
              className="inline-flex h-full w-11 items-center justify-center text-ink hover:bg-silk disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={!inStock || quantity >= maxQty}
              aria-label="Increase quantity"
              className="inline-flex h-full w-11 items-center justify-center text-ink hover:bg-silk disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            type="button"
            size="lg"
            disabled={!inStock}
            isLoading={adding}
            onClick={handleAddToCart}
            className="flex-1"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {adding
              ? "Adding..."
              : inStock
                ? "Add to Bag"
                : "Currently Unavailable"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-12 w-12"
            onClick={handleToggleWishlist}
            disabled={togglingWishlist}
            aria-busy={togglingWishlist}
            aria-label={wishlisted ? "Saved to wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
          >
            <Heart
              className={cn(
                "h-4 w-4",
                wishlisted && "fill-champagne text-champagne"
              )}
            />
          </Button>
        </div>

        {cartFeedback ? (
          <div
            role={cartFeedback.type === "error" ? "alert" : "status"}
            className={cn(
              "flex items-center justify-between gap-2 border px-3.5 py-2.5 text-xs",
              cartFeedback.type === "success"
                ? "border-success/30 bg-success/10 text-success"
                : "border-danger/30 bg-danger/10 text-danger"
            )}
          >
            <span className="flex items-center gap-2">
              {cartFeedback.type === "success" ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              {cartFeedback.text}
            </span>
            {cartFeedback.type === "success" ? (
              <Link
                href="/cart"
                className="font-semibold underline underline-offset-4"
              >
                View Bag
              </Link>
            ) : null}
          </div>
        ) : null}

        {waEnquiryUrl ? (
          <Button asChild variant="outline" size="lg" className="w-full">
            <a href={waEnquiryUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp about this item
            </a>
          </Button>
        ) : null}
      </div>

      {/* Shipping & Return Summary */}
      <div className="space-y-3 border-t border-hairline pt-6 text-xs text-ink-secondary">
        <div className="flex items-start gap-3">
          <Truck
            className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
            aria-hidden="true"
          />
          <p>
            Dispatched across India with configurable pincode serviceability and
            shipment tracking.
          </p>
        </div>
        <div className="flex items-start gap-3">
          <RotateCcw
            className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
            aria-hidden="true"
          />
          <p>
            Eligible returns &amp; cancellations handled per our published store
            policies.
          </p>
        </div>
      </div>
    </div>
  );
}
