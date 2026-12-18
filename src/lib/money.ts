const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats an integer paise amount into a localized INR display string.
 * Throws if passed a non-integer or non-finite value to guard against float drift.
 */
export function formatInrFromPaise(paise: number): string {
  if (!Number.isSafeInteger(paise)) {
    throw new RangeError(`Expected integer paise amount, received: ${paise}`);
  }
  const rupees = paise / 100;
  return inrFormatter.format(rupees);
}

/**
 * Converts rupees to integer paise safely using integer rounding.
 */
export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new RangeError(`Invalid rupee amount: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

/**
 * Computes integer percentage discount (0-100) when MRP exceeds selling price.
 */
export function calculateDiscountPercent(
  pricePaise: number,
  mrpPaise?: number | null
): number | null {
  if (!mrpPaise || mrpPaise <= pricePaise || pricePaise < 0) {
    return null;
  }
  const pct = Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
  return pct > 0 ? pct : null;
}

/**
 * Multiplies unit price in paise by integer quantity safely.
 */
export function calculateLineTotalPaise(
  unitPricePaise: number,
  quantity: number
): number {
  if (!Number.isSafeInteger(unitPricePaise) || unitPricePaise < 0) {
    throw new RangeError(`Invalid unitPricePaise: ${unitPricePaise}`);
  }
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new RangeError(`Invalid quantity: ${quantity}`);
  }
  return unitPricePaise * quantity;
}
