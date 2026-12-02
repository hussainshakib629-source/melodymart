import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please log in to submit a product review." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const body = await request.json();
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
  const comment = String(body.comment || "").trim();
  const city = String(body.city || "").trim();

  if (comment.length < 5) {
    return NextResponse.json(
      { error: "Please write a review of at least 5 characters." },
      { status: 400 }
    );
  }

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId: session.userId,
      authorName: session.name,
      authorCity: city || null,
      rating,
      comment,
      isDemo: false,
      status: "APPROVED",
    },
  });

  const stats = await prisma.review.aggregate({
    where: { productId: product.id, status: "APPROVED" },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.product.update({
    where: { id: product.id },
    data: {
      ratingAvg: Number((stats._avg.rating || rating).toFixed(1)),
      ratingCount: stats._count.rating,
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
