// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatInrPdf, renderOrderBillPdfBuffer } from "./bill-pdf";

describe("PDF bill generator", () => {
  it("formats INR values using ASCII Rs. prefix for PDF fonts", () => {
    expect(formatInrPdf(89900)).toBe("Rs. 899");
  });

  it("renders a valid non-empty %PDF buffer for an itemized order", async () => {
    const buf = await renderOrderBillPdfBuffer({
      invoiceNumber: "INV-ORD-20261201-E8B728",
      orderNumber: "ORD-20261201-E8B728",
      placedAtIst: "01 Dec 2026, 08:34 pm",
      status: "CONFIRMED",
      paymentStatus: "CAPTURED",
      paymentMethodLabel: "UPI QR Code",
      paymentReference: "UPI-432918273645",
      couponCode: null,
      brandName: "Nikita Novelty",
      shopAddressText: "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai, Maharashtra 400002",
      supportPhone: "918452831800",
      supportEmail: "orders@example.com",
      gstin: "",
      taxInclusive: true,
      recipientName: "Nikita Tiwari",
      recipientPhone: "8446156587",
      recipientEmail: "tiwarinikita868@gmail.com",
      shippingAddressText: "Mumbai, Maharashtra - 400002",
      items: [
        {
          productName: "Potli Bag Design 5",
          variantTitle: "Free Size / Wine Maroon",
          sku: "POT-D5-MRN",
          quantity: 1,
          unitPricePaise: 89900,
          lineTotalPaise: 89900,
        },
      ],
      subtotalPaise: 89900,
      discountPaise: 0,
      shippingPaise: 0,
      totalPaise: 89900,
    });

    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.length).toBeGreaterThan(1000);
    expect(buf.subarray(0, 7).toString("ascii")).toBe("%PDF-1.");
  });
});
