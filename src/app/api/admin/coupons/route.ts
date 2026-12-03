import { NextResponse } from "next/server";
import type { DiscountType, Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const ALLOWED: Role[] = ["ORDER_MANAGER", "CONTENT_MANAGER"];

export async function GET() {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(ALLOWED);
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
        usageLimit: body.usageLimit ? Math.max(1, Math.round(Number(body.usageLimit))) : null,
        perCustomerLimit: body.perCustomerLimit ? Math.max(1, Math.round(Number(body.perCustomerLimit))) : null,
        applicableCategorySlug: body.applicableCategorySlug ? String(body.applicableCategorySlug).trim() : null,
        startsAt: body.startsAt ? new Date(String(body.startsAt)) : null,
        expiresAt: body.expiresAt ? new Date(String(body.expiresAt)) : null,
        isActive: Boolean(body.isActive ?? true),
      },
    });
    await recordAuditLog(auth.session, "CREATE_COUPON", "Coupon", coupon.id, code);
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
      ...(body.discountType !== undefined ? { discountType: (body.discountType === "FIXED" ? "FIXED" : "PERCENT") as DiscountType } : {}),
      ...(body.discountValue !== undefined ? { discountValue: Math.max(1, Math.round(Number(body.discountValue))) } : {}),
      ...(body.minOrderBdt !== undefined ? { minOrderBdt: Math.max(0, Math.round(Number(body.minOrderBdt))) } : {}),
      ...(body.maxDiscountBdt !== undefined ? { maxDiscountBdt: body.maxDiscountBdt ? Math.round(Number(body.maxDiscountBdt)) : null } : {}),
      ...(body.usageLimit !== undefined ? { usageLimit: body.usageLimit ? Math.round(Number(body.usageLimit)) : null } : {}),
      ...(body.perCustomerLimit !== undefined ? { perCustomerLimit: body.perCustomerLimit ? Math.round(Number(body.perCustomerLimit)) : null } : {}),
      ...(body.applicableCategorySlug !== undefined ? { applicableCategorySlug: body.applicableCategorySlug ? String(body.applicableCategorySlug).trim() : null } : {}),
      ...(body.startsAt !== undefined ? { startsAt: body.startsAt ? new Date(String(body.startsAt)) : null } : {}),
      ...(body.expiresAt !== undefined ? { expiresAt: body.expiresAt ? new Date(String(body.expiresAt)) : null } : {}),
    },
  });
  await recordAuditLog(auth.session, "UPDATE_COUPON", "Coupon", id, `${coupon.code} (active=${coupon.isActive})`);
  return NextResponse.json({ coupon });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.coupon.delete({ where: { id } });
  await recordAuditLog(auth.session, "DELETE_COUPON", "Coupon", id);
  return NextResponse.json({ ok: true });
}
