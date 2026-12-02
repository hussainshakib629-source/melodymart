import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES: OrderStatus[] = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await request.json();
  const status = body.status as OrderStatus | undefined;

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (status) data.status = status;
  if (body.cancellationReason !== undefined) {
    data.cancellationReason = body.cancellationReason ? String(body.cancellationReason) : null;
  }
  if (body.refundStatus !== undefined) {
    data.refundStatus = body.refundStatus ? String(body.refundStatus) : null;
  }

  const order = await prisma.order.update({
    where: { id },
    data,
    include: { items: true, payments: true },
  });

  if (status === "DELIVERED") {
    await prisma.payment.updateMany({
      where: { orderId: id, method: "COD", status: "PENDING" },
      data: { status: "PAID" },
    });
  }

  return NextResponse.json({ order });
}
