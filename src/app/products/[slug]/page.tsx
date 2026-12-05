import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://melodymart-umber.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      name: true,
      seoTitle: true,
      seoDescription: true,
      description: true,
      images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
    },
  });
  if (!product) return { title: "Instrument Not Found" };

  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.description.slice(0, 155);
  const rawImg = product.images[0]?.url || "/images/products/acoustic-guitar.jpg";
  const imageUrl = rawImg.startsWith("data:") ? "/images/hero/hero-stage.jpg" : rawImg;

  return {
    title,
    description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title: `${title} | MelodyMart Bangladesh`,
      description,
      url: `/products/${slug}`,
      images: [{ url: imageUrl, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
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

  const primaryImg = product.images[0]?.url || "/images/products/acoustic-guitar.jpg";
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription || product.description.slice(0, 200),
    image: primaryImg.startsWith("http") || primaryImg.startsWith("data:") ? primaryImg : `${siteUrl}${primaryImg}`,
    brand: { "@type": "Brand", name: product.brand.name },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "BDT",
      price: product.priceBdt,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.ratingAvg.toFixed(1)),
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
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
