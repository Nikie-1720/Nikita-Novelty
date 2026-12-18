import { describe, expect, it } from "vitest";
import { checkoutSchema } from "./orders.schemas";

describe("checkoutSchema", () => {
  it("validates complete Indian checkout payload", () => {
    const parsed = checkoutSchema.parse({
      recipientName: "Ananya Verma",
      email: "ananya@example.com",
      phone: "9876543210",
      line1: "18 Park Street",
      city: "Kolkata",
      state: "West Bengal",
      pincode: "700016",
      paymentMethod: "RAZORPAY",
      whatsappOptIn: true,
    });

    expect(parsed.paymentMethod).toBe("RAZORPAY");
    expect(parsed.pincode).toBe("700016");
  });

  it("normalizes browser-autofilled leading 0 or +91 spaces in Indian phone numbers", () => {
    const withZero = checkoutSchema.parse({
      recipientName: "Nikita Tiwari",
      email: "tiwari@example.com",
      phone: "08446156587",
      line1: "Sai Nath Nagar Tulinj Road",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "401209",
      paymentMethod: "RAZORPAY",
    });
    expect(withZero.phone).toBe("8446156587");

    const withCountrySpace = checkoutSchema.parse({
      recipientName: "Nikita Tiwari",
      email: "tiwari@example.com",
      phone: "+91 84461-56587",
      line1: "Sai Nath Nagar Tulinj Road",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "401209",
      paymentMethod: "COD",
    });
    expect(withCountrySpace.phone).toBe("8446156587");
  });

  it("accepts UPI_QR, CARD, and COD payment methods with default whatsapp opt-in", () => {
    for (const method of ["UPI_QR", "CARD", "COD"] as const) {
      const parsed = checkoutSchema.parse({
        recipientName: "Ananya Verma",
        email: "ananya@example.com",
        phone: "9876543210",
        line1: "18 Park Street",
        city: "Kolkata",
        state: "West Bengal",
        pincode: "700016",
        paymentMethod: method,
      });
      expect(parsed.paymentMethod).toBe(method);
      expect(parsed.whatsappOptIn).toBe(true);
    }
  });

  it("rejects invalid pincode or unknown payment method", () => {
    expect(() =>
      checkoutSchema.parse({
        recipientName: "Ananya Verma",
        email: "ananya@example.com",
        phone: "9876543210",
        line1: "18 Park Street",
        city: "Kolkata",
        state: "West Bengal",
        pincode: "000000",
        paymentMethod: "RAZORPAY",
      })
    ).toThrow();
  });
});
