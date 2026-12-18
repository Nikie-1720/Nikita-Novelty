import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import {
  getWhatsAppAutomationOverview,
  markDirectWhatsAppNotificationSent,
  replayQueuedWhatsAppNotification,
  runWhatsAppInboundSimulation,
  sendWhatsAppCloudApiTest,
  updateConnectedWhatsAppNumber,
} from "@/modules/notifications/notifications.service";

export const dynamic = "force-dynamic";

const patchWhatsAppSchema = z.object({
  whatsappNumber: z.string().trim().max(25).nullable().optional(),
});

const postActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SIMULATE_INBOUND"),
    fromPhone: z.string().trim().min(10).max(25),
    senderName: z.string().trim().max(100).optional(),
    messageText: z.string().trim().max(240).optional(),
  }),
  z.object({
    action: z.literal("SEND_CLOUD_TEST"),
    toPhone: z.string().trim().min(10).max(25),
    templateName: z.string().trim().max(80).optional(),
    languageCode: z.string().trim().max(20).optional(),
  }),
  z.object({
    action: z.literal("RETRY_NOTIFICATION"),
    notificationId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("MARK_DIRECT_SENT"),
    notificationId: z.string().uuid(),
  }),
]);

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.SUPPORT_READ);
    const data = await getWhatsAppAutomationOverview();
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.SETTINGS_WRITE);
    const body: unknown = await request.json();
    const parsed = patchWhatsAppSchema.parse(body);
    const updated = await updateConnectedWhatsAppNumber({
      rawNumber: parsed.whatsappNumber,
      actor,
    });
    return ok({ whatsappNumber: updated.whatsappNumber });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = postActionSchema.parse(body);

    if (parsed.action === "MARK_DIRECT_SENT") {
      const actor = await requirePermission(PERMISSIONS.ORDERS_FULFIL);
      const marked = await markDirectWhatsAppNotificationSent({
        notificationId: parsed.notificationId,
        actor,
      });
      return ok(marked);
    }

    await requirePermission(PERMISSIONS.SETTINGS_WRITE);

    if (parsed.action === "SIMULATE_INBOUND") {
      const result = await runWhatsAppInboundSimulation({
        fromPhone: parsed.fromPhone,
        senderName: parsed.senderName,
        messageText: parsed.messageText,
      });
      return ok(result);
    }

    if (parsed.action === "SEND_CLOUD_TEST") {
      const result = await sendWhatsAppCloudApiTest({
        toPhone: parsed.toPhone,
        templateName: parsed.templateName,
        languageCode: parsed.languageCode,
      });
      return ok(result);
    }

    const retried = await replayQueuedWhatsAppNotification(parsed.notificationId);
    return ok(retried);
  } catch (error) {
    return handleApiError(error);
  }
}
