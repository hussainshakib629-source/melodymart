import { NextResponse } from "next/server";
import type { ReviewStatus, Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const ALLOWED: Role[] = ["SUPPORT_MANAGER"];

export async function GET() {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
  }

  const data: {
    status?: ReviewStatus;
    adminReply?: string | null;
    isHidden?: boolean;
    reportedReason?: string | null;
  } = {};

  if (body.status !== undefined) {
    const status = String(body.status) as ReviewStatus;
    if (!["APPROVED", "PENDING", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
    }
    data.status = status;
  }
  if (body.adminReply !== undefined) {
    data.adminReply = body.adminReply ? String(body.adminReply).trim() : null;
  }
  if (body.isHidden !== undefined) {
    data.isHidden = Boolean(body.isHidden);
  }
  if (body.reportedReason !== undefined) {
    data.reportedReason = body.reportedReason ? String(body.reportedReason).trim() : null;
  }

  const review = await prisma.review.update({
    where: { id },
    data,
  });

  await recordAuditLog(auth.session, "MODERATE_REVIEW", "Review", id, JSON.stringify(data));
  return NextResponse.json({ review });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.review.delete({ where: { id } });
  await recordAuditLog(auth.session, "DELETE_REVIEW", "Review", id);
  return NextResponse.json({ ok: true });
}
