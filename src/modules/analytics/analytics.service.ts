import "server-only";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";

const IST_OFFSET_MS = 330 * 60 * 1000;

function getIstDayBoundsUtc(reference = new Date()) {
  const istNow = new Date(reference.getTime() + IST_OFFSET_MS);
  const startOfDayIst = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate()
  );
  const startOfMonthIst = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    1
  );

  return {
    todayStartUtc: new Date(startOfDayIst - IST_OFFSET_MS),
    monthStartUtc: new Date(startOfMonthIst - IST_OFFSET_MS),
  };
}

export async function getAdminAnalyticsOverview() {
  if (!hasDatabaseConfig()) {
    return {
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalCustomers: 0,
      totalRevenuePaise: 0,
      todayRevenuePaise: 0,
      monthlyRevenuePaise: 0,
      lowStockItems: [],
      bestSellingProducts: [],
      recentPayments: [],
      dailySales: [],
    };
  }

  const { todayStartUtc, monthStartUtc } = getIstDayBoundsUtc();
  const fourteenDaysAgo = new Date(todayStartUtc.getTime() - 13 * 86400_000);

  const nonCancelledFilter = { status: { not: "CANCELLED" as const } };

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalRevAgg,
    todayRevAgg,
    monthRevAgg,
    inventories,
    topItemsGrouped,
    recentPayments,
    recentOrdersForSeries,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING"] } },
    }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),
    prisma.customerProfile.count(),
    prisma.order.aggregate({
      where: nonCancelledFilter,
      _sum: { totalPaise: true },
    }),
    prisma.order.aggregate({
      where: { ...nonCancelledFilter, placedAt: { gte: todayStartUtc } },
      _sum: { totalPaise: true },
    }),
    prisma.order.aggregate({
      where: { ...nonCancelledFilter, placedAt: { gte: monthStartUtc } },
      _sum: { totalPaise: true },
    }),
    prisma.inventory.findMany({
      include: {
        variant: {
          include: {
            product: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["productId", "productNameSnapshot"],
      where: { order: nonCancelledFilter },
      _sum: { quantity: true, lineTotalPaise: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        order: { select: { orderNumber: true, status: true } },
      },
    }),
    prisma.order.findMany({
      where: { ...nonCancelledFilter, placedAt: { gte: fourteenDaysAgo } },
      select: { placedAt: true, totalPaise: true },
    }),
  ]);

  const lowStockItems = inventories
    .filter((inv) => inv.onHand - inv.reserved <= inv.lowStockThreshold)
    .slice(0, 10)
    .map((inv) => ({
      inventoryId: inv.id,
      variantId: inv.variantId,
      productId: inv.variant.product.id,
      productName: inv.variant.product.name,
      variantTitle: inv.variant.title,
      sku: inv.variant.sku,
      onHand: inv.onHand,
      reserved: inv.reserved,
      available: Math.max(0, inv.onHand - inv.reserved),
      lowStockThreshold: inv.lowStockThreshold,
    }));

  const dayMap = new Map<string, number>();
  for (let i = 0; i < 14; i++) {
    const d = new Date(fourteenDaysAgo.getTime() + i * 86400_000 + IST_OFFSET_MS);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, 0);
  }
  for (const ord of recentOrdersForSeries) {
    const istDate = new Date(ord.placedAt.getTime() + IST_OFFSET_MS);
    const key = istDate.toISOString().slice(0, 10);
    if (dayMap.has(key)) {
      dayMap.set(key, (dayMap.get(key) ?? 0) + ord.totalPaise);
    }
  }

  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalRevenuePaise: totalRevAgg._sum.totalPaise ?? 0,
    todayRevenuePaise: todayRevAgg._sum.totalPaise ?? 0,
    monthlyRevenuePaise: monthRevAgg._sum.totalPaise ?? 0,
    lowStockItems,
    bestSellingProducts: topItemsGrouped.map((item) => ({
      productId: item.productId,
      name: item.productNameSnapshot,
      unitsSold: item._sum.quantity ?? 0,
      revenuePaise: item._sum.lineTotalPaise ?? 0,
    })),
    recentPayments,
    dailySales: Array.from(dayMap.entries()).map(([date, revenuePaise]) => ({
      date,
      revenuePaise,
    })),
  };
}
