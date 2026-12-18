import { formatInrFromPaise } from "@/lib/money";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildOrderEmailTemplate(params: {
  brandName: string;
  orderNumber: string;
  recipientName: string;
  eventTitle: string;
  eventSummary: string;
  totalPaise: number;
  items: Array<{ title: string; quantity: number; lineTotalPaise: number }>;
  trackingLine?: string | null;
  subtotalPaise?: number;
  discountPaise?: number;
  shippingPaise?: number;
  paymentMethodLabel?: string;
  paymentReference?: string | null;
  shippingAddressText?: string;
  shopAddressText?: string;
}) {
  const brand = escapeHtml(params.brandName);
  const recipient = escapeHtml(params.recipientName);
  const orderNum = escapeHtml(params.orderNumber);
  const title = escapeHtml(params.eventTitle);
  const summary = escapeHtml(params.eventSummary);

  const itemRowsHtml = params.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e5e2dc;">${escapeHtml(
          i.title
        )} &times; ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #e5e2dc;text-align:right;">${formatInrFromPaise(
          i.lineTotalPaise
        )}</td></tr>`
    )
    .join("");

  const trackingHtml = params.trackingLine
    ? `<p style="margin:16px 0;padding:12px;background:#faf9f6;border:1px solid #e5e2dc;font-size:13px;">${escapeHtml(
        params.trackingLine
      )}</p>`
    : "";

  const breakdownRows: string[] = [];
  if (typeof params.subtotalPaise === "number") {
    breakdownRows.push(
      `<tr><td style="padding:6px 0 0;color:#525252;">Subtotal</td><td style="padding:6px 0 0;text-align:right;color:#525252;">${formatInrFromPaise(
        params.subtotalPaise
      )}</td></tr>`
    );
  }
  if (typeof params.discountPaise === "number" && params.discountPaise > 0) {
    breakdownRows.push(
      `<tr><td style="padding:4px 0 0;color:#1d7236;">Discount</td><td style="padding:4px 0 0;text-align:right;color:#1d7236;">-${formatInrFromPaise(
        params.discountPaise
      )}</td></tr>`
    );
  }
  if (typeof params.shippingPaise === "number") {
    breakdownRows.push(
      `<tr><td style="padding:4px 0 0;color:#525252;">Shipping</td><td style="padding:4px 0 0;text-align:right;color:#525252;">${
        params.shippingPaise === 0
          ? "Free"
          : formatInrFromPaise(params.shippingPaise)
      }</td></tr>`
    );
  }

  const metaDetailsHtml = [
    params.paymentMethodLabel
      ? `<p style="margin:4px 0;font-size:12px;color:#525252;"><strong>Payment:</strong> ${escapeHtml(
          params.paymentMethodLabel
        )}${
          params.paymentReference
            ? ` (Ref: ${escapeHtml(params.paymentReference)})`
            : ""
        }</p>`
      : "",
    params.shippingAddressText
      ? `<p style="margin:4px 0;font-size:12px;color:#525252;"><strong>Delivery Address:</strong> ${escapeHtml(
          params.shippingAddressText
        )}</p>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const footerHtml = params.shopAddressText
    ? `<p style="margin:20px 0 0;padding-top:12px;border-top:1px solid #e5e2dc;font-size:11px;color:#737373;">${brand} · ${escapeHtml(
        params.shopAddressText
      )}</p>`
    : "";

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#111111;background:#ffffff;border:1px solid #e5e2dc;">
    <p style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#9e7f47;margin:0 0 8px;">${brand}</p>
    <h1 style="font-size:24px;font-weight:500;margin:0 0 12px;">${title}</h1>
    <p style="font-size:14px;color:#525252;line-height:1.5;">Hello ${recipient},</p>
    <p style="font-size:14px;color:#525252;line-height:1.5;">${summary}</p>
    <p style="font-size:13px;font-weight:600;margin:16px 0 6px;">Order / Bill Reference: ${orderNum}</p>
    ${metaDetailsHtml}
    ${trackingHtml}
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:12px;">
      ${itemRowsHtml}
      ${breakdownRows.join("")}
      <tr>
        <td style="padding:12px 0 0;font-weight:700;">Total (INR)</td>
        <td style="padding:12px 0 0;font-weight:700;text-align:right;">${formatInrFromPaise(
          params.totalPaise
        )}</td>
      </tr>
    </table>
    ${footerHtml}
  </div>`;

  const itemsText = params.items
    .map((i) => `- ${i.title} x ${i.quantity}: ${formatInrFromPaise(i.lineTotalPaise)}`)
    .join("\n");

  const text = [
    `${params.brandName} — ${params.eventTitle}`,
    `Hello ${params.recipientName},`,
    params.eventSummary,
    `Order: ${params.orderNumber}`,
    ...(params.paymentMethodLabel
      ? [
          `Payment: ${params.paymentMethodLabel}${
            params.paymentReference ? ` (Ref: ${params.paymentReference})` : ""
          }`,
        ]
      : []),
    ...(params.shippingAddressText
      ? [`Delivery Address: ${params.shippingAddressText}`]
      : []),
    "",
    "Items:",
    itemsText,
    `Total: ${formatInrFromPaise(params.totalPaise)}`,
    ...(params.trackingLine ? [params.trackingLine] : []),
    ...(params.shopAddressText ? [`\n${params.shopAddressText}`] : []),
  ].join("\n");

  return {
    subject: `${params.brandName}: ${params.eventTitle} Bill (${params.orderNumber})`,
    html,
    text,
  };
}

export function buildPasswordResetEmailTemplate(params: {
  brandName: string;
  resetUrl: string;
}) {
  const brand = escapeHtml(params.brandName);
  const url = escapeHtml(params.resetUrl);
  return {
    subject: `${params.brandName}: Reset your password`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;">
      <p style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#9e7f47;">${brand}</p>
      <h1 style="font-size:22px;font-weight:500;">Reset Your Password</h1>
      <p style="font-size:14px;color:#525252;">Click the button below to choose a new password. If you did not request this, you can safely ignore this email.</p>
      <p style="margin:24px 0;"><a href="${url}" style="display:inline-block;background:#111111;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;">Reset Password</a></p>
    </div>`,
    text: `Reset your ${params.brandName} password: ${params.resetUrl}`,
  };
}
