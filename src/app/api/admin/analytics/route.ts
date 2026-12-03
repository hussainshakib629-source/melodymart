import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin(["ACCOUNTANT", "PRODUCT_MANAGER", "ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const [wishlistGroup, products, orders, categories] = await Promise.all([
    prisma.wishlistItem.groupBy({
      by: ["productId"],
      _count: { productId: true },
      orderBy: { _count: { productId: "desc" } },
      take: 10,
    }),
    prisma.product.findMany({
      select: { id: true, name: true, sku: true, priceBdt: true, stock: true, categoryId: true },
    }),
    prisma.order.findMany({
      include: { items: true, payments: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
    }),
  ]);

  const productLookup = new Map(products.map((p) => [p.id, p]));
  const wishlistAnalytics = wishlistGroup.map((w) => ({
    productId: w.productId,
    productName: productLookup.get(w.productId)?.name || "Unknown",
    sku: productLookup.get(w.productId)?.sku || "",
    priceBdt: productLookup.get(w.productId)?.priceBdt || 0,
    saves: w._count.productId,
  }));

  const categorySales: Record<string, { name: string; count: number }> = {};
  for (const c of categories) {
    categorySales[c.id] = { name: c.name, count: c._count.products };
  }

  const productPerformanceMap: Record<string, { name: string; sku: string; qty: number; revenue: number }> = {};
  for (const ord of orders) {
    if (ord.status === "CANCELLED") continue;
    for (const it of ord.items) {
      if (!productPerformanceMap[it.sku]) {
        productPerformanceMap[it.sku] = { name: it.productName, sku: it.sku, qty: 0, revenue: 0 };
      }
      productPerformanceMap[it.sku].qty += it.quantity;
      productPerformanceMap[it.sku].revenue += it.totalPriceBdt;
    }
  }

  return NextResponse.json({
    wishlistAnalytics,
    productPerformance: Object.values(productPerformanceMap).sort((a, b) => b.revenue - a.revenue),
    topCategories: Object.values(categorySales)
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    orders,
  });
}
