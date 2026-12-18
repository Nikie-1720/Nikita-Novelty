import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import { ProductCard } from "./product-card";

describe("ProductCard component", () => {
  const sampleProduct = {
    id: "prod-1",
    name: "Handcrafted Silk Saree Cover",
    slug: "handcrafted-silk-saree-cover",
    categoryName: "Saree Covers",
    pricePaise: 149900,
    mrpPaise: 199900,
    primaryImageUrl: null,
    primaryImageAlt: null,
    inStock: true,
    isFeatured: true,
  };

  it("renders product title, category, INR price, MRP, and discount", () => {
    render(<ProductCard product={sampleProduct} />);

    expect(screen.getByText("Saree Covers")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Handcrafted Silk Saree Cover" })
    ).toBeInTheDocument();
    expect(screen.getByText("₹1,499")).toBeInTheDocument();
    expect(screen.getByText("₹1,999")).toBeInTheDocument();
    expect(screen.getByText("25% OFF")).toBeInTheDocument();
    expect(screen.getByText("Featured")).toBeInTheDocument();
  });

  it("triggers wishlist callback with accessible button state", () => {
    const onToggleWishlist = vi.fn();
    render(
      <ProductCard
        product={sampleProduct}
        isWishlisted={false}
        onToggleWishlist={onToggleWishlist}
      />
    );

    const btn = screen.getByRole("button", {
      name: /save handcrafted silk saree cover to wishlist/i,
    });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(onToggleWishlist).toHaveBeenCalledWith("prod-1");
  });

  it("passes axe-core accessibility checks", async () => {
    const { container } = render(
      <ProductCard
        product={sampleProduct}
        isWishlisted={true}
        onToggleWishlist={vi.fn()}
      />
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
