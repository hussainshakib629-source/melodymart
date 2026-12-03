import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await guardAdmin(["ORDER_MANAGER", "SUPPORT_MANAGER", "ACCOUNTANT"]);
  if (!auth.ok) return auth.response;

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isBlocked: true,
      createdAt: true,
      addresses: {
        select: { id: true, label: true, addressLine: true, cityArea: true, district: true },
      },
      orders: {
        select: {
          id: true,
          orderNumber: true,
          totalBdt: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ customers });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(["SUPPORT_MANAGER", "ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  const isBlocked = Boolean(body.isBlocked);
  if (!id) return NextResponse.json({ error: "Customer ID required." }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id },
    data: { isBlocked },
    select: { id: true, email: true, isBlocked: true },
  });

  await recordAuditLog(
    auth.session,
    isBlocked ? "BLOCK_CUSTOMER" : "UNBLOCK_CUSTOMER",
    "User",
    id,
    updated.email
  );
  return NextResponse.json({ customer: updated });
}
