import { describe, expect, it } from "vitest";
import { productUpsertSchema, categoryUpsertSchema } from "./admin.schemas";

describe("admin catalogue schemas", () => {
  it("validates product creation payload with variants and category IDs", () => {
    const parsed = productUpsertSchema.parse({
      name: "Zari Border Saree Cover",
      slug: "zari-border-saree-cover",
      baseSku: "SAR-ZARI-01",
      status: "ACTIVE",
      categoryIds: ["550e8400-e29b-41d4-a716-446655440000"],
      variants: [
        {
          sku: "SAR-ZARI-01-STD",
          title: "Ivory Standard",
          pricePaise: 129900,
          initialStock: 15,
        },
      ],
    });

    expect(parsed.slug).toBe("zari-border-saree-cover");
    expect(parsed.variants[0]?.pricePaise).toBe(129900);
  });

  it("rejects uppercase or spaces in product/category slugs", () => {
    expect(() =>
      categoryUpsertSchema.parse({
        name: "Saree Covers",
        slug: "Saree Covers",
      })
    ).toThrow();
  });
});
