import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

const VALID_STATUSES: OrderStatus[] = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await guardAdmin(["ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const body = await request.json();
  const status = body.status as OrderStatus | undefined;

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (status) {
    data.status = status;
    let history: { status: string; at: string; by?: string }[] = [];
    try {
      history = existing.statusHistoryJson ? JSON.parse(existing.statusHistoryJson) : [];
    } catch {
      history = [];
    }
    history.push({ status, at: new Date().toISOString(), by: auth.session.email });
    data.statusHistoryJson = JSON.stringify(history);
  }
  if (body.cancellationReason !== undefined) {
    data.cancellationReason = body.cancellationReason ? String(body.cancellationReason) : null;
  }
  if (body.refundStatus !== undefined) {
    data.refundStatus = body.refundStatus ? String(body.refundStatus) : null;
  }
  if (body.internalNotes !== undefined) {
    data.internalNotes = body.internalNotes ? String(body.internalNotes) : null;
  }
  if (body.courierName !== undefined) {
    data.courierName = body.courierName ? String(body.courierName) : null;
  }
  if (body.trackingNumber !== undefined) {
    data.trackingNumber = body.trackingNumber ? String(body.trackingNumber) : null;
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

  await recordAuditLog(
    auth.session,
    "UPDATE_ORDER",
    "Order",
    id,
    `${order.orderNumber} -> ${status || "notes/courier updated"}`
  );

  return NextResponse.json({ order });
}
