import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import type { ProductVariantDetail } from "@/modules/catalogue/catalogue.service";
import { ProductDetailClient } from "./product-detail-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("ProductDetailClient", () => {
  const variants: ProductVariantDetail[] = [
    {
      id: "var-1",
      sku: "SAR-001-STD",
      title: "Ivory / Single Pack",
      attributes: { color: "Ivory" },
      pricePaise: 99900,
      mrpPaise: 129900,
      isDefault: true,
      availableStock: 8,
      lowStockThreshold: 3,
    },
    {
      id: "var-2",
      sku: "SAR-001-SET3",
      title: "Ivory / Set of 3",
      attributes: { color: "Ivory", pack: "3" },
      pricePaise: 249900,
      mrpPaise: 329900,
      isDefault: false,
      availableStock: 0,
      lowStockThreshold: 3,
    },
  ];

  it("updates SKU, INR pricing, and availability when switching variants", () => {
    render(
      <ProductDetailClient
        productId="prod-1"
        productName="Quilted Saree Cover"
        productUrl="https://example.com/products/quilted-saree-cover"
        shortDescription="Breathable cotton lining."
        variants={variants}
        whatsappNumber="+919800000000"
      />
    );

    expect(screen.getByText("SKU: SAR-001-STD")).toBeInTheDocument();
    expect(screen.getByText("₹999")).toBeInTheDocument();
    expect(screen.getByText("In Stock")).toBeInTheDocument();

    const waLink = screen.getByRole("link", {
      name: /enquire on whatsapp/i,
    });
    expect(waLink).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/919800000000?text=")
    );

    fireEvent.click(screen.getByRole("button", { name: "Ivory / Set of 3" }));

    expect(screen.getByText("SKU: SAR-001-SET3")).toBeInTheDocument();
    expect(screen.getByText("₹2,499")).toBeInTheDocument();
    expect(screen.getByText("Out of Stock")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /currently unavailable/i })
    ).toBeDisabled();
  });

  it("supports Size x Colour selection and emits variant selection callbacks", () => {
    const matrixVariants: ProductVariantDetail[] = [
      {
        id: "m-1",
        sku: "SAR-D1-STD-PNK",
        title: "Standard Pouch (3-4 Sarees) / Pink",
        attributes: { size: "Standard Pouch (3-4 Sarees)", color: "Pink" },
        pricePaise: 34900,
        mrpPaise: 49900,
        isDefault: true,
        availableStock: 10,
        lowStockThreshold: 3,
      },
      {
        id: "m-2",
        sku: "SAR-D1-STD-RED",
        title: "Standard Pouch (3-4 Sarees) / Crimson Red",
        attributes: { size: "Standard Pouch (3-4 Sarees)", color: "Crimson Red" },
        pricePaise: 34900,
        mrpPaise: 49900,
        isDefault: false,
        availableStock: 10,
        lowStockThreshold: 3,
      },
      {
        id: "m-3",
        sku: "SAR-D1-JMB-RED",
        title: "Jumbo Box (6-8 Sarees) / Crimson Red",
        attributes: { size: "Jumbo Box (6-8 Sarees)", color: "Crimson Red" },
        pricePaise: 49900,
        mrpPaise: 69900,
        isDefault: false,
        availableStock: 10,
        lowStockThreshold: 3,
      },
    ];
    const onSelect = vi.fn();

    render(
      <ProductDetailClient
        productId="prod-2"
        productName="Quilted Medallion Saree Cover"
        productUrl="https://example.com/products/medallion-saree-cover"
        shortDescription="Quilted cover with window."
        variants={matrixVariants}
        whatsappNumber={null}
        onVariantSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Crimson Red" }));
    expect(screen.getByText("SKU: SAR-D1-STD-RED")).toBeInTheDocument();
    expect(onSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "m-2" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Jumbo Box (6-8 Sarees)" })
    );
    expect(screen.getByText("SKU: SAR-D1-JMB-RED")).toBeInTheDocument();
    expect(screen.getByText("₹499")).toBeInTheDocument();
    expect(onSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "m-3" })
    );
  });

  it("passes axe-core accessibility validation", async () => {
    const { container } = render(
      <ProductDetailClient
        productId="prod-1"
        productName="Quilted Saree Cover"
        productUrl="https://example.com/products/quilted-saree-cover"
        shortDescription="Breathable cotton lining."
        variants={variants}
        whatsappNumber={null}
      />
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
