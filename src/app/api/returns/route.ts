import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const returns = await prisma.returnRequest.findMany({
    where: { userId: session.userId },
    include: { order: { select: { orderNumber: true, totalBdt: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ returns });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const orderId = String(body.orderId || "");
    const productName = String(body.productName || "").trim();
    const reason = String(body.reason || "").trim();
    const description = String(body.description || "").trim();

    if (!orderId || !productName || !reason || description.length < 5) {
      return NextResponse.json(
        { error: "Order, product, reason, and description are required." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: session.userId },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found for your account." }, { status: 404 });
    }

    const req = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        userId: session.userId,
        productName,
        reason,
        description,
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { status: "RETURN_REQUESTED" },
    });

    await prisma.adminNotification.create({
      data: {
        title: `Return Requested (${order.orderNumber})`,
        message: `${session.name} requested a return for ${productName}: ${reason}`,
        type: "RETURN",
      },
    });

    return NextResponse.json({ returnRequest: req }, { status: 201 });
  } catch (err) {
    console.error("Return request error:", err);
    return NextResponse.json({ error: "Failed to submit return request." }, { status: 500 });
  }
}
