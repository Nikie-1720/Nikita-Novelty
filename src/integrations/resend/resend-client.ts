import "server-only";
import { AppError } from "@/lib/errors";

export function getResendConfig() {
  const apiKey =
    process.env.RESEND_API_KEY?.trim() ||
    process.env.API_KEY?.trim() ||
    "";
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "orders@example.com";

  return {
    apiKey,
    fromEmail,
    isConfigured: Boolean(apiKey),
  };
}

/**
 * Sends a transactional email via Resend REST API.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content: string;
  }>;
}): Promise<{ id: string }> {
  const { apiKey, fromEmail, isConfigured } = getResendConfig();
  if (!isConfigured) {
    throw new AppError(
      "RESEND_API_KEY is not configured.",
      503,
      "RESEND_NOT_CONFIGURED"
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
      ...(params.attachments && params.attachments.length > 0
        ? { attachments: params.attachments }
        : {}),
    }),
  });

  const data = (await res.json()) as { id?: string; message?: string };
  if (!res.ok || !data.id) {
    throw new AppError(
      data.message ?? "Resend email delivery failed",
      502,
      "RESEND_API_ERROR"
    );
  }

  return { id: data.id };
}
