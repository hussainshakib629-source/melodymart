import { NextResponse } from "next/server";
import type { DiscountType } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    const discountType = (body.discountType === "FIXED" ? "FIXED" : "PERCENT") as DiscountType;
    const discountValue = Math.max(1, Math.round(Number(body.discountValue || 0)));
    const minOrderBdt = Math.max(0, Math.round(Number(body.minOrderBdt || 0)));
    const maxDiscountBdt = body.maxDiscountBdt ? Math.round(Number(body.maxDiscountBdt)) : null;

    if (!code) return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description: body.description ? String(body.description) : null,
        discountType,
        discountValue,
        minOrderBdt,
        maxDiscountBdt,
        isActive: Boolean(body.isActive ?? true),
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });

  const coupon = await prisma.coupon.update({
    where: { id },
    data: { isActive: Boolean(body.isActive) },
  });
  return NextResponse.json({ coupon });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
