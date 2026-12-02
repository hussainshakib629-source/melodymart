import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE_NAME } from "@/lib/auth";
import { formatCartResponse, getOrResolveCart } from "@/lib/cart-server";
import { computeCouponDiscount } from "@/lib/format";

function attachCartCookie(response: NextResponse, newToken: string | null) {
  if (newToken) {
    response.cookies.set({
      name: CART_COOKIE_NAME,
      value: newToken,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const district = searchParams.get("district") || "Dhaka";
  const { cart } = await getOrResolveCart(false);
  const payload = await formatCartResponse(cart, district);
  return NextResponse.json(payload);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productId = String(body.productId || "");
    const quantity = Math.max(1, Math.min(20, Math.round(Number(body.quantity || 1))));
    const district = String(body.district || "Dhaka");

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (product.stock <= 0) {
      return NextResponse.json({ error: "This product is currently out of stock." }, { status: 400 });
    }

    const { cart, newCartToken } = await getOrResolveCart(true);
    if (!cart) {
      return NextResponse.json({ error: "Could not initialize cart." }, { status: 500 });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const targetQty = Math.min(product.stock, (existing?.quantity || 0) + quantity);

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: targetQty },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity: targetQty },
      });
    }

    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                brand: true,
                images: { orderBy: { sortOrder: "asc" } },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    const payload = await formatCartResponse(updatedCart, district);
    return attachCartCookie(NextResponse.json(payload), newCartToken);
  } catch (err) {
    console.error("Cart add error:", err);
    return NextResponse.json({ error: "Failed to add item to cart." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const district = String(body.district || "Dhaka");
    const { cart } = await getOrResolveCart(false);
    if (!cart) {
      return NextResponse.json(await formatCartResponse(null, district));
    }

    if (body.couponCode !== undefined) {
      const code = String(body.couponCode || "").trim().toUpperCase();
      if (!code) {
        await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
      } else {
        const coupon = await prisma.coupon.findUnique({ where: { code } });
        const subtotal = cart.items.reduce((s, i) => s + i.product.priceBdt * i.quantity, 0);
        const res = computeCouponDiscount(coupon, subtotal);
        if (!res.valid) {
          return NextResponse.json({ error: res.reason }, { status: 400 });
        }
        await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: code } });
      }
    }

    if (body.productId && body.quantity !== undefined) {
      const productId = String(body.productId);
      const qty = Math.round(Number(body.quantity));
      if (qty <= 0) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
      } else {
        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (!product) {
          return NextResponse.json({ error: "Product not found." }, { status: 404 });
        }
        const safeQty = Math.min(Math.max(1, qty), Math.max(1, product.stock));
        await prisma.cartItem.updateMany({
          where: { cartId: cart.id, productId },
          data: { quantity: safeQty },
        });
      }
    }

    const updated = await getOrResolveCart(false);
    const payload = await formatCartResponse(updated.cart, district);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("Cart update error:", err);
    return NextResponse.json({ error: "Failed to update cart." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const district = searchParams.get("district") || "Dhaka";
  const { cart } = await getOrResolveCart(false);

  if (!cart) {
    return NextResponse.json(await formatCartResponse(null, district));
  }

  if (productId) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
  } else {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
  }

  const updated = await getOrResolveCart(false);
  return NextResponse.json(await formatCartResponse(updated.cart, district));
}
