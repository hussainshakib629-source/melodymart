import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const [
    totalOrders,
    pendingOrders,
    totalProducts,
    totalCustomers,
    salesAgg,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["ORDER_PLACED", "ORDER_CONFIRMED", "PROCESSING"] } },
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { totalBdt: true },
    }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payments: { select: { method: true, status: true } },
      },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      select: { id: true, name: true, sku: true, stock: true },
      orderBy: { stock: "asc" },
      take: 6,
    }),
  ]);

  return NextResponse.json({
    metrics: {
      totalSalesBdt: salesAgg._sum.totalBdt || 0,
      totalOrders,
      pendingOrders,
      totalProducts,
      totalCustomers,
    },
    recentOrders,
    lowStockProducts,
  });
}
