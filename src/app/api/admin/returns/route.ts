import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await guardAdmin(["SUPPORT_MANAGER", "ORDER_MANAGER", "ACCOUNTANT"]);
  if (!auth.ok) return auth.response;

  const returns = await prisma.returnRequest.findMany({
    include: {
      order: {
        select: { id: true, orderNumber: true, customerName: true, customerPhone: true, totalBdt: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ returns });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(["SUPPORT_MANAGER", "ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  const status = String(body.status || "PENDING").toUpperCase();
  if (!id || !["PENDING", "APPROVED", "REJECTED", "REFUNDED"].includes(status)) {
    return NextResponse.json({ error: "Invalid return status." }, { status: 400 });
  }

  const updated = await prisma.returnRequest.update({
    where: { id },
    data: {
      status,
      ...(body.refundAmountBdt !== undefined
        ? { refundAmountBdt: Math.max(0, Math.round(Number(body.refundAmountBdt))) }
        : {}),
      ...(body.adminNotes !== undefined ? { adminNotes: String(body.adminNotes) } : {}),
    },
  });

  if (status === "APPROVED") {
    await prisma.order.update({ where: { id: updated.orderId }, data: { status: "RETURNED" } });
  } else if (status === "REFUNDED") {
    await prisma.order.update({
      where: { id: updated.orderId },
      data: { status: "REFUNDED", refundStatus: "Refunded" },
    });
    await prisma.payment.updateMany({
      where: { orderId: updated.orderId },
      data: { status: "REFUNDED" },
    });
  }

  await recordAuditLog(auth.session, "UPDATE_RETURN", "ReturnRequest", id, status);
  return NextResponse.json({ returnRequest: updated });
}
