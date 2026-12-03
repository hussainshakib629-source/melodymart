import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "./prisma";
import { CART_COOKIE_NAME, getSession } from "./auth";
import { computeCouponDiscount, computeDeliveryFee } from "./format";

export async function getOrResolveCart(createIfMissing = false) {
  const session = await getSession();
  const cookieStore = await cookies();
  let cartToken = cookieStore.get(CART_COOKIE_NAME)?.value;

  if (session) {
    let userCart = await prisma.cart.findFirst({
      where: { userId: session.userId },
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

    if (!userCart && createIfMissing) {
      userCart = await prisma.cart.create({
        data: { userId: session.userId },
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
    }

    return { cart: userCart, newCartToken: null as string | null };
  }

  if (!cartToken && !createIfMissing) {
    return { cart: null, newCartToken: null as string | null };
  }

  let newCartToken: string | null = null;
  if (!cartToken) {
    cartToken = crypto.randomUUID();
    newCartToken = cartToken;
  }

  let guestCart = await prisma.cart.findUnique({
    where: { sessionToken: cartToken },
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

  if (!guestCart && createIfMissing) {
    guestCart = await prisma.cart.create({
      data: { sessionToken: cartToken },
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
  }

  return { cart: guestCart, newCartToken };
}

export async function mergeGuestCartIntoUser(userId: string) {
  const cookieStore = await cookies();
  const cartToken = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!cartToken) return;

  const guestCart = await prisma.cart.findUnique({
    where: { sessionToken: cartToken },
    include: { items: true },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await prisma.cart.findFirst({ where: { userId } });
  if (!userCart) {
    userCart = await prisma.cart.create({ data: { userId, couponCode: guestCart.couponCode } });
  }

  for (const item of guestCart.items) {
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: userCart.id, productId: item.productId } },
    });
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: userCart.id, productId: item.productId, quantity: item.quantity },
      });
    }
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
}

export async function formatCartResponse(
  cart: Awaited<ReturnType<typeof getOrResolveCart>>["cart"],
  district = "Dhaka"
) {
  if (!cart) {
    return {
      items: [],
      itemCount: 0,
      subtotalBdt: 0,
      discountBdt: 0,
      deliveryFeeBdt: 0,
      totalBdt: 0,
      couponCode: null as string | null,
      couponMessage: null as string | null,
    };
  }

  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    slug: item.product.slug,
    name: item.product.name,
    brand: item.product.brand.name,
    sku: item.product.sku,
    priceBdt: item.product.priceBdt,
    originalPriceBdt: item.product.originalPriceBdt,
    stock: item.product.stock,
    quantity: item.quantity,
    lineTotalBdt: item.product.priceBdt * item.quantity,
    imageUrl: item.product.images[0]?.url || "/images/products/acoustic-guitar.jpg",
  }));

  const subtotalBdt = items.reduce((sum, i) => sum + i.lineTotalBdt, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  let discountBdt = 0;
  let couponCode: string | null = cart.couponCode ?? null;
  let couponMessage: string | null = null;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    const evalRes = computeCouponDiscount(coupon, subtotalBdt);
    if (evalRes.valid) {
      discountBdt = evalRes.discountBdt;
    } else {
      couponMessage = evalRes.reason ?? "Coupon no longer applies.";
      couponCode = null;
    }
  }

  const zones = await prisma.shippingZone.findMany({ where: { isActive: true } });
  const deliveryFeeBdt = computeDeliveryFee(
    district,
    Math.max(0, subtotalBdt - discountBdt),
    zones
  );
  const totalBdt = Math.max(0, subtotalBdt - discountBdt + deliveryFeeBdt);

  return {
    items,
    itemCount,
    subtotalBdt,
    discountBdt,
    deliveryFeeBdt,
    totalBdt,
    couponCode,
    couponMessage,
  };
}
