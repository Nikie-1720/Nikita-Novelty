export interface ShippingRuleConfig {
  flatShippingPaise: number;
  freeShippingThresholdPaise: number | null;
}

const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

/**
 * Validates whether a string is a structurally valid 6-digit Indian pincode.
 */
export function isValidIndianPincode(pincode: string): boolean {
  return PINCODE_REGEX.test(pincode.trim());
}

/**
 * Calculates shipping fee in integer paise using store rules.
 */
export function calculateShippingFeePaise(
  netSubtotalPaise: number,
  config: ShippingRuleConfig
): number {
  if (netSubtotalPaise <= 0) {
    return 0;
  }
  if (
    config.freeShippingThresholdPaise !== null &&
    netSubtotalPaise >= config.freeShippingThresholdPaise
  ) {
    return 0;
  }
  return Math.max(0, config.flatShippingPaise);
}
