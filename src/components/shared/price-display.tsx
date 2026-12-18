import {
  calculateDiscountPercent,
  formatInrFromPaise,
} from "@/lib/money";
import { cn } from "@/lib/utils";

interface PriceDisplayProps {
  pricePaise: number;
  mrpPaise?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Displays tabular INR pricing with optional MRP strikethrough and savings badge.
 */
export function PriceDisplay({
  pricePaise,
  mrpPaise,
  className,
  size = "md",
}: PriceDisplayProps) {
  const discountPct = calculateDiscountPercent(pricePaise, mrpPaise);

  const priceSizeClass =
    size === "lg"
      ? "text-xl font-semibold"
      : size === "sm"
        ? "text-sm font-semibold"
        : "text-base font-semibold";

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2 tabular-nums", className)}>
      <span className={cn("text-ink", priceSizeClass)}>
        {formatInrFromPaise(pricePaise)}
      </span>
      {mrpPaise && mrpPaise > pricePaise ? (
        <span className="text-xs text-ink-muted line-through">
          {formatInrFromPaise(mrpPaise)}
        </span>
      ) : null}
      {discountPct ? (
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-champagne">
          {discountPct}% OFF
        </span>
      ) : null}
    </div>
  );
}
