import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const [messages, subscribers] = await Promise.all([
    prisma.supportMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ messages, subscribers });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin();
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
  return NextResponse.json({ message });
}
