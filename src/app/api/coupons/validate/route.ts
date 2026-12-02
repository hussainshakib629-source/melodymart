import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeCouponDiscount } from "@/lib/format";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotalBdt = Number(body.subtotalBdt || 0);

    if (!code) {
      return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    const evalRes = computeCouponDiscount(coupon, subtotalBdt);
    if (!evalRes.valid) {
      return NextResponse.json({ error: evalRes.reason }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      code: coupon!.code,
      discountBdt: evalRes.discountBdt,
      description: coupon!.description,
    });
  } catch {
    return NextResponse.json({ error: "Failed to validate coupon." }, { status: 500 });
  }
}
