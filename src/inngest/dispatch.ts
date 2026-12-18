import "server-only";
import { inngest } from "./client";
import {
  dispatchOrderNotifications,
  type OrderNotificationEventType,
} from "@/modules/notifications/notifications.service";

export function getNotificationDispatchMode() {
  const hasInngestKey = Boolean(process.env.INNGEST_EVENT_KEY?.trim());
  const inngestDev = process.env.INNGEST_DEV === "1";

  return {
    mode: hasInngestKey || inngestDev ? ("INNGEST" as const) : ("INLINE_FALLBACK" as const),
    hasInngestKey,
    inngestDev,
  };
}

/**
 * Emits an Inngest order notification event when INNGEST_EVENT_KEY (or dev server) is active,
 * and falls back cleanly to direct inline notification dispatch so local / single-server
 * deployments still queue and execute automated WhatsApp & Email order alerts.
 */
export async function emitOrderNotificationEvent(params: {
  orderId: string;
  eventType: OrderNotificationEventType;
}) {
  const { mode } = getNotificationDispatchMode();

  if (mode === "INNGEST") {
    try {
      await inngest.send({
        name: "commerce/order.notification",
        data: params,
      });
      return;
    } catch (err) {
      console.warn("[INNGEST_DISPATCH_FALLBACK]", err);
    }
  }

  try {
    await dispatchOrderNotifications(params.orderId, params.eventType);
  } catch (err) {
    console.warn("[INLINE_NOTIFICATION_DISPATCH_ERROR]", err);
  }
}
