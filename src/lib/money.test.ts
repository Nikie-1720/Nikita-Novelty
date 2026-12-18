import { describe, expect, it } from "vitest";
import {
  calculateDiscountPercent,
  calculateLineTotalPaise,
  formatInrFromPaise,
  rupeesToPaise,
} from "./money";

describe("money utilities (INR integer paise)", () => {
  it("formats integer paise into en-IN INR currency", () => {
    expect(formatInrFromPaise(149900)).toBe("₹1,499");
    expect(formatInrFromPaise(149950)).toBe("₹1,499.5");
    expect(formatInrFromPaise(0)).toBe("₹0");
  });

  it("throws on non-integer paise to prevent float drift", () => {
    expect(() => formatInrFromPaise(149.95)).toThrow(RangeError);
    expect(() => formatInrFromPaise(Number.NaN)).toThrow(RangeError);
  });

  it("converts rupees to integer paise cleanly", () => {
    expect(rupeesToPaise(199.99)).toBe(19999);
    expect(rupeesToPaise(0)).toBe(0);
    expect(() => rupeesToPaise(-10)).toThrow(RangeError);
  });

  it("calculates discount percentages when MRP exceeds selling price", () => {
    expect(calculateDiscountPercent(150000, 200000)).toBe(25);
    expect(calculateDiscountPercent(200000, 200000)).toBeNull();
    expect(calculateDiscountPercent(200000, 150000)).toBeNull();
    expect(calculateDiscountPercent(200000, null)).toBeNull();
  });

  it("computes integer line totals and rejects invalid quantities", () => {
    expect(calculateLineTotalPaise(49900, 3)).toBe(149700);
    expect(() => calculateLineTotalPaise(49900, 0)).toThrow(RangeError);
    expect(() => calculateLineTotalPaise(-100, 2)).toThrow(RangeError);
  });
});
