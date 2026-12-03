import { NextResponse } from "next/server";
import { PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOrResolveCart } from "@/lib/cart-server";
import { computeCouponDiscount, computeDeliveryFee } from "@/lib/format";
import { checkGatewayConfiguration } from "@/lib/payments";

const ALLOWED_METHODS: PaymentMethod[] = ["COD", "BKASH", "NAGAD", "ROCKET", "SSLCOMMERZ"];

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MM-${y}${m}${d}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();

    const customerName = String(body.customerName || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const customerEmail = String(body.customerEmail || "").trim().toLowerCase();
    const deliveryAddress = String(body.deliveryAddress || "").trim();
    const district = String(body.district || "").trim();
    const cityArea = String(body.cityArea || "").trim();
    const postalCode = String(body.postalCode || "").trim();
    const instructions = String(body.instructions || "").trim();
    const paymentMethod = String(body.paymentMethod || "COD").toUpperCase() as PaymentMethod;
    const requestedCoupon = String(body.couponCode || "").trim().toUpperCase();

    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!customerPhone || customerPhone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid Bangladesh phone number." },
        { status: 400 }
      );
    }
    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: "Valid email address is required." }, { status: 400 });
    }
    if (!deliveryAddress || !district || !cityArea) {
      return NextResponse.json(
        { error: "Delivery address, district, and city/area are required." },
        { status: 400 }
      );
    }
    if (!ALLOWED_METHODS.includes(paymentMethod)) {
      return NextResponse.json({ error: "Unsupported payment method." }, { status: 400 });
    }

    const { cart } = await getOrResolveCart(false);
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Your shopping cart is empty." }, { status: 400 });
    }

    const gatewayInfo = checkGatewayConfiguration(paymentMethod);
    const couponToCheck = requestedCoupon || cart.couponCode || "";

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotalBdt = 0;
      const orderItemsData: {
        productId: string;
        productName: string;
        sku: string;
        imageUrl: string | null;
        quantity: number;
        unitPriceBdt: number;
        totalPriceBdt: number;
      }[] = [];

      for (const cartItem of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: cartItem.productId },
          include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
        });
        if (!product) {
          throw new Error(`PRODUCT_MISSING:${cartItem.productId}`);
        }
        if (product.stock < cartItem.quantity) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: cartItem.quantity } },
        });

        await tx.inventoryLog.create({
          data: {
            productId: product.id,
            previousQty: product.stock,
            newQty: product.stock - cartItem.quantity,
            changeQty: -cartItem.quantity,
            reason: "Customer order placed",
          },
        });

        const lineTotal = product.priceBdt * cartItem.quantity;
        subtotalBdt += lineTotal;
        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          imageUrl: product.images[0]?.url || null,
          quantity: cartItem.quantity,
          unitPriceBdt: product.priceBdt,
          totalPriceBdt: lineTotal,
        });
      }

      let discountBdt = 0;
      let appliedCoupon: string | null = null;
      if (couponToCheck) {
        const coupon = await tx.coupon.findUnique({ where: { code: couponToCheck } });
        const res = computeCouponDiscount(coupon, subtotalBdt);
        if (res.valid) {
          discountBdt = res.discountBdt;
          appliedCoupon = coupon!.code;
          await tx.coupon.update({
            where: { id: coupon!.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const activeZones = await tx.shippingZone.findMany({ where: { isActive: true } });
      const deliveryFeeBdt = computeDeliveryFee(
        district,
        Math.max(0, subtotalBdt - discountBdt),
        activeZones
      );
      const totalBdt = Math.max(0, subtotalBdt - discountBdt + deliveryFeeBdt);
      const orderNumber = generateOrderNumber();

      const paymentStatus: PaymentStatus =
        paymentMethod === "COD" ? PaymentStatus.PENDING : PaymentStatus.PENDING_GATEWAY;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.userId ?? null,
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          district,
          cityArea,
          postalCode: postalCode || null,
          instructions: instructions || null,
          status: "ORDER_PLACED",
          statusHistoryJson: JSON.stringify([
            {
              status: "ORDER_PLACED",
              at: new Date().toISOString(),
              note: "Order placed by customer",
            },
          ]),
          subtotalBdt,
          discountBdt,
          deliveryFeeBdt,
          totalBdt,
          couponCode: appliedCoupon,
          items: { create: orderItemsData },
          payments: {
            create: {
              method: paymentMethod,
              status: paymentStatus,
              amountBdt: totalBdt,
              gatewayResponseJson: JSON.stringify({
                mode: gatewayInfo.mode,
                configured: gatewayInfo.configured,
                note: gatewayInfo.message,
              }),
            },
          },
        },
        include: {
          items: true,
          payments: true,
        },
      });

      await tx.adminNotification.create({
        data: {
          title: `New Order ${orderNumber}`,
          message: `${customerName} (${district}) placed a ৳ ${totalBdt.toLocaleString("en-BD")} order via ${paymentMethod}.`,
          type: "ORDER",
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({ where: { id: cart.id }, data: { couponCode: null } });

      return order;
    });

    return NextResponse.json(
      {
        order: createdOrder,
        gateway: gatewayInfo,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.startsWith("OUT_OF_STOCK:")) {
      const name = message.replace("OUT_OF_STOCK:", "");
      return NextResponse.json(
        { error: `Insufficient stock for ${name}. Please adjust quantity.` },
        { status: 400 }
      );
    }
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
