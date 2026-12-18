import { describe, expect, it } from "vitest";
import { buildGoogleMerchantXml } from "./merchant-feed";

describe("Google Merchant Center XML feed", () => {
  it("generates escaped RSS 2.0 XML with INR price and availability", () => {
    const xml = buildGoogleMerchantXml({
      storeTitle: "Boutique & Co",
      storeUrl: "https://example.com",
      storeDescription: "Organizers & Gifting",
      items: [
        {
          id: "SAR-001",
          title: "Silk Saree Cover <Ivory>",
          description: "Breathable cotton cover.",
          link: "https://example.com/products/silk-saree-cover",
          imageLink: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          availability: "in_stock",
          pricePaise: 149900,
          brand: "Boutique & Co",
          sku: "SAR-001",
          productType: "Saree Covers",
        },
      ],
    });

    expect(xml).toContain("<g:price>1499.00 INR</g:price>");
    expect(xml).toContain("<g:availability>in_stock</g:availability>");
    expect(xml).toContain("Silk Saree Cover &lt;Ivory&gt;");
    expect(xml).toContain("Boutique &amp; Co");
  });
});
