import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { CategoryMarquee } from "./category-marquee";

describe("CategoryMarquee", () => {
  const categories = [
    {
      id: "cat-1",
      name: "Saree Covers",
      slug: "saree-cover",
      description: "Silk storage",
      imageUrl: null,
    },
    {
      id: "cat-2",
      name: "Batua",
      slug: "batua",
      description: "Traditional potli",
      imageUrl: null,
    },
  ];

  it("renders links for categories in the moving showcase", () => {
    render(<CategoryMarquee categories={categories} />);
    expect(
      screen.getByRole("link", { name: /Saree Covers/i })
    ).toHaveAttribute("href", "/categories/saree-cover");
    expect(screen.getByRole("link", { name: /Batua/i })).toHaveAttribute(
      "href",
      "/categories/batua"
    );
  });

  it("passes axe-core accessibility checks", async () => {
    const { container } = render(<CategoryMarquee categories={categories} />);
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  }, 15000);
});
