import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

function resolveDateRange(range: string, fromStr: string | null, toStr: string | null) {
  const now = new Date();
  let start: Date | undefined;
  let end: Date | undefined;

  if (range === "today") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (range === "7d") {
    start = new Date(now.getTime() - 7 * 86400000);
  } else if (range === "30d") {
    start = new Date(now.getTime() - 30 * 86400000);
  } else if (range === "90d") {
    start = new Date(now.getTime() - 90 * 86400000);
  } else if (range === "year") {
    start = new Date(now.getFullYear(), 0, 1);
  } else if (range === "custom" && fromStr) {
    start = new Date(fromStr);
    if (toStr) {
      end = new Date(toStr);
      end.setHours(23, 59, 59, 999);
    }
  }
  return { start, end };
}

export async function GET(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "all";
  const { start, end } = resolveDateRange(
    range,
    searchParams.get("from"),
    searchParams.get("to")
  );

  const dateFilter =
    start || end
      ? {
          createdAt: {
            ...(start ? { gte: start } : {}),
            ...(end ? { lte: end } : {}),
          },
        }
      : {};

  const [
    allOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    outOfStockCount,
    recentCustomers,
    topItems,
    unreadNotifs,
  ] = await Promise.all([
    prisma.order.findMany({
      where: dateFilter,
      include: {
        items: true,
        payments: { select: { method: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: { stock: { gt: 0, lte: 5 } },
      select: { id: true, name: true, sku: true, stock: true, lowStockThreshold: true },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    prisma.product.count({ where: { stock: { lte: 0 } } }),
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, totalPriceBdt: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.adminNotification.count({ where: { isRead: false } }),
  ]);

  let totalRevenueBdt = 0;
  let pendingOrders = 0;
  let processingOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;

  const dailyBuckets: Record<string, number> = {};

  for (const o of allOrders) {
    if (o.status !== "CANCELLED" && o.status !== "REFUNDED") {
      totalRevenueBdt += o.totalBdt;
      const dayKey = new Date(o.createdAt).toISOString().slice(0, 10);
      dailyBuckets[dayKey] = (dailyBuckets[dayKey] || 0) + o.totalBdt;
    }
    if (o.status === "ORDER_PLACED" || o.status === "ORDER_CONFIRMED") pendingOrders++;
    else if (["PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"].includes(o.status))
      processingOrders++;
    else if (o.status === "DELIVERED") completedOrders++;
    else if (o.status === "CANCELLED") cancelledOrders++;
  }

  const salesTrend = Object.entries(dailyBuckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, revenueBdt]) => ({ date, revenueBdt }));

  return NextResponse.json({
    metrics: {
      totalSalesBdt: totalRevenueBdt,
      totalOrders: allOrders.length,
      totalProducts,
      totalCustomers,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
      lowStockCount: lowStockProducts.length,
      outOfStockCount,
      unreadNotifications: unreadNotifs,
    },
    recentOrders: allOrders.slice(0, 8),
    recentCustomers,
    lowStockProducts,
    bestSellingProducts: topItems.map((i) => ({
      productName: i.productName,
      unitsSold: i._sum.quantity || 0,
      revenueBdt: i._sum.totalPriceBdt || 0,
    })),
    salesTrend,
  });
}
