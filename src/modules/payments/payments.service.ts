import "server-only";
import { cookies } from "next/headers";
import type { Prisma } from "@prisma/client";
import { DB_TX_OPTIONS, prisma } from "@/lib/db";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  UnprocessableError,
} from "@/lib/errors";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { GUEST_CART_COOKIE } from "@/modules/cart/cart.service";
import { saveOrderBillOnServer } from "@/modules/orders/bill.service";
import { GUEST_ORDER_RECEIPT_COOKIE } from "@/modules/orders/orders.constants";
import {
  createRazorpayGatewayOrder,
  createRazorpayRefund,
  fetchRazorpayOrderPayments,
  fetchRazorpayPayment,
  getRazorpayCredentials,
} from "@/integrations/razorpay/razorpay-client";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/integrations/razorpay/razorpay-crypto";
import { recordAuditLog } from "@/modules/audit/audit.service";
import type { AuthenticatedContext } from "@/modules/auth/rbac";
import {
  commitOrderReservationsInTransaction,
  releaseOrRestoreOrderStockInTransaction,
} from "@/modules/inventory/inventory.service";
import { emitOrderNotificationEvent } from "@/inngest/dispatch";
import type {
  AdminRefundInput,
  DirectPaymentConfirmInput,
  RazorpayFailureInput,
  RazorpayVerifyInput,
} from "./payments.schemas";

export interface RazorpayCheckoutInit {
  keyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: "INR";
}

/**
 * Creates a Razorpay Order for an internal pending order when credentials are configured.
 */
export async function attachRazorpayGatewayOrder(params: {
  paymentId: string;
  orderNumber: string;
  amountPaise: number;
}): Promise<RazorpayCheckoutInit | null> {
  const { keyId, isConfigured } = getRazorpayCredentials();
  if (!isConfigured) {
    return null;
  }

  const rzpOrder = await createRazorpayGatewayOrder({
    amountPaise: params.amountPaise,
    receipt: params.orderNumber,
    notes: { orderNumber: params.orderNumber },
  });

  await prisma.payment.update({
    where: { id: params.paymentId },
    data: {
      razorpayOrderId: rzpOrder.id,
      rawMetadata: rzpOrder as unknown as Prisma.InputJsonValue,
    },
  });

  return {
    keyId,
    razorpayOrderId: rzpOrder.id,
    amountPaise: rzpOrder.amount,
    currency: "INR",
  };
}

/**
 * Authoritatively finalizes an order payment inside a PostgreSQL transaction.
 * Idempotent across simultaneous verify callbacks and webhooks.
 */
async function finalizeCapturedOrderInTx(
  tx: Prisma.TransactionClient,
  params: {
    paymentId: string;
    orderId: string;
    razorpayPaymentId: string;
    method: string | null;
    signatureVerified: boolean;
    rawPayload: unknown;
  }
) {
  const order = await tx.order.findUnique({ where: { id: params.orderId } });
  const payment = await tx.payment.findUnique({
    where: { id: params.paymentId },
  });
  if (!order || !payment) {
    throw new NotFoundError("Payment or order record not found");
  }

  const wasAlreadyCaptured = payment.status === "CAPTURED";

  await tx.payment.update({
    where: { id: payment.id },
    data: {
      razorpayPaymentId: params.razorpayPaymentId,
      method: params.method,
      status: "CAPTURED",
      signatureVerified: params.signatureVerified || payment.signatureVerified,
      capturedAt: payment.capturedAt ?? new Date(),
      rawMetadata: params.rawPayload as Prisma.InputJsonValue,
    },
  });

  // Commit stock reservations exactly once
  await commitOrderReservationsInTransaction(tx, order.id);

  // Never reopen an already cancelled order; otherwise confirm
  if (order.status === "PENDING_PAYMENT") {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CONFIRMED",
        paymentStatus: "CAPTURED",
      },
    });
  } else if (order.paymentStatus !== "CAPTURED") {
    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "CAPTURED" },
    });
  }

  if (!wasAlreadyCaptured && order.customerId) {
    await tx.customerProfile.update({
      where: { id: order.customerId },
      data: {
        totalOrders: { increment: 1 },
        totalSpentPaise: { increment: order.totalPaise },
      },
    });

    const customerCart = await tx.cart.findUnique({
      where: { customerId: order.customerId },
      select: { id: true },
    });
    if (customerCart) {
      await tx.cartItem.deleteMany({ where: { cartId: customerCart.id } });
      await tx.cart.update({
        where: { id: customerCart.id },
        data: { couponCode: null },
      });
    }
  }

  return {
    orderNumber: order.orderNumber,
    alreadyCaptured: wasAlreadyCaptured,
  };
}

/**
 * Verifies Razorpay Standard Checkout signature, cross-checks gateway payment state,
 * and finalizes order + inventory capture.
 */
export async function verifyAndCaptureRazorpayPayment(
  input: RazorpayVerifyInput
) {
  const { keySecret, isConfigured } = getRazorpayCredentials();
  if (!isConfigured) {
    throw new AppError(
      "Razorpay is not configured on the server.",
      503,
      "RAZORPAY_NOT_CONFIGURED"
    );
  }

  const validSignature = verifyRazorpayPaymentSignature({
    razorpayOrderId: input.razorpay_order_id,
    razorpayPaymentId: input.razorpay_payment_id,
    razorpaySignature: input.razorpay_signature,
    keySecret,
  });

  if (!validSignature) {
    throw new UnauthorizedError("Invalid Razorpay payment signature");
  }

  const paymentRecord = await prisma.payment.findFirst({
    where: {
      razorpayOrderId: input.razorpay_order_id,
      order: { orderNumber: input.orderNumber },
    },
    include: { order: true },
  });

  if (!paymentRecord) {
    throw new NotFoundError("Matching Razorpay order record not found");
  }

  // Authoritative gateway verification
  const gatewayPayment = await fetchRazorpayPayment(input.razorpay_payment_id);
  if (
    gatewayPayment.order_id !== input.razorpay_order_id ||
    gatewayPayment.currency !== "INR" ||
    gatewayPayment.amount !== paymentRecord.amountPaise
  ) {
    throw new UnprocessableError(
      "Gateway payment details do not match internal order totals."
    );
  }

  if (
    gatewayPayment.status !== "captured" &&
    gatewayPayment.status !== "authorized"
  ) {
    throw new UnprocessableError(
      `Payment is in status "${gatewayPayment.status}" and cannot be confirmed.`
    );
  }

  const [cookieStore] = await Promise.all([cookies()]);
  const guestCartToken = cookieStore.get(GUEST_CART_COOKIE)?.value ?? null;

  const result = await prisma.$transaction(async (tx) => {
    const res = await finalizeCapturedOrderInTx(tx, {
      paymentId: paymentRecord.id,
      orderId: paymentRecord.orderId,
      razorpayPaymentId: gatewayPayment.id,
      method: gatewayPayment.method,
      signatureVerified: true,
      rawPayload: gatewayPayment,
    });
    if (!res.alreadyCaptured) {
      await clearGuestCartInTx(tx, guestCartToken);
    }
    return res;
  }, DB_TX_OPTIONS);

  if (!result.alreadyCaptured) {
    await saveOrderBillOnServer(paymentRecord.orderId, "id").catch(() => null);
    await emitOrderNotificationEvent({
      orderId: paymentRecord.orderId,
      eventType: "PAYMENT_SUCCESSFUL",
    });
  }

  return result;
}

async function authorizeCustomerOrderForPayment(orderNumber: string) {
  const [session, cookieStore] = await Promise.all([
    getServerSessionContext(),
    cookies(),
  ]);
  const receiptCookie = cookieStore.get(GUEST_ORDER_RECEIPT_COOKIE)?.value;
  const guestCartToken = cookieStore.get(GUEST_CART_COOKIE)?.value ?? null;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      address: true,
      customer: { select: { userId: true } },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  const isOwner = Boolean(
    session && order.customer?.userId === session.userId
  );
  const hasReceiptToken = receiptCookie === order.orderNumber;
  if (!isOwner && !hasReceiptToken) {
    throw new UnauthorizedError(
      "You are not authorized to access payment actions for this order."
    );
  }

  return { order, session, guestCartToken };
}

/**
 * Creates or reuses an active Razorpay Test/Live gateway order for an unpaid internal order.
 * Supports retry flows after cancellation or failed payment attempts without duplicating orders.
 */
export async function createOrFetchRazorpayOrderForCustomer(
  orderNumber: string
): Promise<
  RazorpayCheckoutInit & {
    orderNumber: string;
    prefill: { name?: string; email?: string; contact?: string };
  }
> {
  const { keyId, isConfigured } = getRazorpayCredentials();
  if (!isConfigured) {
    throw new AppError(
      "Razorpay is not configured on the server.",
      503,
      "RAZORPAY_NOT_CONFIGURED"
    );
  }

  const { order } = await authorizeCustomerOrderForPayment(orderNumber);

  if (order.status !== "PENDING_PAYMENT") {
    throw new ConflictError(
      `Order ${order.orderNumber} is already in status ${order.status}.`
    );
  }

  const latestPayment = order.payments[0];
  if (
    latestPayment &&
    latestPayment.provider === "RAZORPAY" &&
    latestPayment.status === "CREATED" &&
    latestPayment.razorpayOrderId
  ) {
    return {
      keyId,
      razorpayOrderId: latestPayment.razorpayOrderId,
      amountPaise: order.totalPaise,
      currency: "INR",
      orderNumber: order.orderNumber,
      prefill: {
        name: order.address?.recipientName ?? undefined,
        email: order.address?.email ?? order.guestEmail ?? undefined,
        contact: order.address?.phone ?? order.guestPhone ?? undefined,
      },
    };
  }

  const rzpOrder = await createRazorpayGatewayOrder({
    amountPaise: order.totalPaise,
    receipt: order.orderNumber,
    notes: { orderNumber: order.orderNumber, retry: "true" },
  });

  await prisma.$transaction(async (tx) => {
    if (latestPayment && latestPayment.status === "CREATED") {
      await tx.payment.update({
        where: { id: latestPayment.id },
        data: {
          provider: "RAZORPAY",
          razorpayOrderId: rzpOrder.id,
          amountPaise: order.totalPaise,
          rawMetadata: rzpOrder as unknown as Prisma.InputJsonValue,
        },
      });
    } else {
      await tx.payment.create({
        data: {
          orderId: order.id,
          provider: "RAZORPAY",
          razorpayOrderId: rzpOrder.id,
          amountPaise: order.totalPaise,
          currency: "INR",
          status: "CREATED",
          rawMetadata: rzpOrder as unknown as Prisma.InputJsonValue,
        },
      });
    }

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentMethod: "RAZORPAY",
        paymentStatus: "PENDING",
      },
    });
  });

  return {
    keyId,
    razorpayOrderId: rzpOrder.id,
    amountPaise: rzpOrder.amount,
    currency: "INR",
    orderNumber: order.orderNumber,
    prefill: {
      name: order.address?.recipientName ?? undefined,
      email: order.address?.email ?? order.guestEmail ?? undefined,
      contact: order.address?.phone ?? order.guestPhone ?? undefined,
    },
  };
}

/**
 * Records a client-observed Razorpay payment.failed callback so failed attempts
 * are visible in DB and UI while keeping the order PENDING_PAYMENT for safe retry.
 */
export async function recordRazorpayPaymentFailure(
  input: RazorpayFailureInput
) {
  const { order } = await authorizeCustomerOrderForPayment(input.orderNumber);

  if (order.status !== "PENDING_PAYMENT") {
    return {
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      ignored: true,
    };
  }

  const targetPayment =
    order.payments.find(
      (p) => !input.razorpay_order_id || p.razorpayOrderId === input.razorpay_order_id
    ) ?? order.payments[0];

  if (!targetPayment || targetPayment.status === "CAPTURED") {
    return {
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      ignored: true,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: targetPayment.id },
      data: {
        razorpayPaymentId:
          input.razorpay_payment_id ?? targetPayment.razorpayPaymentId,
        status: "FAILED",
        failureCode: input.code ?? "GATEWAY_PAYMENT_FAILED",
        failureDescription:
          input.description ?? "Payment could not be completed on Razorpay.",
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "FAILED",
      },
    });
  });

  return {
    orderNumber: order.orderNumber,
    paymentStatus: "FAILED" as const,
    ignored: false,
  };
}

/**
 * Processes signed Razorpay webhooks safely with idempotent event deduplication.
 */
export async function processRazorpayWebhook(params: {
  rawBody: string;
  signature: string;
  eventIdHeader?: string | null;
}) {
  const { webhookSecret } = getRazorpayCredentials();
  if (!webhookSecret) {
    throw new AppError(
      "RAZORPAY_WEBHOOK_SECRET is not configured.",
      503,
      "WEBHOOK_SECRET_MISSING"
    );
  }

  const isValid = verifyRazorpayWebhookSignature({
    rawBody: params.rawBody,
    signature: params.signature,
    webhookSecret,
  });

  if (!isValid) {
    throw new UnauthorizedError("Invalid webhook signature");
  }

  const payload = JSON.parse(params.rawBody) as {
    event: string;
    created_at?: number;
    payload?: {
      payment?: {
        entity?: {
          id: string;
          order_id?: string | null;
          amount: number;
          currency: string;
          method?: string;
          status?: string;
          error_code?: string;
          error_description?: string;
        };
      };
      refund?: {
        entity?: {
          id: string;
          payment_id: string;
          amount: number;
          status: string;
        };
      };
    };
  };

  const eventType = payload.event;
  const paymentEntity = payload.payload?.payment?.entity;
  const refundEntity = payload.payload?.refund?.entity;

  const externalEventId =
    params.eventIdHeader ||
    `${eventType}:${paymentEntity?.id ?? refundEntity?.id ?? "unknown"}:${
      payload.created_at ?? ""
    }`;

  // Deduplicate webhook delivery
  const existingEvent = await prisma.paymentEvent.findUnique({
    where: { externalEventId },
  });
  if (existingEvent?.processedAt) {
    return { deduplicated: true, eventType };
  }

  const recordedEvent = existingEvent
    ? existingEvent
    : await prisma.paymentEvent.create({
        data: {
          provider: "RAZORPAY",
          externalEventId,
          eventType,
          payload: payload as unknown as Prisma.InputJsonValue,
        },
      });

  await prisma.$transaction(async (tx) => {
    if (
      (eventType === "payment.captured" || eventType === "order.paid") &&
      paymentEntity?.order_id
    ) {
      const payment = await tx.payment.findUnique({
        where: { razorpayOrderId: paymentEntity.order_id },
      });

      if (payment && payment.amountPaise === paymentEntity.amount) {
        await finalizeCapturedOrderInTx(tx, {
          paymentId: payment.id,
          orderId: payment.orderId,
          razorpayPaymentId: paymentEntity.id,
          method: paymentEntity.method ?? null,
          signatureVerified: true,
          rawPayload: paymentEntity,
        });
        await tx.paymentEvent.update({
          where: { id: recordedEvent.id },
          data: { paymentId: payment.id, processedAt: new Date() },
        });
        return;
      }
    }

    if (eventType === "payment.failed" && paymentEntity?.order_id) {
      const payment = await tx.payment.findUnique({
        where: { razorpayOrderId: paymentEntity.order_id },
      });
      if (payment && payment.status !== "CAPTURED") {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            razorpayPaymentId: paymentEntity.id,
            status: "FAILED",
            failureCode: paymentEntity.error_code ?? null,
            failureDescription: paymentEntity.error_description ?? null,
            rawMetadata: paymentEntity as unknown as Prisma.InputJsonValue,
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: { paymentStatus: "FAILED" },
        });
        await releaseOrRestoreOrderStockInTransaction(
          tx,
          payment.orderId,
          undefined,
          "Payment failed at Razorpay"
        );
        await tx.paymentEvent.update({
          where: { id: recordedEvent.id },
          data: { paymentId: payment.id, processedAt: new Date() },
        });
        return;
      }
    }

    if (
      (eventType === "refund.processed" || eventType === "refund.failed") &&
      refundEntity
    ) {
      const payment = await tx.payment.findUnique({
        where: { razorpayPaymentId: refundEntity.payment_id },
        include: { refunds: true },
      });
      if (payment) {
        const nextStatus =
          eventType === "refund.processed" ? "PROCESSED" : "FAILED";
        await tx.refund.upsert({
          where: { razorpayRefundId: refundEntity.id },
          update: {
            status: nextStatus,
            processedAt:
              eventType === "refund.processed" ? new Date() : undefined,
          },
          create: {
            paymentId: payment.id,
            orderId: payment.orderId,
            razorpayRefundId: refundEntity.id,
            amountPaise: refundEntity.amount,
            status: nextStatus,
            processedAt:
              eventType === "refund.processed" ? new Date() : null,
          },
        });

        if (eventType === "refund.processed") {
          const totalRefunded = await tx.refund.aggregate({
            where: { paymentId: payment.id, status: "PROCESSED" },
            _sum: { amountPaise: true },
          });
          const refundedSum = totalRefunded._sum.amountPaise ?? 0;
          const isFull = refundedSum >= payment.amountPaise;

          await tx.payment.update({
            where: { id: payment.id },
            data: { status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED" },
          });
          await tx.order.update({
            where: { id: payment.orderId },
            data: {
              paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
            },
          });
        }

        await tx.paymentEvent.update({
          where: { id: recordedEvent.id },
          data: { paymentId: payment.id, processedAt: new Date() },
        });
        return;
      }
    }

    await tx.paymentEvent.update({
      where: { id: recordedEvent.id },
      data: { processedAt: new Date() },
    });
  });

  return { deduplicated: false, eventType };
}

/**
 * Initiates a Razorpay refund from the Admin dashboard with RBAC & balance checks.
 */
export async function initiateAdminRefund(
  orderId: string,
  input: AdminRefundInput,
  actor: AuthenticatedContext
) {
  const payment = await prisma.payment.findFirst({
    where: {
      orderId,
      provider: "RAZORPAY",
      status: { in: ["CAPTURED", "PARTIALLY_REFUNDED"] },
    },
    include: { refunds: true, order: true },
  });

  if (!payment || !payment.razorpayPaymentId) {
    throw new UnprocessableError(
      "No captured Razorpay payment found for this order."
    );
  }

  const alreadyRefunded = payment.refunds
    .filter((r) => r.status !== "FAILED")
    .reduce((sum, r) => sum + r.amountPaise, 0);

  const remainingPaise = payment.amountPaise - alreadyRefunded;
  const refundAmountPaise = input.amountPaise ?? remainingPaise;

  if (refundAmountPaise <= 0 || refundAmountPaise > remainingPaise) {
    throw new ConflictError(
      `Requested refund exceeds remaining refundable balance (₹${(
        remainingPaise / 100
      ).toFixed(2)}).`
    );
  }

  const gatewayRefund = await createRazorpayRefund({
    razorpayPaymentId: payment.razorpayPaymentId,
    amountPaise: refundAmountPaise,
    notes: {
      orderNumber: payment.order.orderNumber,
      reason: input.reason,
    },
  });

  return prisma.$transaction(async (tx) => {
    const isProcessed = gatewayRefund.status === "processed";
    const refund = await tx.refund.create({
      data: {
        paymentId: payment.id,
        orderId: payment.orderId,
        razorpayRefundId: gatewayRefund.id,
        amountPaise: refundAmountPaise,
        reason: input.reason,
        status: isProcessed ? "PROCESSED" : "PENDING",
        initiatedByUserId: actor.userId,
        processedAt: isProcessed ? new Date() : null,
      },
    });

    const newTotalRefunded = alreadyRefunded + refundAmountPaise;
    const isFull = newTotalRefunded >= payment.amountPaise;

    if (isProcessed) {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED" },
      });
      await tx.order.update({
        where: { id: payment.orderId },
        data: { paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED" },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actor.userId,
        actorRole: actor.roleCode,
        action: "REFUND_INITIATED",
        entityType: "Order",
        entityId: payment.orderId,
        afterState: {
          refundId: refund.id,
          razorpayRefundId: gatewayRefund.id,
          amountPaise: refundAmountPaise,
          status: refund.status,
        },
      },
      tx
    );

    return refund;
  }, DB_TX_OPTIONS);
}

/**
 * Reconciles stale CREATED Razorpay payments older than 5 minutes against gateway state.
 */
export async function reconcilePendingRazorpayPayments() {
  const { isConfigured } = getRazorpayCredentials();
  if (!isConfigured) {
    return { checked: 0, reconciled: 0 };
  }

  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  const pending = await prisma.payment.findMany({
    where: {
      provider: "RAZORPAY",
      status: "CREATED",
      razorpayOrderId: { not: null },
      createdAt: { lt: fiveMinutesAgo },
    },
    take: 25,
  });

  let reconciled = 0;
  for (const pay of pending) {
    if (!pay.razorpayOrderId) continue;
    const orderPayments = await fetchRazorpayOrderPayments(pay.razorpayOrderId);
    const captured = orderPayments.items.find(
      (p) => p.status === "captured" && p.amount === pay.amountPaise
    );
    if (captured) {
      await prisma.$transaction((tx) =>
        finalizeCapturedOrderInTx(tx, {
          paymentId: pay.id,
          orderId: pay.orderId,
          razorpayPaymentId: captured.id,
          method: captured.method,
          signatureVerified: true,
          rawPayload: captured,
        })
      );
      reconciled++;
    }
  }

  return { checked: pending.length, reconciled };
}

/**
 * Clears guest shopping bag cookie & rows after an order finishes payment.
 */
async function clearGuestCartInTx(
  tx: Prisma.TransactionClient,
  guestToken: string | null
) {
  if (!guestToken) return;
  const guestCart = await tx.cart.findUnique({
    where: { guestToken },
    select: { id: true },
  });
  if (guestCart) {
    await tx.cartItem.deleteMany({ where: { cartId: guestCart.id } });
    await tx.cart.update({
      where: { id: guestCart.id },
      data: { couponCode: null },
    });
  }
}

/**
 * Confirms an authorized customer order via UPI QR Code, Card Checkout, or Cash on Delivery
 * when paying directly without live Razorpay API credentials (or switching payment mode).
 * Server-generates the bill, dispatches Email + WhatsApp notifications, and commits stock.
 */
export async function confirmDirectOrderPayment(
  input: DirectPaymentConfirmInput
) {
  const [session, cookieStore] = await Promise.all([
    getServerSessionContext(),
    cookies(),
  ]);
  const receiptCookie = cookieStore.get(GUEST_ORDER_RECEIPT_COOKIE)?.value;
  const guestCartToken = cookieStore.get(GUEST_CART_COOKIE)?.value ?? null;

  const order = await prisma.order.findUnique({
    where: { orderNumber: input.orderNumber },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      customer: { select: { userId: true } },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  const isOwner = Boolean(
    session && order.customer?.userId === session.userId
  );
  const hasReceiptToken = receiptCookie === order.orderNumber;
  if (!isOwner && !hasReceiptToken) {
    throw new UnauthorizedError(
      "You are not authorized to confirm payment for this order."
    );
  }

  if (order.status !== "PENDING_PAYMENT") {
    return {
      orderNumber: order.orderNumber,
      alreadyConfirmed: true,
      billUrl: `/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill`,
    };
  }

  const existingPayment = order.payments[0];
  if (!existingPayment) {
    throw new NotFoundError("Payment record not found for order");
  }

  if (input.mode === "COD") {
    await prisma.$transaction(async (tx) => {
      const settings = await tx.storeSettings.findUnique({
        where: { id: "default" },
      });
      if (!settings?.codEnabled) {
        throw new ForbiddenError(
          "Cash on Delivery is currently disabled for this store."
        );
      }
      if (
        settings.codMaxPaise !== null &&
        settings.codMaxPaise !== undefined &&
        order.totalPaise > settings.codMaxPaise
      ) {
        throw new UnprocessableError(
          `Cash on Delivery is available only up to ₹${Math.floor(settings.codMaxPaise / 100)}.`
        );
      }

      await tx.payment.update({
        where: { id: existingPayment.id },
        data: {
          provider: "COD",
          method: "cod",
          rawMetadata: { mode: "COD", confirmedAt: new Date().toISOString() },
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CONFIRMED",
          paymentMethod: "COD",
          paymentStatus: "COD_PENDING",
        },
      });

      await commitOrderReservationsInTransaction(tx, order.id, session?.userId);

      if (order.customerId) {
        await tx.customerProfile.update({
          where: { id: order.customerId },
          data: {
            totalOrders: { increment: 1 },
            totalSpentPaise: { increment: order.totalPaise },
          },
        });
        const customerCart = await tx.cart.findUnique({
          where: { customerId: order.customerId },
          select: { id: true },
        });
        if (customerCart) {
          await tx.cartItem.deleteMany({ where: { cartId: customerCart.id } });
          await tx.cart.update({
            where: { id: customerCart.id },
            data: { couponCode: null },
          });
        }
      }

      await clearGuestCartInTx(tx, guestCartToken);
    }, DB_TX_OPTIONS);

    await saveOrderBillOnServer(order.id, "id").catch(() => null);
    await emitOrderNotificationEvent({
      orderId: order.id,
      eventType: "ORDER_CONFIRMED",
    });

    return {
      orderNumber: order.orderNumber,
      alreadyConfirmed: false,
      paymentMethod: "COD" as const,
      billUrl: `/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill`,
    };
  }

  if (input.mode === "CARD") {
    throw new AppError(
      "Card gateway (Razorpay) is not configured in this environment. Complete payment via UPI QR Code or Cash on Delivery.",
      503,
      "RAZORPAY_NOT_CONFIGURED"
    );
  }

  const refId = input.utrReference.trim();

  const result = await prisma.$transaction(async (tx) => {
    const freshOrder = await tx.order.findUnique({ where: { id: order.id } });
    if (!freshOrder || freshOrder.status !== "PENDING_PAYMENT") {
      return {
        orderNumber: order.orderNumber,
        alreadyConfirmed: true,
      };
    }

    await tx.payment.update({
      where: { id: existingPayment.id },
      data: {
        provider: "UPI_QR",
        razorpayPaymentId: refId,
        method: "upi_qr",
        status: "AUTHORIZED",
        signatureVerified: false,
        rawMetadata: {
          mode: "UPI_QR",
          utrReference: refId,
          awaitingMerchantVerification: true,
          submittedAt: new Date().toISOString(),
        },
      },
    });

    await commitOrderReservationsInTransaction(tx, order.id, session?.userId);

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentMethod: "UPI_QR",
        status: "CONFIRMED",
        paymentStatus: "AUTHORIZED",
      },
    });

    if (order.customerId) {
      await tx.customerProfile.update({
        where: { id: order.customerId },
        data: {
          totalOrders: { increment: 1 },
          totalSpentPaise: { increment: order.totalPaise },
        },
      });
      const customerCart = await tx.cart.findUnique({
        where: { customerId: order.customerId },
        select: { id: true },
      });
      if (customerCart) {
        await tx.cartItem.deleteMany({ where: { cartId: customerCart.id } });
        await tx.cart.update({
          where: { id: customerCart.id },
          data: { couponCode: null },
        });
      }
    }

    await clearGuestCartInTx(tx, guestCartToken);
    return {
      orderNumber: order.orderNumber,
      alreadyConfirmed: false,
    };
  }, DB_TX_OPTIONS);

  if (!result.alreadyConfirmed) {
    await saveOrderBillOnServer(order.id, "id").catch(() => null);
    await emitOrderNotificationEvent({
      orderId: order.id,
      eventType: "ORDER_CONFIRMED",
    });
  }

  return {
    orderNumber: order.orderNumber,
    alreadyConfirmed: result.alreadyConfirmed,
    paymentMethod: "UPI_QR" as const,
    referenceId: refId,
    billUrl: `/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill`,
  };
}

/**
 * Allows authorized staff/admin to mark a manual UPI QR (AUTHORIZED) payment as CAPTURED
 * after verifying the UTR against bank statements, or mark COD_PENDING as COD_COLLECTED.
 */
export async function verifyManualOrderPaymentByAdmin(params: {
  orderId: string;
  actor: AuthenticatedContext;
  note?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!order) {
      throw new NotFoundError("Order not found");
    }

    const latestPayment = order.payments[0];
    if (order.paymentStatus === "AUTHORIZED" && latestPayment) {
      await tx.payment.update({
        where: { id: latestPayment.id },
        data: {
          status: "CAPTURED",
          signatureVerified: true,
          capturedAt: latestPayment.capturedAt ?? new Date(),
        },
      });
      const updated = await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "CAPTURED" },
      });
      await recordAuditLog(
        {
          actorUserId: params.actor.userId,
          actorRole: params.actor.roleCode,
          action: "ORDER_PAYMENT_VERIFIED",
          entityType: "Order",
          entityId: order.id,
          beforeState: { paymentStatus: order.paymentStatus },
          afterState: { paymentStatus: "CAPTURED", note: params.note ?? null },
        },
        tx
      );
      return updated;
    }

    if (order.paymentStatus === "COD_PENDING") {
      if (latestPayment) {
        await tx.payment.update({
          where: { id: latestPayment.id },
          data: {
            status: "CAPTURED",
            capturedAt: latestPayment.capturedAt ?? new Date(),
          },
        });
      }
      const updated = await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "COD_COLLECTED" },
      });
      await recordAuditLog(
        {
          actorUserId: params.actor.userId,
          actorRole: params.actor.roleCode,
          action: "COD_PAYMENT_COLLECTED",
          entityType: "Order",
          entityId: order.id,
          beforeState: { paymentStatus: order.paymentStatus },
          afterState: { paymentStatus: "COD_COLLECTED", note: params.note ?? null },
        },
        tx
      );
      return updated;
    }

    throw new UnprocessableError(
      `Order payment in status ${order.paymentStatus} does not require manual verification.`
    );
  });
}
