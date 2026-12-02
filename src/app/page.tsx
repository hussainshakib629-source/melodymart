import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeSections";

async function HomeContent() {
  const featuredSlugs = [
    "yamaha-f310-acoustic-guitar",
    "fender-squier-sonic-stratocaster",
    "casio-ct-s300-keyboard",
    "pearl-export-5pc-drum-set",
    "yamaha-v5sa-violin",
  ];

  const [categories, featuredPool, bestSellers, newArrivals, banners, brands, demoReviews] =
    await Promise.all([
      prisma.category.findMany({
        where: { isFeatured: true },
        orderBy: { sortOrder: "asc" },
        take: 10,
      }),
      prisma.product.findMany({
        where: { isFeatured: true },
        include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
        orderBy: [{ ratingCount: "desc" }, { id: "asc" }],
      }),
      prisma.product.findMany({
        where: { isBestSeller: true },
        include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
        orderBy: [{ ratingCount: "desc" }, { id: "asc" }],
        take: 5,
      }),
      prisma.product.findMany({
        where: { isNewArrival: true },
        include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        take: 5,
      }),
      prisma.banner.findMany({
        where: { isActive: true, placement: "promo_grid" },
        orderBy: { sortOrder: "asc" },
        take: 3,
      }),
      prisma.brand.findMany({
        where: { isFeatured: true },
        orderBy: { name: "asc" },
        take: 12,
      }),
      prisma.review.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

  const featuredProducts = [
    ...featuredSlugs
      .map((slug) => featuredPool.find((p) => p.slug === slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    ...featuredPool.filter((p) => !featuredSlugs.includes(p.slug)),
  ].slice(0, 5);

  return (
    <HomeClient
      categories={categories}
      featuredProducts={featuredProducts}
      bestSellers={bestSellers}
      newArrivals={newArrivals}
      banners={banners}
      brands={brands}
      demoReviews={demoReviews}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading MelodyMart storefront...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
