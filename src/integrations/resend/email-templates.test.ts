import { describe, expect, it } from "vitest";
import {
  buildOrderEmailTemplate,
  buildPasswordResetEmailTemplate,
} from "./email-templates";

describe("transactional email templates", () => {
  it("escapes HTML in user-supplied fields and formats INR totals", () => {
    const tpl = buildOrderEmailTemplate({
      brandName: "Atelier <Brand>",
      orderNumber: "ORD-20261129-ABC123",
      recipientName: "Riya <script>alert(1)</script>",
      eventTitle: "Order Confirmed",
      eventSummary: "Your order is confirmed.",
      totalPaise: 249900,
      items: [
        { title: "Silk Saree Cover", quantity: 1, lineTotalPaise: 249900 },
      ],
    });

    expect(tpl.subject).toContain("ORD-20261129-ABC123");
    expect(tpl.html).toContain("₹2,499");
    expect(tpl.html).not.toContain("<script>");
    expect(tpl.html).toContain("&lt;script&gt;");
  });

  it("builds itemized email bill including address and payment details", () => {
    const tpl = buildOrderEmailTemplate({
      brandName: "Nikita Novelty",
      orderNumber: "ORD-20261201-E8B728",
      recipientName: "Riya",
      eventTitle: "Payment Received",
      eventSummary: "Your INR payment has been verified.",
      subtotalPaise: 89900,
      discountPaise: 0,
      shippingPaise: 0,
      totalPaise: 89900,
      paymentMethodLabel: "UPI QR Code",
      paymentReference: "432918273645",
      shippingAddressText: "Bhuleshwar, Mumbai - 400002",
      shopAddressText: "2nd Phofalwadi, Mumbai 400002",
      items: [
        { title: "Potli Bag Design 5", quantity: 1, lineTotalPaise: 89900 },
      ],
    });
    expect(tpl.html).toContain("UPI QR Code");
    expect(tpl.html).toContain("432918273645");
    expect(tpl.html).toContain("Bhuleshwar, Mumbai - 400002");
  });

  it("builds password reset email template", () => {
    const tpl = buildPasswordResetEmailTemplate({
      brandName: "Boutique",
      resetUrl: "https://example.com/reset-password?token=abc",
    });
    expect(tpl.html).toContain("https://example.com/reset-password?token=abc");
  });
});
