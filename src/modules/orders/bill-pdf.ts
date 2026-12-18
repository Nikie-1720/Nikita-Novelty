import PDFDocument from "pdfkit";
import { formatInrFromPaise } from "@/lib/money";

/**
 * Formats paise into clean ASCII `Rs. 1,299` so standard PDF Helvetica fonts
 * render every glyph reliably without missing Unicode rupee glyphs.
 */
export function formatInrPdf(paise: number): string {
  return formatInrFromPaise(paise).replace(/₹\s*/g, "Rs. ");
}

export interface PdfBillData {
  invoiceNumber: string;
  orderNumber: string;
  placedAtIst: string;
  status: string;
  paymentStatus: string;
  paymentMethodLabel: string;
  paymentReference: string | null;
  couponCode: string | null;
  brandName: string;
  shopAddressText: string;
  supportPhone: string;
  supportEmail: string;
  gstin: string;
  taxInclusive: boolean;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string;
  shippingAddressText: string;
  items: Array<{
    productName: string;
    variantTitle: string;
    sku: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
  }>;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
}

/**
 * Renders a crisp, print-ready A4 PDF Tax Invoice / Order Bill buffer via PDFKit.
 */
export async function renderOrderBillPdfBuffer(
  data: PdfBillData
): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 42,
      info: {
        Title: `Bill ${data.invoiceNumber} — ${data.brandName}`,
        Author: data.brandName,
        Subject: `Order Invoice ${data.orderNumber}`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageLeft = 42;
    const pageRight = 553;
    const contentWidth = pageRight - pageLeft;

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#9E7F47")
      .text("RETAIL INVOICE & ORDER BILL", pageLeft, 42);

    doc
      .font("Helvetica-Bold")
      .fontSize(20)
      .fillColor("#111111")
      .text(data.brandName, pageLeft, 56, { width: 300 });

    let leftHeaderY = doc.y + 4;
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#4A4A4A")
      .text(data.shopAddressText, pageLeft, leftHeaderY, { width: 290 });
    leftHeaderY = doc.y + 2;

    const contactLine = [
      data.supportPhone
        ? `Phone / WhatsApp: +${data.supportPhone.replace(/^\+/, "")}`
        : null,
      data.supportEmail ? `Email: ${data.supportEmail}` : null,
    ]
      .filter(Boolean)
      .join("  |  ");
    if (contactLine) {
      doc.text(contactLine, pageLeft, leftHeaderY, { width: 310 });
      leftHeaderY = doc.y + 2;
    }
    if (data.gstin) {
      doc
        .font("Helvetica-Bold")
        .fillColor("#111111")
        .text(`GSTIN: ${data.gstin}`, pageLeft, leftHeaderY, { width: 290 });
      leftHeaderY = doc.y + 2;
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(`Bill No: ${data.invoiceNumber}`, 360, 56, {
        width: 193,
        align: "right",
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#333333")
      .text(`Order No: ${data.orderNumber}`, 360, doc.y + 3, {
        width: 193,
        align: "right",
      })
      .text(`Date (IST): ${data.placedAtIst}`, 360, doc.y + 2, {
        width: 193,
        align: "right",
      })
      .text(`Order Status: ${data.status}`, 360, doc.y + 2, {
        width: 193,
        align: "right",
      })
      .text(`Payment Status: ${data.paymentStatus}`, 360, doc.y + 2, {
        width: 193,
        align: "right",
      });

    const headerBottomY = Math.max(leftHeaderY, doc.y) + 12;
    doc
      .strokeColor("#111111")
      .lineWidth(1.5)
      .moveTo(pageLeft, headerBottomY)
      .lineTo(pageRight, headerBottomY)
      .stroke();

    const boxTopY = headerBottomY + 14;
    const addrTextHeight = doc.heightOfString(data.shippingAddressText, {
      width: 265,
    });
    const boxHeight = Math.max(76, 46 + addrTextHeight);

    doc
      .rect(pageLeft, boxTopY, contentWidth, boxHeight)
      .fillAndStroke("#FAF9F6", "#E5E2DC");

    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#666666")
      .text("BILLED & SHIPPED TO", pageLeft + 12, boxTopY + 10);

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(data.recipientName, pageLeft + 12, boxTopY + 23, { width: 265 });

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#4A4A4A")
      .text(data.shippingAddressText, pageLeft + 12, doc.y + 2, { width: 265 });

    const contactSub = [
      data.recipientPhone ? `Phone: ${data.recipientPhone}` : null,
      data.recipientEmail ? `Email: ${data.recipientEmail}` : null,
    ]
      .filter(Boolean)
      .join("  |  ");
    if (contactSub) {
      doc.text(contactSub, pageLeft + 12, doc.y + 2, { width: 280 });
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#666666")
      .text("PAYMENT DETAILS", pageLeft + 305, boxTopY + 10);

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(data.paymentMethodLabel, pageLeft + 305, boxTopY + 23, {
        width: 194,
      });

    if (data.paymentReference) {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor("#4A4A4A")
        .text(`Ref: ${data.paymentReference}`, pageLeft + 305, doc.y + 3, {
          width: 194,
        });
    }
    if (data.couponCode) {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor("#1D7236")
        .text(`Coupon Applied: ${data.couponCode}`, pageLeft + 305, doc.y + 3, {
          width: 194,
        });
    }

    let y = boxTopY + boxHeight + 18;
    const drawTableHeader = (topY: number) => {
      doc.rect(pageLeft, topY, contentWidth, 24).fill("#111111");
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#FFFFFF");
      doc.text("#", pageLeft + 8, topY + 7, { width: 24, align: "center" });
      doc.text("ITEM DESCRIPTION", pageLeft + 38, topY + 7, { width: 250 });
      doc.text("QTY", pageLeft + 296, topY + 7, { width: 38, align: "center" });
      doc.text("UNIT PRICE", pageLeft + 340, topY + 7, {
        width: 92,
        align: "right",
      });
      doc.text("LINE TOTAL", pageLeft + 440, topY + 7, {
        width: 102,
        align: "right",
      });
      return topY + 24;
    };

    y = drawTableHeader(y);

    data.items.forEach((item, idx) => {
      const subtitle = `${item.variantTitle}  |  SKU: ${item.sku}`;
      const titleH = doc.heightOfString(item.productName, { width: 250 });
      const subH = doc.heightOfString(subtitle, { width: 250 });
      const rowH = Math.max(34, titleH + subH + 16);

      if (y + rowH > 720) {
        doc.addPage();
        y = drawTableHeader(42);
      }

      if (idx % 2 === 1) {
        doc.rect(pageLeft, y, contentWidth, rowH).fill("#FAF9F6");
      }

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#333333")
        .text(String(idx + 1), pageLeft + 8, y + 9, {
          width: 24,
          align: "center",
        });

      doc
        .font("Helvetica-Bold")
        .fontSize(9.5)
        .fillColor("#111111")
        .text(item.productName, pageLeft + 38, y + 8, { width: 250 });

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#666666")
        .text(subtitle, pageLeft + 38, doc.y + 1, { width: 250 });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#111111")
        .text(String(item.quantity), pageLeft + 296, y + 9, {
          width: 38,
          align: "center",
        })
        .text(formatInrPdf(item.unitPricePaise), pageLeft + 340, y + 9, {
          width: 92,
          align: "right",
        });

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor("#111111")
        .text(formatInrPdf(item.lineTotalPaise), pageLeft + 440, y + 9, {
          width: 102,
          align: "right",
        });

      y += rowH;
      doc
        .strokeColor("#E5E2DC")
        .lineWidth(0.75)
        .moveTo(pageLeft, y)
        .lineTo(pageRight, y)
        .stroke();
    });

    if (y + 130 > 780) {
      doc.addPage();
      y = 48;
    }

    let sumY = y + 16;
    const labelX = 335;
    const valX = 442;
    const valW = 102;

    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor("#555555")
      .text("Subtotal", labelX, sumY, { width: 100 })
      .text(formatInrPdf(data.subtotalPaise), valX, sumY, {
        width: valW,
        align: "right",
      });
    sumY += 18;

    if (data.discountPaise > 0) {
      doc
        .fillColor("#1D7236")
        .text("Discount", labelX, sumY, { width: 100 })
        .text(`-${formatInrPdf(data.discountPaise)}`, valX, sumY, {
          width: valW,
          align: "right",
        });
      sumY += 18;
    }

    doc
      .fillColor("#555555")
      .text("Shipping", labelX, sumY, { width: 100 })
      .text(
        data.shippingPaise === 0 ? "Free" : formatInrPdf(data.shippingPaise),
        valX,
        sumY,
        { width: valW, align: "right" }
      );
    sumY += 14;

    doc
      .strokeColor("#111111")
      .lineWidth(1.2)
      .moveTo(labelX, sumY)
      .lineTo(pageRight, sumY)
      .stroke();
    sumY += 10;

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor("#111111")
      .text("Grand Total (INR)", labelX, sumY, { width: 110 })
      .text(formatInrPdf(data.totalPaise), valX, sumY, {
        width: valW,
        align: "right",
      });

    const footerY = Math.max(sumY + 42, 740);
    doc
      .strokeColor("#E5E2DC")
      .lineWidth(0.75)
      .moveTo(pageLeft, footerY)
      .lineTo(pageRight, footerY)
      .stroke();

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#666666")
      .text(
        data.taxInclusive
          ? "All prices are inclusive of applicable GST."
          : "Applicable taxes summarized per order.",
        pageLeft,
        footerY + 10,
        { width: 240 }
      )
      .text(
        `Computer-generated PDF bill archived on server - ${data.brandName}`,
        pageLeft + 240,
        footerY + 10,
        { width: contentWidth - 240, align: "right" }
      );

    doc.end();
  });
}
