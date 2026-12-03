import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await guardAdmin(["PRODUCT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const [products, logs] = await Promise.all([
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        lowStockThreshold: true,
        priceBdt: true,
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    }),
    prisma.inventoryLog.findMany({
      include: { product: { select: { name: true, sku: true } } },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
  ]);

  return NextResponse.json({ products, logs });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(["PRODUCT_MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const productId = String(body.productId || "");
    const mode = String(body.mode || "SET"); // SET | IN | OUT
    const qty = Math.round(Number(body.qty || 0));
    const reason = String(body.reason || "Manual adjustment").trim();

    if (!productId || !reason) {
      return NextResponse.json({ error: "Product and reason are required." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    let newStock = product.stock;
    if (mode === "IN") newStock = product.stock + Math.max(0, qty);
    else if (mode === "OUT") newStock = Math.max(0, product.stock - Math.max(0, qty));
    else newStock = Math.max(0, qty);

    const changeQty = newStock - product.stock;

    await prisma.$transaction([
      prisma.product.update({
        where: { id: productId },
        data: { stock: newStock },
      }),
      prisma.inventoryLog.create({
        data: {
          productId,
          previousQty: product.stock,
          newQty: newStock,
          changeQty,
          reason,
          adminUserId: auth.session.userId,
          adminEmail: auth.session.email,
        },
      }),
    ]);

    await recordAuditLog(
      auth.session,
      "INVENTORY_ADJUST",
      "Product",
      productId,
      `${product.sku}: ${product.stock} -> ${newStock} (${reason})`
    );

    return NextResponse.json({ ok: true, newStock });
  } catch (err) {
    console.error("Inventory error:", err);
    return NextResponse.json({ error: "Failed to adjust inventory." }, { status: 500 });
  }
}
