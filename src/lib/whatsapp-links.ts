/**
 * Normalizes Indian / international phone numbers to digits-only format for WhatsApp API.
 * 10-digit Indian mobile numbers (starting 6-9) are prefixed with "91".
 */
export function normalizeWhatsAppPhone(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[^\d]/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }
  return null;
}

/**
 * Builds a prefilled WhatsApp click-to-chat URL.
 */
export function buildWhatsAppClickToChatUrl(params: {
  businessPhone: string;
  message?: string;
}): string | null {
  const normalized = normalizeWhatsAppPhone(params.businessPhone);
  if (!normalized) return null;
  if (!params.message?.trim()) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(params.message)}`;
}

/**
 * Formats a normalized WhatsApp number for human-readable display.
 */
export function formatWhatsAppDisplay(rawPhone: string | null | undefined): string {
  if (!rawPhone) return "Not configured";
  const normalized = normalizeWhatsAppPhone(rawPhone);
  if (!normalized) return rawPhone;
  if (normalized.length === 12 && normalized.startsWith("91")) {
    return `+91 ${normalized.slice(2, 7)} ${normalized.slice(7)}`;
  }
  return `+${normalized}`;
}
