import PDFDocument from "pdfkit";
import { formatInrFromPaise } from "@/lib/money";

/**
 * Formats paise into clean ASCII `Rs. 1,299` so standard PDF Helvetica fonts
 * render every glyph reliably without missing Unicode rupee glyphs.
 */
export function formatInrPdf(paise: number): string {
  return formatInrFromPaise(paise).replace(/₹\s*/g, "Rs. ");
}

function formatIndianDisplayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw;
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
 * Renders a crisp, print-ready A4 PDF Retail Invoice / Order Bill buffer via PDFKit.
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

    // Strict A4 bounds: page width = 595.28pt, 42pt margins on left & right
    const pageLeft = 42;
    const pageRight = 553;
    const contentWidth = pageRight - pageLeft; // 511pt

    // Table & Totals aligned columns strictly within [42 .. 553]
    const colIdxX = pageLeft + 8;
    const colIdxW = 24;
    const colDescX = pageLeft + 38;
    const colDescW = 228;
    const colQtyX = pageLeft + 272;
    const colQtyW = 36;
    const colUnitX = pageLeft + 314;
    const colUnitW = 88;
    const colTotalX = pageLeft + 410;
    const colTotalW = 91; // ends at 42 + 410 + 91 = 543 (10pt right inset inside 553)

    // ── Header Left (Brand & Shop Info) ──────────────────────────────────────
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#9E7F47")
      .text("RETAIL INVOICE & ORDER BILL", pageLeft, 42, { width: 295 });

    doc
      .font("Helvetica-Bold")
      .fontSize(20)
      .fillColor("#111111")
      .text(data.brandName, pageLeft, 56, { width: 295 });

    let leftHeaderY = doc.y + 4;
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#4A4A4A")
      .text(data.shopAddressText, pageLeft, leftHeaderY, { width: 285 });
    leftHeaderY = doc.y + 3;

    const formattedSupportPhone = data.supportPhone
      ? formatIndianDisplayPhone(data.supportPhone)
      : "";
    const contactLine = [
      formattedSupportPhone ? `WhatsApp / Phone: ${formattedSupportPhone}` : null,
      data.supportEmail ? `Email: ${data.supportEmail}` : null,
    ]
      .filter(Boolean)
      .join("   |   ");

    if (contactLine) {
      doc.text(contactLine, pageLeft, leftHeaderY, { width: 295 });
      leftHeaderY = doc.y + 3;
    }
    if (data.gstin) {
      doc
        .font("Helvetica-Bold")
        .fillColor("#111111")
        .text(`GSTIN: ${data.gstin}`, pageLeft, leftHeaderY, { width: 285 });
      leftHeaderY = doc.y + 2;
    }

    // ── Header Right (Invoice Metadata) ──────────────────────────────────────
    const metaX = 348;
    const metaW = pageRight - metaX; // ends cleanly at 553

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(`Bill No: ${data.invoiceNumber}`, metaX, 56, {
        width: metaW,
        align: "right",
      });
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#333333")
      .text(`Order No: ${data.orderNumber}`, metaX, doc.y + 3, {
        width: metaW,
        align: "right",
      })
      .text(`Date (IST): ${data.placedAtIst}`, metaX, doc.y + 2, {
        width: metaW,
        align: "right",
      })
      .text(`Order Status: ${data.status}`, metaX, doc.y + 2, {
        width: metaW,
        align: "right",
      })
      .text(`Payment Status: ${data.paymentStatus}`, metaX, doc.y + 2, {
        width: metaW,
        align: "right",
      });

    const headerBottomY = Math.max(leftHeaderY, doc.y) + 12;
    doc
      .strokeColor("#111111")
      .lineWidth(1.5)
      .moveTo(pageLeft, headerBottomY)
      .lineTo(pageRight, headerBottomY)
      .stroke();

    // ── Customer & Payment Details Card ──────────────────────────────────────
    const boxTopY = headerBottomY + 14;
    const leftBoxX = pageLeft + 14;
    const leftBoxW = 246;
    const splitLineX = pageLeft + 276;
    const rightBoxX = splitLineX + 16;
    const rightBoxW = pageRight - rightBoxX - 12;

    const contactSub = [
      data.recipientPhone
        ? `Phone: ${formatIndianDisplayPhone(data.recipientPhone)}`
        : null,
      data.recipientEmail ? `Email: ${data.recipientEmail}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    doc.font("Helvetica-Bold").fontSize(10);
    const nameH = doc.heightOfString(data.recipientName, { width: leftBoxW });
    doc.font("Helvetica").fontSize(8.5);
    const addrH = doc.heightOfString(data.shippingAddressText, { width: leftBoxW });
    const contactH = contactSub
      ? doc.heightOfString(contactSub, { width: leftBoxW })
      : 0;
    const leftBlockH = 34 + nameH + addrH + contactH;

    doc.font("Helvetica-Bold").fontSize(10);
    const payMethodH = doc.heightOfString(data.paymentMethodLabel, {
      width: rightBoxW,
    });
    doc.font("Helvetica").fontSize(8.5);
    const payRefH = data.paymentReference
      ? doc.heightOfString(`Ref: ${data.paymentReference}`, { width: rightBoxW }) + 4
      : 0;
    const couponH = data.couponCode
      ? doc.heightOfString(`Coupon Applied: ${data.couponCode}`, {
          width: rightBoxW,
        }) + 4
      : 0;
    const rightBlockH = 34 + payMethodH + payRefH + couponH + 14;

    const boxHeight = Math.max(82, leftBlockH, rightBlockH);

    doc
      .rect(pageLeft, boxTopY, contentWidth, boxHeight)
      .fillAndStroke("#FAF9F6", "#E5E2DC");

    doc
      .strokeColor("#E5E2DC")
      .lineWidth(0.75)
      .moveTo(splitLineX, boxTopY + 10)
      .lineTo(splitLineX, boxTopY + boxHeight - 10)
      .stroke();

    // Left column
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#777777")
      .text("BILLED & SHIPPED TO", leftBoxX, boxTopY + 11, {
        width: leftBoxW,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(data.recipientName, leftBoxX, doc.y + 4, { width: leftBoxW });

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#4A4A4A")
      .text(data.shippingAddressText, leftBoxX, doc.y + 3, {
        width: leftBoxW,
      });

    if (contactSub) {
      doc.text(contactSub, leftBoxX, doc.y + 3, { width: leftBoxW });
    }

    // Right column
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#777777")
      .text("PAYMENT DETAILS", rightBoxX, boxTopY + 11, {
        width: rightBoxW,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111111")
      .text(data.paymentMethodLabel, rightBoxX, doc.y + 4, {
        width: rightBoxW,
      });

    if (data.paymentReference) {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor("#4A4A4A")
        .text(`Ref: ${data.paymentReference}`, rightBoxX, doc.y + 3, {
          width: rightBoxW,
        });
    }
    if (data.couponCode) {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor("#1D7236")
        .text(`Coupon Applied: ${data.couponCode}`, rightBoxX, doc.y + 3, {
          width: rightBoxW,
        });
    }
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#666666")
      .text("Currency: INR (Indian Rupee)", rightBoxX, doc.y + 4, {
        width: rightBoxW,
      });

    // ── Line Items Table ─────────────────────────────────────────────────────
    let y = boxTopY + boxHeight + 18;
    const drawTableHeader = (topY: number) => {
      doc.rect(pageLeft, topY, contentWidth, 26).fill("#111111");
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#FFFFFF");
      doc.text("#", colIdxX, topY + 8, { width: colIdxW, align: "center" });
      doc.text("ITEM DESCRIPTION", colDescX, topY + 8, { width: colDescW });
      doc.text("QTY", colQtyX, topY + 8, { width: colQtyW, align: "center" });
      doc.text("UNIT PRICE", colUnitX, topY + 8, {
        width: colUnitW,
        align: "right",
      });
      doc.text("LINE TOTAL", colTotalX, topY + 8, {
        width: colTotalW,
        align: "right",
      });
      return topY + 26;
    };

    y = drawTableHeader(y);

    data.items.forEach((item, idx) => {
      const subtitle = `${item.variantTitle}  |  SKU: ${item.sku}`;
      doc.font("Helvetica-Bold").fontSize(9.5);
      const titleH = doc.heightOfString(item.productName, { width: colDescW });
      doc.font("Helvetica").fontSize(8);
      const subH = doc.heightOfString(subtitle, { width: colDescW });
      const rowH = Math.max(36, titleH + subH + 18);

      if (y + rowH > 690) {
        doc.addPage();
        y = drawTableHeader(42);
      }

      doc
        .rect(pageLeft, y, contentWidth, rowH)
        .fill(idx % 2 === 1 ? "#FAF9F6" : "#FFFFFF");

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#333333")
        .text(String(idx + 1), colIdxX, y + 10, {
          width: colIdxW,
          align: "center",
        });

      doc
        .font("Helvetica-Bold")
        .fontSize(9.5)
        .fillColor("#111111")
        .text(item.productName, colDescX, y + 8, { width: colDescW });

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#666666")
        .text(subtitle, colDescX, doc.y + 2, { width: colDescW });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#111111")
        .text(String(item.quantity), colQtyX, y + 10, {
          width: colQtyW,
          align: "center",
        })
        .text(formatInrPdf(item.unitPricePaise), colUnitX, y + 10, {
          width: colUnitW,
          align: "right",
        });

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor("#111111")
        .text(formatInrPdf(item.lineTotalPaise), colTotalX, y + 10, {
          width: colTotalW,
          align: "right",
        });

      // Vertical table outer frame lines + bottom row divider
      doc
        .strokeColor("#E5E2DC")
        .lineWidth(0.75)
        .moveTo(pageLeft, y)
        .lineTo(pageLeft, y + rowH)
        .moveTo(pageRight, y)
        .lineTo(pageRight, y + rowH)
        .moveTo(pageLeft, y + rowH)
        .lineTo(pageRight, y + rowH)
        .stroke();

      y += rowH;
    });

    // ── Summary & Totals Block ───────────────────────────────────────────────
    if (y + 150 > 780) {
      doc.addPage();
      y = 48;
    }

    const sumBoxX = 314;
    const sumBoxW = pageRight - sumBoxX; // 239pt (ends at 553)
    const labelX = sumBoxX + 12;
    const labelW = 114;
    const valX = colTotalX;
    const valW = colTotalW;

    let sumY = y + 18;

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#555555")
      .text("Subtotal", labelX, sumY, { width: labelW })
      .text(formatInrPdf(data.subtotalPaise), valX, sumY, {
        width: valW,
        align: "right",
      });
    sumY += 18;

    if (data.discountPaise > 0) {
      doc
        .fillColor("#1D7236")
        .text("Discount", labelX, sumY, { width: labelW })
        .text(`-${formatInrPdf(data.discountPaise)}`, valX, sumY, {
          width: valW,
          align: "right",
        });
      sumY += 18;
    }

    doc
      .fillColor("#555555")
      .text("Shipping", labelX, sumY, { width: labelW })
      .text(
        data.shippingPaise === 0 ? "Free" : formatInrPdf(data.shippingPaise),
        valX,
        sumY,
        { width: valW, align: "right" }
      );
    sumY += 16;

    // Highlighted Grand Total bar
    doc
      .rect(sumBoxX, sumY, sumBoxW, 30)
      .fillAndStroke("#FAF9F6", "#111111");

    doc
      .font("Helvetica-Bold")
      .fontSize(10.5)
      .fillColor("#111111")
      .text("Grand Total (INR)", labelX, sumY + 9, { width: labelW })
      .text(formatInrPdf(data.totalPaise), valX, sumY + 9, {
        width: valW,
        align: "right",
      });

    // ── Footer ───────────────────────────────────────────────────────────────
    const footerY = Math.max(sumY + 52, 745);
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
        { width: 235 }
      )
      .text(
        `Thank you for shopping with ${data.brandName}. Digitally generated invoice.`,
        pageLeft + 240,
        footerY + 10,
        { width: contentWidth - 240, align: "right" }
      );

    doc.end();
  });
}
