import { inngest } from "./client";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { sweepExpiredStockReservations } from "@/modules/inventory/inventory.service";
import { reconcilePendingRazorpayPayments } from "@/modules/payments/payments.service";
import {
  dispatchOrderNotifications,
  type OrderNotificationEventType,
} from "@/modules/notifications/notifications.service";
import {
  getResendConfig,
  sendTransactionalEmail,
} from "@/integrations/resend/resend-client";

export const orderNotificationJob = inngest.createFunction(
  {
    id: "order-notification-dispatch",
    retries: 4,
    triggers: [{ event: "commerce/order.notification" }],
  },
  async ({ event, step }) => {
    const data = event.data as {
      orderId: string;
      eventType: OrderNotificationEventType;
    };

    return step.run("send-order-notifications", async () =>
      dispatchOrderNotifications(data.orderId, data.eventType)
    );
  }
);

export const sweepExpiredReservationsJob = inngest.createFunction(
  {
    id: "sweep-expired-stock-reservations",
    triggers: [{ cron: "*/5 * * * *" }],
  },
  async ({ step }) => {
    if (!hasDatabaseConfig()) return { released: 0 };
    const released = await step.run("release-expired-reservations", () =>
      sweepExpiredStockReservations()
    );
    return { released };
  }
);

export const reconcilePaymentsJob = inngest.createFunction(
  {
    id: "reconcile-pending-razorpay-payments",
    triggers: [{ cron: "*/15 * * * *" }],
  },
  async ({ step }) => {
    if (!hasDatabaseConfig()) return { checked: 0, reconciled: 0 };
    return step.run("reconcile-razorpay", () =>
      reconcilePendingRazorpayPayments()
    );
  }
);

export const lowStockAlertJob = inngest.createFunction(
  {
    id: "daily-low-stock-alert",
    triggers: [{ cron: "0 3 * * *" }],
  },
  async ({ step }) => {
    if (!hasDatabaseConfig()) return { alerted: false };

    return step.run("check-low-stock", async () => {
      const [settings, inventories] = await Promise.all([
        prisma.storeSettings.findUnique({ where: { id: "default" } }),
        prisma.inventory.findMany({
          include: {
            variant: {
              include: { product: { select: { name: true } } },
            },
          },
        }),
      ]);

      const low = inventories.filter(
        (i) => i.onHand - i.reserved <= i.lowStockThreshold
      );

      if (
        low.length === 0 ||
        !settings?.supportEmail ||
        !getResendConfig().isConfigured
      ) {
        return { alerted: false, lowCount: low.length };
      }

      const lines = low
        .map(
          (i) =>
            `${i.variant.product.name} (${i.variant.sku}): ${Math.max(
              0,
              i.onHand - i.reserved
            )} available`
        )
        .join("\n");

      await sendTransactionalEmail({
        to: settings.supportEmail,
        subject: `${settings.brandName}: ${low.length} Low-Stock SKU Alert`,
        html: `<p>Low-stock SKUs requiring restock:</p><pre>${lines}</pre>`,
        text: `Low-stock SKUs:\n${lines}`,
      });

      return { alerted: true, lowCount: low.length };
    });
  }
);

export const inngestFunctions = [
  orderNotificationJob,
  sweepExpiredReservationsJob,
  reconcilePaymentsJob,
  lowStockAlertJob,
];
