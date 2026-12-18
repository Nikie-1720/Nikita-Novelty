import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { PasswordInput } from "./password-input";

describe("PasswordInput", () => {
  it("toggles visibility between masked password and plain text", async () => {
    const { container } = render(
      <div>
        <label htmlFor="test-pw">Password</label>
        <PasswordInput id="test-pw" defaultValue="Secret#123" />
      </div>
    );

    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");

    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(toggle);
    expect(input.type).toBe("text");
    expect(screen.getByRole("button", { name: "Hide password" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input.type).toBe("password");

    const axeResults = await axe.run(container);
    expect(axeResults.violations).toEqual([]);
  });
});
