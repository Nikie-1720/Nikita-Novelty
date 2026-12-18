export const BUSINESS_TIMEZONE = "Asia/Kolkata";

const istDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const istDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/**
 * Formats a UTC Date or ISO string in Asia/Kolkata date format.
 */
export function formatIstDate(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return istDateFormatter.format(parsed);
}

/**
 * Formats a UTC Date or ISO string in Asia/Kolkata date-time format.
 */
export function formatIstDateTime(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return istDateTimeFormatter.format(parsed);
}
