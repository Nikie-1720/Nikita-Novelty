import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ResilientImage } from "./resilient-image";

describe("ResilientImage", () => {
  it("falls back to direct static URL when optimized image fails to load", () => {
    render(
      <ResilientImage
        src="/catalogue/elephant-bag-group.jpg"
        alt="Elephant Printed Bags"
        width={150}
        height={112}
      />
    );

    const img = screen.getByAltText("Elephant Printed Bags") as HTMLImageElement;
    expect(img.getAttribute("src")).toContain("_next/image");

    fireEvent.error(img);

    const fallbackImg = screen.getByAltText(
      "Elephant Printed Bags"
    ) as HTMLImageElement;
    expect(fallbackImg.getAttribute("src")).toBe(
      "/catalogue/elephant-bag-group.jpg"
    );
  });
});
