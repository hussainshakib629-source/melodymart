import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const notifications = await prisma.adminNotification.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ notifications });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  if (body.markAllRead) {
    await prisma.adminNotification.updateMany({ data: { isRead: true } });
  } else if (body.id) {
    await prisma.adminNotification.update({
      where: { id: String(body.id) },
      data: { isRead: true },
    });
  }
  return NextResponse.json({ ok: true });
}
