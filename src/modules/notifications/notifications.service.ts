import "server-only";
import type { Prisma, RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatInrFromPaise } from "@/lib/money";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/lib/errors";
import { recordAuditLog } from "@/modules/audit/audit.service";
import {
  getResendConfig,
  sendTransactionalEmail,
} from "@/integrations/resend/resend-client";
import { buildOrderEmailTemplate } from "@/integrations/resend/email-templates";
import {
  getWhatsAppConfig,
  sendWhatsAppTemplateMessage,
} from "@/integrations/whatsapp/whatsapp-client";
import {
  normalizeWhatsAppPhone,
  verifyWhatsAppWebhookSignature,
} from "@/integrations/whatsapp/whatsapp-crypto";
import { saveOrderBillOnServer } from "@/modules/orders/bill.service";

export type OrderNotificationEventType =
  | "ORDER_CONFIRMED"
  | "PAYMENT_SUCCESSFUL"
  | "PAYMENT_FAILED"
  | "ORDER_SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "ORDER_DELIVERED"
  | "ORDER_CANCELLED"
  | "REFUND_PROCESSED";

const EVENT_COPY: Record<
  OrderNotificationEventType,
  { title: string; summary: string; waTemplate: string }
> = {
  ORDER_CONFIRMED: {
    title: "Order Confirmed",
    summary: "Thank you for your order. Our team is preparing your items for dispatch.",
    waTemplate: "order_confirmed",
  },
  PAYMENT_SUCCESSFUL: {
    title: "Payment Received",
    summary: "Your INR payment has been verified and captured.",
    waTemplate: "payment_successful",
  },
  PAYMENT_FAILED: {
    title: "Payment Unsuccessful",
    summary: "Your payment attempt did not complete. Reserved stock has been released.",
    waTemplate: "payment_failed",
  },
  ORDER_SHIPPED: {
    title: "Order Dispatched",
    summary: "Your package has been handed over to our courier partner.",
    waTemplate: "order_shipped",
  },
  OUT_FOR_DELIVERY: {
    title: "Out for Delivery",
    summary: "Your order is out for delivery today.",
    waTemplate: "out_for_delivery",
  },
  ORDER_DELIVERED: {
    title: "Order Delivered",
    summary: "Your order has been delivered. We hope you love your pieces.",
    waTemplate: "order_delivered",
  },
  ORDER_CANCELLED: {
    title: "Order Cancelled",
    summary: "Your order has been cancelled as requested.",
    waTemplate: "order_cancelled",
  },
  REFUND_PROCESSED: {
    title: "Refund Processed",
    summary: "Your refund has been initiated to your original payment method.",
    waTemplate: "refund_processed",
  },
};

/**
 * Dispatches transactional Email (Resend) and opted-in WhatsApp template messages,
 * persisting immutable Notification & NotificationAttempt logs.
 */
export async function dispatchOrderNotifications(
  orderId: string,
  eventType: OrderNotificationEventType
) {
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        address: true,
        shipments: { orderBy: { createdAt: "desc" }, take: 1 },
        customer: {
          include: { user: { select: { id: true, email: true, name: true } } },
        },
      },
    }),
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!order) return { skipped: true };

  const brandName = settings?.brandName ?? "Nikita Novelty";
  const copy = EVENT_COPY[eventType];
  const recipientEmail =
    order.customer?.user.email ?? order.address?.email ?? order.guestEmail;
  const recipientName =
    order.address?.recipientName ?? order.customer?.user.name ?? "Customer";
  const latestShipment = order.shipments[0];
  const trackingLine = latestShipment?.awbCode
    ? `Courier: ${latestShipment.courierName ?? "Standard"} · AWB: ${latestShipment.awbCode}`
    : null;

  // 0. Always generate & persist the authoritative retail/GST bill on server
  const serverBill = await saveOrderBillOnServer(order.id, "id").catch(() => null);

  // 1. Transactional Email Bill via Resend (or local server bill queue)
  if (recipientEmail) {
    const emailContent = buildOrderEmailTemplate({
      brandName,
      orderNumber: order.orderNumber,
      recipientName,
      eventTitle: copy.title,
      eventSummary: copy.summary,
      totalPaise: order.totalPaise,
      subtotalPaise: order.subtotalPaise,
      discountPaise: order.discountPaise,
      shippingPaise: order.shippingPaise,
      paymentMethodLabel: serverBill?.paymentMethodLabel,
      paymentReference: serverBill?.paymentReference ?? null,
      shippingAddressText: serverBill?.shippingAddressText,
      shopAddressText: serverBill?.shopAddressText,
      items: order.items.map((i) => ({
        title: `${i.productNameSnapshot} (${i.variantTitleSnapshot})`,
        quantity: i.quantity,
        lineTotalPaise: i.lineTotalPaise,
      })),
      trackingLine,
    });

    const notif = await prisma.notification.create({
      data: {
        userId: order.customer?.user.id ?? null,
        orderId: order.id,
        channel: "EMAIL",
        category: "TRANSACTIONAL",
        eventType,
        recipient: recipientEmail,
        templateName: eventType.toLowerCase(),
        payload: {
          subject: emailContent.subject,
          invoiceNumber: serverBill?.invoiceNumber ?? `INV-${order.orderNumber}`,
          billFilePath: serverBill?.relativePath ?? null,
          text: emailContent.text,
        } as Prisma.InputJsonValue,
        status: "QUEUED",
      },
    });

    if (getResendConfig().isConfigured) {
      try {
        const sent = await sendTransactionalEmail({
          to: recipientEmail,
          subject: emailContent.subject,
          html: emailContent.html,
          text: emailContent.text,
          ...(serverBill
            ? {
                attachments: [
                  {
                    filename: `${serverBill.invoiceNumber}.pdf`,
                    content: serverBill.pdfBuffer.toString("base64"),
                  },
                ],
              }
            : {}),
        });
        await prisma.notification.update({
          where: { id: notif.id },
          data: { status: "SENT", externalMessageId: sent.id },
        });
        await prisma.notificationAttempt.create({
          data: {
            notificationId: notif.id,
            attemptNumber: 1,
            status: "SENT",
            providerResponse: sent as unknown as Prisma.InputJsonValue,
          },
        });
      } catch (err) {
        await prisma.notification.update({
          where: { id: notif.id },
          data: { status: "FAILED" },
        });
        await prisma.notificationAttempt.create({
          data: {
            notificationId: notif.id,
            attemptNumber: 1,
            status: "FAILED",
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          },
        });
      }
    } else {
      await prisma.notificationAttempt.create({
        data: {
          notificationId: notif.id,
          attemptNumber: 1,
          status: "QUEUED_LOCAL_MODE",
          errorMessage:
            "Resend API key not set in .env; full email bill archived on server.",
        },
      });
    }
  }

  // 2. Transactional WhatsApp Cloud API (honors both guest order opt-in & customer profile opt-in)
  const recipientPhone =
    order.customer?.phone ?? order.address?.phone ?? order.guestPhone;
  const isOptedIn = Boolean(
    order.whatsappOptIn || order.customer?.whatsappOptIn
  );

  if (recipientPhone && isOptedIn) {
    const normalizedWa = normalizeWhatsAppPhone(recipientPhone);
    if (normalizedWa) {
      const amountFormatted = formatInrFromPaise(order.totalPaise);
      const messagePreview =
        serverBill?.whatsappText ??
        `${brandName}: ${copy.title} — Order ${order.orderNumber} (${amountFormatted}). ${copy.summary}${trackingLine ? ` (${trackingLine})` : ""}`;

      const waNotif = await prisma.notification.create({
        data: {
          userId: order.customer?.user.id ?? null,
          orderId: order.id,
          channel: "WHATSAPP",
          category: "TRANSACTIONAL",
          eventType,
          recipient: normalizedWa,
          templateName: copy.waTemplate,
          payload: {
            recipientName,
            orderNumber: order.orderNumber,
            amount: amountFormatted,
            billFilePath: serverBill?.relativePath ?? null,
            messagePreview,
          } as Prisma.InputJsonValue,
          status: "QUEUED",
        },
      });

      if (getWhatsAppConfig().isConfigured) {
        try {
          const sent = await sendWhatsAppTemplateMessage({
            toPhone: normalizedWa,
            templateName: copy.waTemplate,
            bodyParameters: [
              recipientName,
              order.orderNumber,
              amountFormatted,
            ],
          });
          await prisma.notification.update({
            where: { id: waNotif.id },
            data: { status: "SENT", externalMessageId: sent.messageId },
          });
          await prisma.notificationAttempt.create({
            data: {
              notificationId: waNotif.id,
              attemptNumber: 1,
              status: "SENT",
              providerResponse: sent.raw as Prisma.InputJsonValue,
            },
          });
        } catch (err) {
          await prisma.notification.update({
            where: { id: waNotif.id },
            data: { status: "FAILED" },
          });
          await prisma.notificationAttempt.create({
            data: {
              notificationId: waNotif.id,
              attemptNumber: 1,
              status: "FAILED",
              errorMessage:
                err instanceof Error ? err.message : "Unknown error",
            },
          });
        }
      } else {
        await prisma.notificationAttempt.create({
          data: {
            notificationId: waNotif.id,
            attemptNumber: 1,
            status: "READY_DIRECT_WHATSAPP",
            errorMessage:
              "Prepared itemized WhatsApp message for 1-click Direct WhatsApp Web dispatch (no Cloud API required).",
          },
        });
      }
    }
  }

  return { skipped: false };
}

/**
 * Verifies Meta WhatsApp Cloud API webhook signatures and processes delivery statuses
 * and inbound customer support messages (creating WhatsAppConversation + ContactEnquiry).
 */
export async function processWhatsAppWebhook(params: {
  rawBody: string;
  signatureHeader: string | null;
  skipSignatureVerification?: boolean;
}) {
  const { appSecret } = getWhatsAppConfig();
  if (appSecret && !params.skipSignatureVerification) {
    if (
      !params.signatureHeader ||
      !verifyWhatsAppWebhookSignature({
        rawBody: params.rawBody,
        signatureHeader: params.signatureHeader,
        appSecret,
      })
    ) {
      throw new UnauthorizedError("Invalid X-Hub-Signature-256");
    }
  }

  const payload = JSON.parse(params.rawBody) as {
    entry?: Array<{
      changes?: Array<{
        value?: {
          statuses?: Array<{
            id: string;
            status: string;
          }>;
          messages?: Array<{
            from: string;
            text?: { body?: string };
          }>;
          contacts?: Array<{
            wa_id: string;
            profile?: { name?: string };
          }>;
        };
      }>;
    }>;
  };

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      if (!value) continue;

      for (const st of value.statuses ?? []) {
        const mappedStatus =
          st.status === "delivered"
            ? "DELIVERED"
            : st.status === "read"
              ? "READ"
              : st.status === "failed"
                ? "FAILED"
                : "SENT";

        await prisma.notification.updateMany({
          where: { externalMessageId: st.id },
          data: { status: mappedStatus },
        });
      }

      for (const msg of value.messages ?? []) {
        const contact = value.contacts?.find((c) => c.wa_id === msg.from);
        const now = new Date();
        const windowExpires = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const preview = msg.text?.body?.slice(0, 240) ?? "[Media message]";

        const existingConv = await prisma.whatsAppConversation.findFirst({
          where: { waPhone: msg.from },
          orderBy: { updatedAt: "desc" },
        });

        if (existingConv) {
          await prisma.whatsAppConversation.update({
            where: { id: existingConv.id },
            data: {
              lastInboundAt: now,
              serviceWindowExpiresAt: windowExpires,
              lastMessagePreview: preview,
              status: "OPEN",
            },
          });
        } else {
          await prisma.whatsAppConversation.create({
            data: {
              waPhone: msg.from,
              profileName: contact?.profile?.name ?? null,
              lastInboundAt: now,
              serviceWindowExpiresAt: windowExpires,
              lastMessagePreview: preview,
              status: "OPEN",
            },
          });
        }

        // Route inbound WhatsApp support message into admin enquiry queue
        await prisma.contactEnquiry.create({
          data: {
            name: contact?.profile?.name ?? `WhatsApp (${msg.from})`,
            email: "whatsapp-inbound@no-email.local",
            phone: msg.from,
            subject: "Inbound WhatsApp Support Message",
            message: preview,
            status: "NEW",
          },
        });
      }
    }
  }

  return { processed: true };
}

/**
 * Returns WhatsApp connection, Cloud API readiness, automated dispatch mode,
 * recent WhatsApp notifications, and inbound WhatsApp support conversations.
 */
export async function getWhatsAppAutomationOverview() {
  const [settings, notifications, conversations, statusCounts] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
    prisma.notification.findMany({
      where: { channel: "WHATSAPP" },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        order: { select: { orderNumber: true } },
        attempts: { orderBy: { attemptNumber: "desc" }, take: 1 },
      },
    }),
    prisma.whatsAppConversation.findMany({
      orderBy: { updatedAt: "desc" },
      take: 25,
    }),
    prisma.notification.groupBy({
      by: ["status"],
      where: { channel: "WHATSAPP" },
      _count: { _all: true },
    }),
  ]);

  const waConfig = getWhatsAppConfig();
  const hasInngestKey = Boolean(process.env.INNGEST_EVENT_KEY?.trim());
  const inngestDev = process.env.INNGEST_DEV === "1";

  const nowMs = Date.now();
  return {
    brandName: settings?.brandName ?? "Nikita Novelty",
    connectedNumber: settings?.whatsappNumber ?? null,
    dispatchMode: hasInngestKey || inngestDev ? ("INNGEST" as const) : ("INLINE_FALLBACK" as const),
    cloudApi: {
      isConfigured: waConfig.isConfigured,
      hasPhoneNumberId: Boolean(waConfig.phoneNumberId),
      hasBusinessAccountId: Boolean(process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim()),
      hasAccessToken: Boolean(waConfig.accessToken),
      hasWebhookVerifyToken: Boolean(waConfig.verifyToken),
      hasAppSecret: Boolean(waConfig.appSecret),
    },
    counts: {
      total: statusCounts.reduce((acc, s) => acc + s._count._all, 0),
      queued: statusCounts.find((s) => s.status === "QUEUED")?._count._all ?? 0,
      sent:
        (statusCounts.find((s) => s.status === "SENT")?._count._all ?? 0) +
        (statusCounts.find((s) => s.status === "DELIVERED")?._count._all ?? 0) +
        (statusCounts.find((s) => s.status === "READ")?._count._all ?? 0),
      failed: statusCounts.find((s) => s.status === "FAILED")?._count._all ?? 0,
    },
    notifications: notifications.map((n) => ({
      id: n.id,
      orderId: n.orderId,
      orderNumber: n.order?.orderNumber ?? null,
      eventType: n.eventType,
      recipient: n.recipient,
      templateName: n.templateName,
      status: n.status,
      externalMessageId: n.externalMessageId,
      payload: n.payload as Record<string, unknown>,
      lastError: n.attempts[0]?.errorMessage ?? null,
      createdAt: n.createdAt,
    })),
    conversations: conversations.map((c) => ({
      ...c,
      serviceWindowActive: Boolean(
        c.serviceWindowExpiresAt && c.serviceWindowExpiresAt.getTime() > nowMs
      ),
    })),
  };
}

/**
 * Normalizes and persists the storefront & admin WhatsApp business number.
 */
export async function updateConnectedWhatsAppNumber(params: {
  rawNumber: string | null | undefined;
  actor: { userId: string; roleCode: RoleCode };
}) {
  const trimmed = params.rawNumber?.trim() ?? "";
  let normalized: string | null = null;

  if (trimmed) {
    normalized = normalizeWhatsAppPhone(trimmed);
    if (!normalized) {
      throw new ValidationError(
        "Enter a valid 10-digit Indian mobile number or international WhatsApp number with country code."
      );
    }
  }

  const before = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  const updated = await prisma.storeSettings.update({
    where: { id: "default" },
    data: { whatsappNumber: normalized },
  });

  await recordAuditLog({
    actorUserId: params.actor.userId,
    actorRole: params.actor.roleCode,
    action: "WHATSAPP_NUMBER_UPDATED",
    entityType: "StoreSettings",
    entityId: "default",
    beforeState: { whatsappNumber: before.whatsappNumber },
    afterState: { whatsappNumber: updated.whatsappNumber },
  });

  return updated;
}

/**
 * Executes a realistic inbound Meta webhook payload internally for admin verification
 * without bypassing HTTP HMAC security on the public webhook route.
 */
export async function runWhatsAppInboundSimulation(params: {
  fromPhone: string;
  senderName?: string;
  messageText?: string;
}) {
  const normalized = normalizeWhatsAppPhone(params.fromPhone);
  if (!normalized) {
    throw new ValidationError("Enter a valid phone number for webhook simulation.");
  }

  const simulatedPayload = {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "admin-simulation",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              contacts: [
                {
                  wa_id: normalized,
                  profile: { name: params.senderName?.trim() || "WhatsApp Test Verification" },
                },
              ],
              messages: [
                {
                  from: normalized,
                  id: `wamid.sim.${Date.now()}`,
                  timestamp: String(Math.floor(Date.now() / 1000)),
                  text: {
                    body:
                      params.messageText?.trim() ||
                      "Test inbound message: verifying WhatsApp automation & enquiry routing.",
                  },
                  type: "text",
                },
              ],
            },
          },
        ],
      },
    ],
  };

  await processWhatsAppWebhook({
    rawBody: JSON.stringify(simulatedPayload),
    signatureHeader: null,
    skipSignatureVerification: true,
  });

  return { normalizedPhone: normalized, simulated: true };
}

/**
 * Sends a live Meta Cloud API template message (defaults to Meta's `hello_world` template).
 */
export async function sendWhatsAppCloudApiTest(params: {
  toPhone: string;
  templateName?: string;
  languageCode?: string;
}) {
  const sent = await sendWhatsAppTemplateMessage({
    toPhone: params.toPhone,
    templateName: params.templateName?.trim() || "hello_world",
    languageCode: params.languageCode?.trim() || "en_US",
    bodyParameters: [],
  });

  return sent;
}

/**
 * Retries a queued or failed WhatsApp notification via Meta Cloud API.
 */
export async function replayQueuedWhatsAppNotification(notificationId: string) {
  const notif = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: {
      attempts: { orderBy: { attemptNumber: "desc" }, take: 1 },
    },
  });

  if (!notif || notif.channel !== "WHATSAPP") {
    throw new NotFoundError("WhatsApp notification not found");
  }

  const nextAttempt = (notif.attempts[0]?.attemptNumber ?? 0) + 1;
  const payload = (notif.payload ?? {}) as {
    recipientName?: string;
    orderNumber?: string;
    amount?: string;
  };

  try {
    const sent = await sendWhatsAppTemplateMessage({
      toPhone: notif.recipient,
      templateName: notif.templateName ?? "order_confirmed",
      bodyParameters: [
        payload.recipientName ?? "Customer",
        payload.orderNumber ?? notif.orderId ?? "ORDER",
        payload.amount ?? "INR",
      ],
    });

    await prisma.notification.update({
      where: { id: notif.id },
      data: { status: "SENT", externalMessageId: sent.messageId },
    });

    await prisma.notificationAttempt.create({
      data: {
        notificationId: notif.id,
        attemptNumber: nextAttempt,
        status: "SENT",
        providerResponse: sent.raw as Prisma.InputJsonValue,
      },
    });

    return { status: "SENT" as const, messageId: sent.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Dispatch failed";
    await prisma.notification.update({
      where: { id: notif.id },
      data: { status: "FAILED" },
    });
    await prisma.notificationAttempt.create({
      data: {
        notificationId: notif.id,
        attemptNumber: nextAttempt,
        status: "FAILED",
        errorMessage: message,
      },
    });
    throw err;
  }
}

/**
 * Marks a queued or failed WhatsApp order notification as SENT after the shop
 * team dispatches it directly via WhatsApp Web / wa.me (zero Cloud API required).
 */
export async function markDirectWhatsAppNotificationSent(params: {
  notificationId: string;
  actor: { userId: string; roleCode: RoleCode };
}) {
  const notif = await prisma.notification.findUnique({
    where: { id: params.notificationId },
    include: {
      attempts: { orderBy: { attemptNumber: "desc" }, take: 1 },
    },
  });

  if (!notif || notif.channel !== "WHATSAPP") {
    throw new NotFoundError("WhatsApp notification not found");
  }

  const nextAttempt = (notif.attempts[0]?.attemptNumber ?? 0) + 1;
  const externalId = notif.externalMessageId ?? `direct.wa.${Date.now()}`;

  await prisma.$transaction(async (tx) => {
    await tx.notification.update({
      where: { id: notif.id },
      data: { status: "SENT", externalMessageId: externalId },
    });

    await tx.notificationAttempt.create({
      data: {
        notificationId: notif.id,
        attemptNumber: nextAttempt,
        status: "SENT_DIRECT_WHATSAPP",
        errorMessage: "Sent manually via Direct WhatsApp Web / wa.me.",
      },
    });
  });

  await recordAuditLog({
    actorUserId: params.actor.userId,
    actorRole: params.actor.roleCode,
    action: "WHATSAPP_DIRECT_SENT",
    entityType: "Notification",
    entityId: notif.id,
    afterState: { recipient: notif.recipient, status: "SENT", externalId },
  });

  return { status: "SENT" as const, externalMessageId: externalId };
}
