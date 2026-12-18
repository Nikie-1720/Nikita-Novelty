import type { DiscountType } from "@prisma/client";

export interface CouponCandidate {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  usageLimitGlobal: number | null;
  usageLimitPerCustomer: number;
  usageCount: number;
  firstOrderOnly: boolean;
  applicableProductIds: string[];
  applicableCategoryIds: string[];
  startsAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
}

export interface CouponLineItem {
  productId: string;
  categoryIds: string[];
  lineTotalPaise: number;
}

export interface CouponEvaluationContext {
  items: CouponLineItem[];
  customerRedemptionCount: number;
  customerPriorOrdersCount: number;
  isGuest: boolean;
  now?: Date;
}

export type CouponEvaluationResult =
  | {
      valid: true;
      couponId: string;
      code: string;
      discountPaise: number;
      eligibleSubtotalPaise: number;
    }
  | {
      valid: false;
      reason: string;
    };

/**
 * Pure deterministic coupon eligibility & INR paise discount calculator.
 */
export function evaluateCouponEligibility(
  coupon: CouponCandidate,
  context: CouponEvaluationContext
): CouponEvaluationResult {
  const now = context.now ?? new Date();

  if (!coupon.isActive) {
    return { valid: false, reason: "This coupon is no longer active." };
  }
  if (coupon.startsAt && now < coupon.startsAt) {
    return { valid: false, reason: "This coupon is not active yet." };
  }
  if (coupon.expiresAt && now > coupon.expiresAt) {
    return { valid: false, reason: "This coupon has expired." };
  }
  if (
    coupon.usageLimitGlobal !== null &&
    coupon.usageCount >= coupon.usageLimitGlobal
  ) {
    return { valid: false, reason: "This coupon has reached its usage limit." };
  }
  if (context.customerRedemptionCount >= coupon.usageLimitPerCustomer) {
    return {
      valid: false,
      reason: "You have already used this coupon the maximum number of times.",
    };
  }
  if (coupon.firstOrderOnly) {
    if (context.isGuest) {
      return {
        valid: false,
        reason: "Sign in to apply first-order exclusive coupons.",
      };
    }
    if (context.customerPriorOrdersCount > 0) {
      return {
        valid: false,
        reason: "This coupon is valid on your first order only.",
      };
    }
  }

  const cartSubtotalPaise = context.items.reduce(
    (sum, item) => sum + item.lineTotalPaise,
    0
  );

  if (cartSubtotalPaise < coupon.minOrderPaise) {
    return {
      valid: false,
      reason: `Minimum order value of ₹${Math.ceil(coupon.minOrderPaise / 100)} is required.`,
    };
  }

  const hasProductScope = coupon.applicableProductIds.length > 0;
  const hasCategoryScope = coupon.applicableCategoryIds.length > 0;

  const eligibleItems = context.items.filter((item) => {
    if (!hasProductScope && !hasCategoryScope) {
      return true;
    }
    const matchesProduct =
      hasProductScope && coupon.applicableProductIds.includes(item.productId);
    const matchesCategory =
      hasCategoryScope &&
      item.categoryIds.some((cid) =>
        coupon.applicableCategoryIds.includes(cid)
      );
    return matchesProduct || matchesCategory;
  });

  const eligibleSubtotalPaise = eligibleItems.reduce(
    (sum, item) => sum + item.lineTotalPaise,
    0
  );

  if (eligibleSubtotalPaise <= 0) {
    return {
      valid: false,
      reason: "This coupon does not apply to the items in your bag.",
    };
  }

  let discountPaise = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discountPaise = Math.round(
      (eligibleSubtotalPaise * coupon.discountValue) / 100
    );
    if (
      coupon.maxDiscountPaise !== null &&
      discountPaise > coupon.maxDiscountPaise
    ) {
      discountPaise = coupon.maxDiscountPaise;
    }
  } else {
    discountPaise = coupon.discountValue;
  }

  discountPaise = Math.max(0, Math.min(discountPaise, eligibleSubtotalPaise));

  return {
    valid: true,
    couponId: coupon.id,
    code: coupon.code,
    discountPaise,
    eligibleSubtotalPaise,
  };
}
