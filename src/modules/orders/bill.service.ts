import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { formatInrFromPaise } from "@/lib/money";
import { formatIstDateTime } from "@/lib/timezone";
import { renderOrderBillPdfBuffer, type PdfBillData } from "./bill-pdf";

const BILLS_STORAGE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "nikita-novelty", "storage", "bills")
  : path.join(process.cwd(), "storage", "bills");
const SAFE_ORDER_NUM_REGEX = /^[A-Z0-9-]+$/i;

function getSafeBillPaths(orderNumber: string) {
  if (!SAFE_ORDER_NUM_REGEX.test(orderNumber)) {
    throw new NotFoundError("Invalid order reference");
  }
  const base = path.basename(orderNumber);
  return {
    pdfPath: path.join(BILLS_STORAGE_DIR, `${base}.pdf`),
    jsonPath: path.join(BILLS_STORAGE_DIR, `${base}.json`),
    relativePdfPath: `storage/bills/${base}.pdf`,
  };
}

function resolvePublicBaseUrl(): string {
  const configured =
    process.env.APP_URL?.trim().replace(/\/$/, "") ||
    process.env.BETTER_AUTH_URL?.trim().replace(/\/$/, "");
  if (
    configured &&
    (!process.env.VERCEL || !configured.includes("localhost"))
  ) {
    return configured;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/\/$/, "")}`;
  }
  if (process.env.VERCEL) {
    return "https://www.nikitanovelty.shop";
  }
  return configured || "http://localhost:3000";
}

export function formatPaymentMethodLabel(method: string): string {
  switch (method) {
    case "UPI_QR":
      return "UPI QR Code";
    case "CARD":
      return "Credit / Debit Card";
    case "COD":
      return "Cash on Delivery (COD)";
    case "RAZORPAY":
      return "Razorpay Online Payment";
    default:
      return method;
  }
}

function extractPaymentReference(
  payments: Array<{
    provider: string;
    status: string;
    razorpayPaymentId: string | null;
    method: string | null;
    rawMetadata: unknown;
  }>
): string | null {
  const captured =
    payments.find((p) => p.status === "CAPTURED") ?? payments[0] ?? null;
  if (!captured) return null;
  if (captured.razorpayPaymentId) return captured.razorpayPaymentId;

  const meta =
    captured.rawMetadata && typeof captured.rawMetadata === "object"
      ? (captured.rawMetadata as Record<string, unknown>)
      : null;
  if (meta) {
    if (typeof meta.utrReference === "string" && meta.utrReference.trim()) {
      return `UPI UTR: ${meta.utrReference.trim()}`;
    }
    if (typeof meta.referenceId === "string" && meta.referenceId.trim()) {
      const cardSuffix =
        typeof meta.cardLast4 === "string" && meta.cardLast4.trim()
          ? ` (${String(meta.cardBrand ?? "Card")} **** ${meta.cardLast4})`
          : "";
      return `${meta.referenceId.trim()}${cardSuffix}`;
    }
  }
  return null;
}

export function formatBusinessAddressText(raw: unknown): string {
  const addr =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  const line1 =
    typeof addr?.line1 === "string" && addr.line1.trim()
      ? addr.line1.trim()
      : "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar";
  const city =
    typeof addr?.city === "string" && addr.city.trim()
      ? addr.city.trim()
      : "Mumbai";
  const state =
    typeof addr?.state === "string" && addr.state.trim()
      ? addr.state.trim()
      : "Maharashtra";
  const pincode =
    typeof addr?.pincode === "string" && addr.pincode.trim()
      ? addr.pincode.trim()
      : "400002";
  return `${line1}, ${city}, ${state} ${pincode}`;
}

export interface GeneratedOrderBill {
  orderNumber: string;
  invoiceNumber: string;
  filePath: string;
  relativePath: string;
  pdfBuffer: Buffer;
  whatsappText: string;
  shopAddressText: string;
  shippingAddressText: string;
  paymentMethodLabel: string;
  paymentReference: string | null;
}

/**
 * Generates an itemized PDF retail/GST bill for an order and persists both PDF & JSON
 * snapshots inside `<workspace>/storage/bills/` on the server.
 */
export async function saveOrderBillOnServer(
  orderIdOrNumber: string,
  by: "id" | "orderNumber" = "id"
): Promise<GeneratedOrderBill> {
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: by === "id" ? { id: orderIdOrNumber } : { orderNumber: orderIdOrNumber },
      include: {
        items: true,
        address: true,
        payments: { orderBy: { createdAt: "desc" } },
        customer: {
          include: { user: { select: { email: true, name: true } } },
        },
      },
    }),
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!order) {
    throw new NotFoundError("Order not found for bill generation");
  }

  const brandName = settings?.brandName ?? "Nikita Novelty";
  const shopAddressText = formatBusinessAddressText(settings?.businessAddress);
  const supportPhone =
    settings?.whatsappNumber || settings?.supportPhone || "918452831800";
  const supportEmail = settings?.supportEmail ?? "";
  const gstin = settings?.gstin ?? "";

  const invoiceNumber = `INV-${order.orderNumber}`;
  const placedAtIst = formatIstDateTime(order.placedAt);
  const paymentMethodLabel = formatPaymentMethodLabel(order.paymentMethod);
  const paymentReference = extractPaymentReference(order.payments);

  const recipientName =
    order.address?.recipientName ?? order.customer?.user.name ?? "Customer";
  const recipientPhone =
    order.address?.phone ?? order.guestPhone ?? "";
  const recipientEmail =
    order.address?.email ?? order.customer?.user.email ?? order.guestEmail ?? "";

  const shippingAddressText = order.address
    ? [
        order.address.line1,
        order.address.line2,
        order.address.landmark ? `Near ${order.address.landmark}` : null,
        `${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
      ]
        .filter(Boolean)
        .join(", ")
    : "Address on file";

  const billData: PdfBillData = {
    invoiceNumber,
    orderNumber: order.orderNumber,
    placedAtIst,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethodLabel,
    paymentReference,
    couponCode: order.couponCode,
    brandName,
    shopAddressText,
    supportPhone,
    supportEmail,
    gstin,
    taxInclusive: settings?.taxInclusive !== false,
    recipientName,
    recipientPhone,
    recipientEmail,
    shippingAddressText,
    items: order.items.map((i) => ({
      productName: i.productNameSnapshot,
      variantTitle: i.variantTitleSnapshot,
      sku: i.skuSnapshot,
      quantity: i.quantity,
      unitPricePaise: i.unitPricePaise,
      lineTotalPaise: i.lineTotalPaise,
    })),
    subtotalPaise: order.subtotalPaise,
    discountPaise: order.discountPaise,
    shippingPaise: order.shippingPaise,
    totalPaise: order.totalPaise,
  };

  const pdfBuffer = await renderOrderBillPdfBuffer(billData);
  const paths = getSafeBillPaths(order.orderNumber);
  try {
    await mkdir(BILLS_STORAGE_DIR, { recursive: true });

    const jsonSnapshot = {
      ...billData,
      pdfFilePath: paths.relativePdfPath,
      generatedAt: new Date().toISOString(),
    };

    await Promise.all([
      writeFile(paths.pdfPath, pdfBuffer),
      writeFile(paths.jsonPath, JSON.stringify(jsonSnapshot, null, 2), "utf8"),
    ]);
  } catch {
    // Ephemeral / read-only runtimes still serve the generated PDF buffer directly
  }

  const appBase = resolvePublicBaseUrl();
  const orderPortalUrl = `${appBase}/account/orders/${encodeURIComponent(order.orderNumber)}`;

  const itemsText = order.items
    .map(
      (i, idx) =>
        `${idx + 1}. ${i.productNameSnapshot} (${i.variantTitleSnapshot}) x${i.quantity} = ${formatInrFromPaise(i.lineTotalPaise)}`
    )
    .join("\n");

  const whatsappText = [
    `*${brandName} — Order Bill (${invoiceNumber})*`,
    `Hello ${recipientName}, thank you for your order!`,
    ``,
    `*Order No:* ${order.orderNumber}`,
    `*Payment:* ${paymentMethodLabel} (${order.paymentStatus})${paymentReference ? ` · Ref: ${paymentReference}` : ""}`,
    ``,
    `*Items:*`,
    itemsText,
    ``,
    `Subtotal: ${formatInrFromPaise(order.subtotalPaise)}`,
    ...(order.discountPaise > 0
      ? [`Discount: -${formatInrFromPaise(order.discountPaise)}`]
      : []),
    `Shipping: ${order.shippingPaise === 0 ? "Free" : formatInrFromPaise(order.shippingPaise)}`,
    `*Total Paid/Payable:* ${formatInrFromPaise(order.totalPaise)}`,
    ``,
    `*Order & Invoice Portal:* ${orderPortalUrl}`,
    `*Deliver To:* ${shippingAddressText}`,
    `*Shop Address:* ${shopAddressText}`,
  ].join("\n");

  return {
    orderNumber: order.orderNumber,
    invoiceNumber,
    filePath: paths.pdfPath,
    relativePath: paths.relativePdfPath,
    pdfBuffer,
    whatsappText,
    shopAddressText,
    shippingAddressText,
    paymentMethodLabel,
    paymentReference,
  };
}

/**
 * Reads an existing server-stored PDF bill or generates/refreshes it cleanly on demand.
 */
export async function getOrCreateOrderBillPdf(orderNumber: string): Promise<{
  pdfBuffer: Buffer;
  invoiceNumber: string;
}> {
  const generated = await saveOrderBillOnServer(orderNumber, "orderNumber");
  try {
    const pdfBuffer = await readFile(generated.filePath);
    return { pdfBuffer, invoiceNumber: generated.invoiceNumber };
  } catch {
    return {
      pdfBuffer: generated.pdfBuffer,
      invoiceNumber: generated.invoiceNumber,
    };
  }
}
