import "server-only";
import { prisma } from "@/lib/db";
import {
  evaluateCouponEligibility,
  type CouponEvaluationResult,
  type CouponLineItem,
} from "./coupon-calculator";

/**
 * Validates a coupon code against PostgreSQL state and cart items.
 */
export async function validateCouponForCart(
  rawCode: string,
  items: CouponLineItem[],
  customerProfileId: string | null
): Promise<CouponEvaluationResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, reason: "Please enter a coupon code." };
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon) {
    return { valid: false, reason: "Invalid coupon code." };
  }

  let customerRedemptionCount = 0;
  let customerPriorOrdersCount = 0;

  if (customerProfileId) {
    const [redemptions, orders] = await Promise.all([
      prisma.couponRedemption.count({
        where: { couponId: coupon.id, customerId: customerProfileId },
      }),
      prisma.order.count({
        where: {
          customerId: customerProfileId,
          status: { not: "CANCELLED" },
        },
      }),
    ]);
    customerRedemptionCount = redemptions;
    customerPriorOrdersCount = orders;
  }

  return evaluateCouponEligibility(coupon, {
    items,
    customerRedemptionCount,
    customerPriorOrdersCount,
    isGuest: !customerProfileId,
  });
}
