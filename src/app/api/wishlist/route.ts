import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ items: [], authenticated: false });
  }
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    include: {
      product: {
        include: {
          brand: true,
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    authenticated: true,
    items: rows.map((r) => r.product),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, storedLocally: true });
  }
  const body = await request.json();
  const productId = String(body.productId || "");
  if (!productId) {
    return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false, authenticated: true });
  }

  await prisma.wishlistItem.create({
    data: { userId: session.userId, productId },
  });
  return NextResponse.json({ saved: true, authenticated: true });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const body = await request.json();
  const productIds: string[] = Array.isArray(body.productIds) ? body.productIds : [];
  for (const productId of productIds) {
    await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: session.userId, productId } },
      update: {},
      create: { userId: session.userId, productId },
    });
  }
  return NextResponse.json({ ok: true });
}
