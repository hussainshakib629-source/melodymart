import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const ALLOWED: Role[] = ["SUPPORT_MANAGER"];

export async function GET() {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const [messages, subscribers] = await Promise.all([
    prisma.supportMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ messages, subscribers });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  const status = String(body.status || "RESOLVED").toUpperCase();
  if (!id || !["OPEN", "IN_PROGRESS", "RESOLVED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const message = await prisma.supportMessage.update({
    where: { id },
    data: { status },
  });
  await recordAuditLog(auth.session, "UPDATE_SUPPORT_TICKET", "SupportMessage", id, status);
  return NextResponse.json({ message });
}
