import { describe, expect, it } from "vitest";
import { contactEnquirySchema } from "./content.schemas";

describe("contactEnquirySchema", () => {
  it("accepts valid enquiry payload with optional empty phone", () => {
    const parsed = contactEnquirySchema.parse({
      name: "Aarav Mehta",
      email: "aarav@example.com",
      phone: "",
      subject: "Wedding gift boxes",
      message: "Looking for 50 custom gift boxes for a family ceremony.",
    });

    expect(parsed.name).toBe("Aarav Mehta");
    expect(parsed.email).toBe("aarav@example.com");
  });

  it("rejects invalid email and short message", () => {
    expect(() =>
      contactEnquirySchema.parse({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "short",
      })
    ).toThrow();
  });
});
