import "server-only";

type LogLevel = "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "password",
  "secret",
  "token",
  "authorization",
  "razorpay_signature",
  "x-razorpay-signature",
  "x-hub-signature-256",
]);

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> {
  if (!meta) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function logStructured(
  level: LogLevel,
  event: string,
  meta?: Record<string, unknown>
) {
  const payload = {
    timestampUtc: new Date().toISOString(),
    level,
    event,
    ...sanitizeMeta(meta),
  };

  if (level === "error") {
    console.error(JSON.stringify(payload));
  } else if (level === "warn") {
    console.warn(JSON.stringify(payload));
  } else {
    console.info(JSON.stringify(payload));
  }
}
