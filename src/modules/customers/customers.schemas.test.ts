import { describe, expect, it } from "vitest";
import { addressSchema, updateProfileSchema } from "./customers.schemas";

describe("customers schemas", () => {
  it("validates Indian mobile numbers and 6-digit pincodes", () => {
    const addr = addressSchema.parse({
      label: "Home",
      recipientName: "Riya Sharma",
      phone: "+91 9876543210",
      line1: "42 Marine Drive",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      isDefault: true,
    });

    expect(addr.country).toBe("IN");
    expect(addr.pincode).toBe("400001");
  });

  it("rejects invalid Indian pincodes starting with 0", () => {
    expect(() =>
      addressSchema.parse({
        recipientName: "Riya Sharma",
        phone: "9876543210",
        line1: "42 Marine Drive",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "012345",
      })
    ).toThrow();
  });

  it("validates profile update payloads", () => {
    const profile = updateProfileSchema.parse({
      name: "Riya Sharma",
      phone: "9876543210",
      whatsappOptIn: true,
    });
    expect(profile.whatsappOptIn).toBe(true);
  });
});
