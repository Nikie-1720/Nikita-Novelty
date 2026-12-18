import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import { HeroSlideshow } from "./hero-slideshow";

describe("HeroSlideshow", () => {
  const props = {
    heroOverline: "Curated Craftsmanship",
    heroTitle: "Refined Organization & Trousseau Packaging",
    heroSubtitle: "Crafted saree covers, batuas, and gift boxes.",
    heroCtaLabel: "Explore Collection",
    heroCtaHref: "/shop",
  };

  it("renders continuous video slideshow first (Slide 1) and switches to editorial slide (Slide 2)", async () => {
    render(<HeroSlideshow {...props} />);

    expect(
      screen.getByRole("heading", {
        name: /Trousseau Boxes, Silk Covers/i,
      })
    ).toBeInTheDocument();

    const tab2 = screen.getByRole("tab", {
      name: /Slide 2: Editorial overview/i,
    });
    fireEvent.click(tab2);

    expect(tab2).toHaveAttribute("aria-selected", "true");
    expect(
      await screen.findByRole("heading", {
        name: /Refined Organization & Trousseau Packaging/i,
      })
    ).toBeInTheDocument();
  });

  it("passes axe-core accessibility checks", async () => {
    const { container } = render(<HeroSlideshow {...props} />);
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  }, 15000);
});
