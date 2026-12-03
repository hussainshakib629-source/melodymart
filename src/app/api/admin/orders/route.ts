import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin(["ORDER_MANAGER", "ACCOUNTANT", "SUPPORT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const orders = await prisma.order.findMany({
    include: {
      items: true,
      payments: true,
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}
