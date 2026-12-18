export interface UpiPaymentPayload {
  upiId: string;
  payeeName: string;
  amountPaise: number;
  orderNumber: string;
  note?: string;
}

export function resolveMerchantUpiConfig(settings: {
  brandName?: string | null;
  whatsappNumber?: string | null;
  upiId?: string | null;
  upiPayeeName?: string | null;
} | null) {
  const envUpiId = process.env.MERCHANT_UPI_ID?.trim() || "";
  const configuredUpiId = settings?.upiId?.trim() || envUpiId;
  const fallbackDigits = (settings?.whatsappNumber ?? "918452831800")
    .replace(/\D/g, "")
    .slice(-10);

  const upiId = configuredUpiId || `${fallbackDigits || "8452831800"}@upi`;
  const payeeName =
    settings?.upiPayeeName?.trim() ||
    settings?.brandName?.trim() ||
    "Nikita Novelty";

  return {
    upiId,
    payeeName,
    isConfiguredVpa: Boolean(configuredUpiId),
  };
}

/**
 * Generates an NPCI-standard `upi://pay` deep link for dynamic INR QR rendering.
 */
export function buildUpiPaymentUri(input: UpiPaymentPayload): string {
  const rupeesFixed = (Math.max(0, input.amountPaise) / 100).toFixed(2);
  const note = input.note?.trim() || `Order ${input.orderNumber}`;
  const params = new URLSearchParams({
    pa: input.upiId.trim(),
    pn: input.payeeName.trim(),
    am: rupeesFixed,
    cu: "INR",
    tr: input.orderNumber,
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}
