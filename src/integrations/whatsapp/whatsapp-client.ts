import "server-only";
import { AppError } from "@/lib/errors";
import { normalizeWhatsAppPhone } from "./whatsapp-crypto";

const META_GRAPH_BASE = "https://graph.facebook.com/v21.0";

export function getWhatsAppConfig() {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim() ?? "";
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim() ?? "";

  return {
    phoneNumberId,
    accessToken,
    verifyToken,
    appSecret,
    isConfigured: Boolean(phoneNumberId && accessToken),
  };
}

export interface WhatsAppSendResult {
  messageId: string;
  raw: unknown;
}

/**
 * Sends an approved Meta WhatsApp Business Cloud API template message.
 */
export async function sendWhatsAppTemplateMessage(params: {
  toPhone: string;
  templateName: string;
  languageCode?: string;
  bodyParameters: string[];
}): Promise<WhatsAppSendResult> {
  const { phoneNumberId, accessToken, isConfigured } = getWhatsAppConfig();
  if (!isConfigured) {
    throw new AppError(
      "WhatsApp Cloud API credentials are not configured.",
      503,
      "WHATSAPP_NOT_CONFIGURED"
    );
  }

  const normalizedPhone = normalizeWhatsAppPhone(params.toPhone);
  if (!normalizedPhone) {
    throw new AppError(
      "Invalid recipient WhatsApp phone number.",
      400,
      "INVALID_WHATSAPP_PHONE"
    );
  }

  const res = await fetch(`${META_GRAPH_BASE}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: normalizedPhone,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: params.languageCode ?? "en" },
        components:
          params.bodyParameters.length > 0
            ? [
                {
                  type: "body",
                  parameters: params.bodyParameters.map((text) => ({
                    type: "text",
                    text,
                  })),
                },
              ]
            : [],
      },
    }),
  });

  const data = (await res.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message?: string };
  };

  if (!res.ok || !data.messages?.[0]?.id) {
    throw new AppError(
      data.error?.message ?? "WhatsApp template dispatch failed",
      502,
      "WHATSAPP_API_ERROR"
    );
  }

  return {
    messageId: data.messages[0].id,
    raw: data,
  };
}
