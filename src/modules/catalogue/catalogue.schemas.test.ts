import { describe, expect, it } from "vitest";
import { productListQuerySchema } from "./catalogue.schemas";

describe("productListQuerySchema", () => {
  it("applies default sort, page, and limit", () => {
    const parsed = productListQuerySchema.parse({});
    expect(parsed.sort).toBe("featured");
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(12);
  });

  it("coerces numeric filters and boolean flags safely", () => {
    const parsed = productListQuerySchema.parse({
      category: "saree-cover",
      minPriceRupees: "500",
      maxPriceRupees: "2500",
      inStock: "true",
      sort: "price_asc",
      page: "2",
      limit: "24",
    });

    expect(parsed.category).toBe("saree-cover");
    expect(parsed.minPriceRupees).toBe(500);
    expect(parsed.maxPriceRupees).toBe(2500);
    expect(parsed.inStock).toBe(true);
    expect(parsed.sort).toBe("price_asc");
    expect(parsed.page).toBe(2);
    expect(parsed.limit).toBe(24);
  });

  it("rejects out-of-range page limits and unknown sort values", () => {
    expect(() => productListQuerySchema.parse({ limit: "200" })).toThrow();
    expect(() => productListQuerySchema.parse({ sort: "invalid" })).toThrow();
  });
});
