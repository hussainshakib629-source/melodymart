import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, seoTitle: true, seoDescription: true, description: true },
  });
  if (!product) return { title: "Instrument Not Found | MelodyMart" };
  return {
    title: product.seoTitle || `${product.name} | MelodyMart Bangladesh`,
    description: product.seoDescription || product.description.slice(0, 155),
  };
}

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: { include: { parent: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { priceBdt: "asc" } },
      reviews: {
        where: { status: "APPROVED", isHidden: false },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: {
      id: { not: product.id },
      status: "PUBLISHED",
      OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }],
    },
    include: {
      brand: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    take: 4,
  });

  return <ProductDetailClient product={product} related={related} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-16 text-center text-sm text-[#777777]">
          Loading instrument details...
        </div>
      }
    >
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
