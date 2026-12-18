import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { DB_TX_OPTIONS, prisma, shouldUseSecureCookie } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import {
  ForbiddenError,
  NotFoundError,
  UnprocessableError,
  ValidationError,
} from "@/lib/errors";
import { calculateLineTotalPaise } from "@/lib/money";
import { getServerSessionContext } from "@/modules/auth/rbac";
import {
  GUEST_CART_COOKIE,
  getHydratedCart,
  mergeGuestCartIntoCustomer,
} from "@/modules/cart/cart.service";
import { ensureCustomerProfile } from "@/modules/customers/customers.service";
import {
  commitOrderReservationsInTransaction,
  releaseOrRestoreOrderStockInTransaction,
  reserveStockInTransaction,
} from "@/modules/inventory/inventory.service";
import { evaluateCouponEligibility } from "@/modules/promotions/coupon-calculator";
import {
  attachRazorpayGatewayOrder,
} from "@/modules/payments/payments.service";
import { getRazorpayCredentials } from "@/integrations/razorpay/razorpay-client";
import { emitOrderNotificationEvent } from "@/inngest/dispatch";
import { buildUpiPaymentUri, resolveMerchantUpiConfig } from "@/lib/upi";
import { saveOrderBillOnServer } from "./bill.service";
import { GUEST_ORDER_RECEIPT_COOKIE } from "./orders.constants";
import { isCustomerCancellable } from "./order-state-machine";
import { calculateShippingFeePaise } from "./shipping-calculator";
import type { CheckoutInput } from "./orders.schemas";

export { GUEST_ORDER_RECEIPT_COOKIE };

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${y}${m}${d}-${suffix}`;
}

export async function getCheckoutContext() {
  const session = await getServerSessionContext();
  const cart = await getHydratedCart();
  const { isConfigured: razorpayEnabled, isTestMode: razorpayTestMode } =
    getRazorpayCredentials();

  if (!hasDatabaseConfig()) {
    return {
      cart,
      customer: null,
      addresses: [],
      codEnabled: true,
      codMaxPaise: null as number | null,
      razorpayEnabled,
      razorpayTestMode,
      upiConfig: resolveMerchantUpiConfig(null),
    };
  }

  const settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  });
  const upiConfig = resolveMerchantUpiConfig(settings);

  if (!session) {
    return {
      cart,
      customer: null,
      addresses: [],
      codEnabled: settings?.codEnabled ?? false,
      codMaxPaise: settings?.codMaxPaise ?? null,
      razorpayEnabled,
      razorpayTestMode,
      upiConfig,
    };
  }

  const profile = await ensureCustomerProfile(session.userId);
  const addresses = await prisma.address.findMany({
    where: { customerId: profile.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return {
    cart,
    customer: {
      name: session.name,
      email: session.email,
      phone: profile.phone ?? "",
      whatsappOptIn: profile.whatsappOptIn,
    },
    addresses,
    codEnabled: settings?.codEnabled ?? false,
    codMaxPaise: settings?.codMaxPaise ?? null,
    razorpayEnabled,
    razorpayTestMode,
    upiConfig,
  };
}

/**
 * Validates cart, pricing, coupon, shipping, and stock transactionally on the server
 * to create an immutable Order + OrderItem + OrderAddress snapshot and StockReservation.
 */
export async function createCheckoutOrder(input: CheckoutInput) {
  if (!hasDatabaseConfig()) {
    throw new UnprocessableError("Database is not configured");
  }

  const session = await getServerSessionContext();
  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_CART_COOKIE)?.value ?? null;

  let customerProfileId: string | null = null;
  if (session) {
    const profile = await ensureCustomerProfile(session.userId);
    customerProfileId = profile.id;
    if (guestToken) {
      await mergeGuestCartIntoCustomer(guestToken, profile.id);
      cookieStore.delete(GUEST_CART_COOKIE);
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    const settings = await tx.storeSettings.findUnique({
      where: { id: "default" },
    });

    if (input.paymentMethod === "COD" && !settings?.codEnabled) {
      throw new ForbiddenError(
        "Cash on Delivery is currently disabled for this store."
      );
    }

    const cart = customerProfileId
      ? await tx.cart.findUnique({
          where: { customerId: customerProfileId },
          include: {
            items: {
              include: {
                variant: {
                  include: {
                    images: {
                      orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                      take: 1,
                    },
                    product: {
                      include: {
                        categories: { select: { categoryId: true } },
                        images: {
                          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                          take: 1,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        })
      : guestToken
        ? await tx.cart.findUnique({
            where: { guestToken },
            include: {
              items: {
                include: {
                  variant: {
                    include: {
                      images: {
                        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                        take: 1,
                      },
                      product: {
                        include: {
                          categories: { select: { categoryId: true } },
                          images: {
                            orderBy: [
                              { isPrimary: "desc" },
                              { sortOrder: "asc" },
                            ],
                            take: 1,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          })
        : null;

    if (!cart || cart.items.length === 0) {
      throw new ValidationError("Your shopping bag is empty.");
    }

    const activeItems = cart.items.filter(
      (i) => i.variant.isActive && i.variant.product.status === "ACTIVE"
    );

    if (activeItems.length === 0) {
      throw new ValidationError(
        "No purchasable items remain in your shopping bag."
      );
    }

    const subtotalPaise = activeItems.reduce(
      (sum, item) =>
        sum + calculateLineTotalPaise(item.variant.pricePaise, item.quantity),
      0
    );

    let discountPaise = 0;
    let appliedCouponId: string | null = null;
    let appliedCouponCode: string | null = null;

    if (cart.couponCode) {
      const coupon = await tx.coupon.findUnique({
        where: { code: cart.couponCode },
      });

      if (coupon) {
        const [customerRedemptions, priorOrders] = customerProfileId
          ? await Promise.all([
              tx.couponRedemption.count({
                where: {
                  couponId: coupon.id,
                  customerId: customerProfileId,
                },
              }),
              tx.order.count({
                where: {
                  customerId: customerProfileId,
                  status: { not: "CANCELLED" },
                },
              }),
            ])
          : [0, 0];

        const evalRes = evaluateCouponEligibility(coupon, {
          items: activeItems.map((i) => ({
            productId: i.variant.product.id,
            categoryIds: i.variant.product.categories.map((c) => c.categoryId),
            lineTotalPaise: calculateLineTotalPaise(
              i.variant.pricePaise,
              i.quantity
            ),
          })),
          customerRedemptionCount: customerRedemptions,
          customerPriorOrdersCount: priorOrders,
          isGuest: !customerProfileId,
        });

        if (evalRes.valid) {
          discountPaise = evalRes.discountPaise;
          appliedCouponId = evalRes.couponId;
          appliedCouponCode = evalRes.code;
        }
      }
    }

    const netSubtotal = Math.max(0, subtotalPaise - discountPaise);
    const shippingPaise = calculateShippingFeePaise(netSubtotal, {
      flatShippingPaise: settings?.flatShippingPaise ?? 0,
      freeShippingThresholdPaise: settings?.freeShippingThresholdPaise ?? null,
    });
    const totalPaise = netSubtotal + shippingPaise;
    const isCod = input.paymentMethod === "COD";

    // Duplicate-submission protection: reuse identical PENDING_PAYMENT order placed within 30s
    if (!isCod) {
      const thirtySecondsAgo = new Date(Date.now() - 30_000);
      const recentOpenOrder = await tx.order.findFirst({
        where: {
          status: "PENDING_PAYMENT",
          paymentMethod: input.paymentMethod,
          totalPaise,
          placedAt: { gte: thirtySecondsAgo },
          ...(customerProfileId
            ? { customerId: customerProfileId }
            : { guestEmail: input.email, guestPhone: input.phone }),
        },
        include: {
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          items: { select: { variantId: true, quantity: true } },
        },
        orderBy: { placedAt: "desc" },
      });

      const cartSignature = activeItems
        .map((i) => `${i.variant.id}:${i.quantity}`)
        .sort()
        .join("|");
      const openSignature = recentOpenOrder?.items
        .map((i) => `${i.variantId}:${i.quantity}`)
        .sort()
        .join("|");

      if (recentOpenOrder && recentOpenOrder.payments[0] && cartSignature === openSignature) {
        return {
          orderId: recentOpenOrder.id,
          orderNumber: recentOpenOrder.orderNumber,
          paymentId: recentOpenOrder.payments[0].id,
          paymentMethod: recentOpenOrder.paymentMethod,
          status: recentOpenOrder.status,
          paymentStatus: recentOpenOrder.paymentStatus,
          totalPaise: recentOpenOrder.totalPaise,
          upiConfig: resolveMerchantUpiConfig(settings),
          reusedPendingOrder: true,
          existingRazorpayOrderId:
            recentOpenOrder.payments[0].razorpayOrderId ?? null,
        };
      }
    }

    if (
      input.paymentMethod === "COD" &&
      settings?.codMaxPaise !== null &&
      settings?.codMaxPaise !== undefined &&
      totalPaise > settings.codMaxPaise
    ) {
      throw new UnprocessableError(
        `Cash on Delivery is available only up to ₹${Math.floor(settings.codMaxPaise / 100)}.`
      );
    }

    const orderNumber = generateOrderNumber();

    const order = await tx.order.create({
      data: {
        orderNumber,
        customerId: customerProfileId,
        guestEmail: customerProfileId ? null : input.email,
        guestPhone: customerProfileId ? null : input.phone,
        status: isCod ? "CONFIRMED" : "PENDING_PAYMENT",
        paymentStatus: isCod ? "COD_PENDING" : "PENDING",
        paymentMethod: input.paymentMethod,
        currency: "INR",
        subtotalPaise,
        discountPaise,
        shippingPaise,
        taxPaise: 0,
        totalPaise,
        couponCode: appliedCouponCode,
        customerNotes: input.customerNotes || null,
        whatsappOptIn: input.whatsappOptIn ?? true,
        items: {
          create: activeItems.map((item) => ({
            productId: item.variant.product.id,
            variantId: item.variant.id,
            productNameSnapshot: item.variant.product.name,
            variantTitleSnapshot: item.variant.title,
            skuSnapshot: item.variant.sku,
            imageUrlSnapshot:
              item.variant.images[0]?.url ?? item.variant.product.images[0]?.url ?? null,
            quantity: item.quantity,
            unitPricePaise: item.variant.pricePaise,
            unitMrpPaise: item.variant.mrpPaise,
            lineTotalPaise: calculateLineTotalPaise(
              item.variant.pricePaise,
              item.quantity
            ),
          })),
        },
        address: {
          create: {
            recipientName: input.recipientName,
            phone: input.phone,
            email: input.email,
            line1: input.line1,
            line2: input.line2 || null,
            landmark: input.landmark || null,
            city: input.city,
            state: input.state,
            pincode: input.pincode,
            country: "IN",
          },
        },
      },
    });

    // Lock and reserve stock atomically inside the same transaction
    await reserveStockInTransaction(
      tx,
      order.id,
      activeItems.map((item) => ({
        variantId: item.variant.id,
        quantity: item.quantity,
        label: `${item.variant.product.name} (${item.variant.title})`,
      })),
      15
    );

    if (appliedCouponId) {
      await tx.couponRedemption.create({
        data: {
          couponId: appliedCouponId,
          orderId: order.id,
          customerId: customerProfileId,
          discountAppliedPaise: discountPaise,
        },
      });
      await tx.coupon.update({
        where: { id: appliedCouponId },
        data: { usageCount: { increment: 1 } },
      });
    }

    if (customerProfileId && input.whatsappOptIn !== undefined) {
      await tx.customerProfile.update({
        where: { id: customerProfileId },
        data: {
          whatsappOptIn: input.whatsappOptIn,
          whatsappOptInAt: input.whatsappOptIn ? new Date() : null,
        },
      });
    }

    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        provider: input.paymentMethod,
        amountPaise: totalPaise,
        currency: "INR",
        status: "CREATED",
      },
    });

    if (isCod) {
      await commitOrderReservationsInTransaction(
        tx,
        order.id,
        session?.userId
      );
      if (customerProfileId) {
        await tx.customerProfile.update({
          where: { id: customerProfileId },
          data: {
            totalOrders: { increment: 1 },
            totalSpentPaise: { increment: totalPaise },
          },
        });
      }
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: { couponCode: null },
      });
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentId: payment.id,
      paymentMethod: order.paymentMethod,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalPaise: order.totalPaise,
      upiConfig: resolveMerchantUpiConfig(settings),
      reusedPendingOrder: false,
      existingRazorpayOrderId: null as string | null,
    };
  }, DB_TX_OPTIONS);

  // Store short-lived HttpOnly confirmation cookie so guest/customer can view /checkout/success safely
  cookieStore.set(GUEST_ORDER_RECEIPT_COOKIE, result.orderNumber, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60, // 1 hour
  });

  const { keyId: rzpKeyId, isConfigured: rzpConfigured } =
    getRazorpayCredentials();
  const razorpay =
    result.paymentMethod === "RAZORPAY" || result.paymentMethod === "CARD"
      ? result.reusedPendingOrder &&
        result.existingRazorpayOrderId &&
        rzpConfigured
        ? {
            keyId: rzpKeyId,
            razorpayOrderId: result.existingRazorpayOrderId,
            amountPaise: result.totalPaise,
            currency: "INR" as const,
          }
        : await attachRazorpayGatewayOrder({
            paymentId: result.paymentId,
            orderNumber: result.orderNumber,
            amountPaise: result.totalPaise,
          })
      : null;

  const upiQr =
    result.paymentMethod !== "COD"
      ? {
          upiId: result.upiConfig.upiId,
          payeeName: result.upiConfig.payeeName,
          isConfiguredVpa: result.upiConfig.isConfiguredVpa,
          upiUrl: buildUpiPaymentUri({
            upiId: result.upiConfig.upiId,
            payeeName: result.upiConfig.payeeName,
            amountPaise: result.totalPaise,
            orderNumber: result.orderNumber,
          }),
        }
      : null;

  if (result.paymentMethod === "COD") {
    await saveOrderBillOnServer(result.orderId, "id").catch(() => null);
    await emitOrderNotificationEvent({
      orderId: result.orderId,
      eventType: "ORDER_CONFIRMED",
    });
  }

  return {
    ...result,
    razorpay,
    upiQr,
    billUrl: `/api/v1/orders/${encodeURIComponent(result.orderNumber)}/bill`,
  };
}

/**
 * Cancels an eligible customer order before shipment and restores/releases stock.
 */
export async function cancelCustomerOrder(
  userId: string,
  orderNumber: string,
  reason: string
) {
  const profile = await ensureCustomerProfile(userId);

  const cancelled = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { orderNumber, customerId: profile.id },
    });

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    if (!isCustomerCancellable(order.status)) {
      throw new UnprocessableError(
        `Order in status ${order.status} cannot be cancelled directly.`
      );
    }

    await releaseOrRestoreOrderStockInTransaction(
      tx,
      order.id,
      userId,
      reason
    );

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        cancelledReason: reason,
      },
    });

    if (
      order.customerId &&
      order.status !== "PENDING_PAYMENT" &&
      (order.paymentStatus === "CAPTURED" ||
        order.paymentStatus === "AUTHORIZED" ||
        order.paymentStatus === "COD_PENDING" ||
        order.paymentStatus === "COD_COLLECTED")
    ) {
      const cust = await tx.customerProfile.findUnique({
        where: { id: order.customerId },
        select: { totalOrders: true, totalSpentPaise: true },
      });
      if (cust) {
        await tx.customerProfile.update({
          where: { id: order.customerId },
          data: {
            totalOrders: Math.max(0, cust.totalOrders - 1),
            totalSpentPaise: Math.max(0, cust.totalSpentPaise - order.totalPaise),
          },
        });
      }
    }

    return updatedOrder;
  }, DB_TX_OPTIONS);

  await emitOrderNotificationEvent({
    orderId: cancelled.id,
    eventType: "ORDER_CANCELLED",
  });

  return cancelled;
}

/**
 * Reads order receipt for /checkout/success & /bill downloads with session, admin role,
 * or confirmation-cookie verification.
 */
export async function getAuthorizedOrderReceipt(
  orderNumber: string,
  options?: { allowAdmin?: boolean }
) {
  if (!hasDatabaseConfig()) {
    return null;
  }

  const session = await getServerSessionContext();
  const cookieStore = await cookies();
  const receiptCookie = cookieStore.get(GUEST_ORDER_RECEIPT_COOKIE)?.value;

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        address: true,
        payments: { orderBy: { createdAt: "desc" } },
        notifications: { orderBy: { createdAt: "desc" }, take: 10 },
        customer: { select: { userId: true } },
      },
    }),
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!order) {
    return null;
  }

  const isOwner = Boolean(
    session && order.customer?.userId === session.userId
  );
  const isStaff = Boolean(
    options?.allowAdmin &&
      session &&
      (session.roleCode === "SUPER_ADMIN" ||
        session.roleCode === "ADMIN" ||
        session.roleCode === "MANAGER" ||
        session.roleCode === "STAFF" ||
        session.roleCode === "SALESPERSON")
  );
  const hasReceiptToken = receiptCookie === order.orderNumber;

  if (!isOwner && !hasReceiptToken && !isStaff) {
    return null;
  }

  const upiConfig = resolveMerchantUpiConfig(settings);
  const upiUrl = buildUpiPaymentUri({
    upiId: upiConfig.upiId,
    payeeName: upiConfig.payeeName,
    amountPaise: order.totalPaise,
    orderNumber: order.orderNumber,
  });

  const billSnapshot =
    order.status !== "PENDING_PAYMENT"
      ? await saveOrderBillOnServer(order.id, "id").catch(() => null)
      : null;

  return {
    ...order,
    upiQr: {
      upiId: upiConfig.upiId,
      payeeName: upiConfig.payeeName,
      isConfiguredVpa: upiConfig.isConfiguredVpa,
      upiUrl,
    },
    codEnabled: settings?.codEnabled ?? false,
    codMaxPaise: settings?.codMaxPaise ?? null,
    businessWhatsappNumber: settings?.whatsappNumber ?? null,
    brandName: settings?.brandName ?? "Nikita Novelty",
    whatsappBillText: billSnapshot?.whatsappText ?? null,
    billFilePath: billSnapshot?.relativePath ?? null,
    billUrl: `/api/v1/orders/${encodeURIComponent(order.orderNumber)}/bill`,
  };
}
