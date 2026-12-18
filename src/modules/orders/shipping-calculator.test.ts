import { describe, expect, it } from "vitest";
import {
  calculateShippingFeePaise,
  isValidIndianPincode,
} from "./shipping-calculator";

describe("shipping calculator", () => {
  it("validates 6-digit Indian pincodes", () => {
    expect(isValidIndianPincode("400001")).toBe(true);
    expect(isValidIndianPincode("110001")).toBe(true);
    expect(isValidIndianPincode("010001")).toBe(false);
    expect(isValidIndianPincode("40001")).toBe(false);
  });

  it("applies flat shipping below threshold and free shipping at/above threshold", () => {
    const rule = {
      flatShippingPaise: 9900,
      freeShippingThresholdPaise: 149900,
    };

    expect(calculateShippingFeePaise(100000, rule)).toBe(9900);
    expect(calculateShippingFeePaise(149900, rule)).toBe(0);
    expect(calculateShippingFeePaise(250000, rule)).toBe(0);
    expect(calculateShippingFeePaise(0, rule)).toBe(0);
  });
});
