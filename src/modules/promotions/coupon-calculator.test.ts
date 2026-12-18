import { describe, expect, it } from "vitest";
import {
  evaluateCouponEligibility,
  type CouponCandidate,
} from "./coupon-calculator";

const baseCoupon: CouponCandidate = {
  id: "coup-1",
  code: "FESTIVE15",
  discountType: "PERCENTAGE",
  discountValue: 15,
  maxDiscountPaise: 50000, // ₹500 cap
  minOrderPaise: 100000, // ₹1000 min
  usageLimitGlobal: 100,
  usageLimitPerCustomer: 1,
  usageCount: 10,
  firstOrderOnly: false,
  applicableProductIds: [],
  applicableCategoryIds: [],
  startsAt: null,
  expiresAt: null,
  isActive: true,
};

describe("evaluateCouponEligibility", () => {
  it("computes percentage discount capped by maxDiscountPaise", () => {
    const res = evaluateCouponEligibility(baseCoupon, {
      items: [{ productId: "p1", categoryIds: ["c1"], lineTotalPaise: 500000 }],
      customerRedemptionCount: 0,
      customerPriorOrdersCount: 1,
      isGuest: false,
    });

    expect(res).toEqual({
      valid: true,
      couponId: "coup-1",
      code: "FESTIVE15",
      discountPaise: 50000,
      eligibleSubtotalPaise: 500000,
    });
  });

  it("rejects orders below minOrderPaise", () => {
    const res = evaluateCouponEligibility(baseCoupon, {
      items: [{ productId: "p1", categoryIds: ["c1"], lineTotalPaise: 80000 }],
      customerRedemptionCount: 0,
      customerPriorOrdersCount: 0,
      isGuest: false,
    });

    expect(res.valid).toBe(false);
  });

  it("enforces firstOrderOnly and guest sign-in requirements", () => {
    const firstOrderCoupon = { ...baseCoupon, firstOrderOnly: true };

    const guestAttempt = evaluateCouponEligibility(firstOrderCoupon, {
      items: [{ productId: "p1", categoryIds: ["c1"], lineTotalPaise: 200000 }],
      customerRedemptionCount: 0,
      customerPriorOrdersCount: 0,
      isGuest: true,
    });
    expect(guestAttempt.valid).toBe(false);

    const repeatBuyer = evaluateCouponEligibility(firstOrderCoupon, {
      items: [{ productId: "p1", categoryIds: ["c1"], lineTotalPaise: 200000 }],
      customerRedemptionCount: 0,
      customerPriorOrdersCount: 2,
      isGuest: false,
    });
    expect(repeatBuyer.valid).toBe(false);
  });

  it("scopes fixed discount strictly to eligible category items", () => {
    const scopedCoupon: CouponCandidate = {
      ...baseCoupon,
      discountType: "FIXED_PAISE",
      discountValue: 30000,
      maxDiscountPaise: null,
      applicableCategoryIds: ["cat-saree"],
    };

    const res = evaluateCouponEligibility(scopedCoupon, {
      items: [
        { productId: "p1", categoryIds: ["cat-saree"], lineTotalPaise: 20000 },
        { productId: "p2", categoryIds: ["cat-shoe"], lineTotalPaise: 150000 },
      ],
      customerRedemptionCount: 0,
      customerPriorOrdersCount: 0,
      isGuest: false,
    });

    expect(res).toEqual({
      valid: true,
      couponId: "coup-1",
      code: "FESTIVE15",
      discountPaise: 20000, // capped to eligible saree item subtotal
      eligibleSubtotalPaise: 20000,
    });
  });

  it("rejects expired or exhausted coupons", () => {
    const expired = evaluateCouponEligibility(
      { ...baseCoupon, expiresAt: new Date("2020-01-01T00:00:00Z") },
      {
        items: [{ productId: "p1", categoryIds: [], lineTotalPaise: 200000 }],
        customerRedemptionCount: 0,
        customerPriorOrdersCount: 0,
        isGuest: false,
        now: new Date("2026-01-01T00:00:00Z"),
      }
    );
    expect(expired.valid).toBe(false);

    const exhausted = evaluateCouponEligibility(
      { ...baseCoupon, usageLimitGlobal: 10, usageCount: 10 },
      {
        items: [{ productId: "p1", categoryIds: [], lineTotalPaise: 200000 }],
        customerRedemptionCount: 0,
        customerPriorOrdersCount: 0,
        isGuest: false,
      }
    );
    expect(exhausted.valid).toBe(false);
  });
});
