import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = (searchParams.get("orderNumber") || "").trim().toUpperCase();
  const phone = (searchParams.get("phone") || "").trim();

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { error: "Both Order ID and Phone Number are required." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      payments: {
        select: {
          method: true,
          status: true,
          amountBdt: true,
          createdAt: true,
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No matching order found. Please check your Order ID and Phone Number." },
      { status: 404 }
    );
  }

  if (normalizePhone(order.customerPhone) !== normalizePhone(phone)) {
    return NextResponse.json(
      { error: "No matching order found. Please check your Order ID and Phone Number." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      customerName: order.customerName,
      district: order.district,
      cityArea: order.cityArea,
      subtotalBdt: order.subtotalBdt,
      discountBdt: order.discountBdt,
      deliveryFeeBdt: order.deliveryFeeBdt,
      totalBdt: order.totalBdt,
      courierName: order.courierName,
      trackingNumber: order.trackingNumber,
      statusHistoryJson: order.statusHistoryJson,
      cancellationReason: order.cancellationReason,
      refundStatus: order.refundStatus,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
      payments: order.payments,
    },
  });
}
