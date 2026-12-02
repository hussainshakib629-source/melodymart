import { NextResponse } from "next/server";
import type { ReviewStatus } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  const status = body.status as ReviewStatus;
  if (!id || !["APPROVED", "PENDING", "REJECTED"].includes(status)) {
    return NextResponse.json({ error: "Invalid review update." }, { status: 400 });
  }

  const review = await prisma.review.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ review });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.review.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
