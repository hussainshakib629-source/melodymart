import React, { Suspense } from "react";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeSections";

async function HomeContent() {
  "use cache";
  cacheLife("minutes");
  const featuredSlugs = [
    "yamaha-f310-acoustic-guitar",
    "fender-squier-sonic-stratocaster",
    "casio-ct-s300-keyboard",
    "pearl-export-5pc-drum-set",
    "yamaha-v5sa-violin",
  ];

  const [
    categories,
    featuredPool,
    bestSellers,
    newArrivals,
    banners,
    brands,
    demoReviews,
    settingsRows,
  ] = await Promise.all([
    prisma.category.findMany({
      where: { isFeatured: true, isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 10,
    }),
    prisma.product.findMany({
      where: { isFeatured: true, status: "PUBLISHED" },
      include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ ratingCount: "desc" }, { id: "asc" }],
    }),
    prisma.product.findMany({
      where: { isBestSeller: true, status: "PUBLISHED" },
      include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ ratingCount: "desc" }, { id: "asc" }],
      take: 5,
    }),
    prisma.product.findMany({
      where: { isNewArrival: true, status: "PUBLISHED" },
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
      where: { status: "APPROVED", isHidden: false },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.storeSetting.findMany(),
  ]);

  const settings: Record<string, string> = {};
  for (const row of settingsRows) settings[row.key] = row.value;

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
      heroSettings={{
        prefix: settings.hero_headline_prefix || "Find Your",
        highlight: settings.hero_headline_highlight || "Perfect",
        suffix: settings.hero_headline_suffix || "Sound.",
        description:
          settings.hero_description ||
          "Discover premium musical instruments and accessories to bring your musical ideas to life.",
        ctaPrimary: settings.hero_cta_primary || "Explore Instruments",
        ctaSecondary: settings.hero_cta_secondary || "Shop Best Sellers",
        imageUrl: settings.hero_image_url || "/images/hero/hero-stage.jpg",
      }}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#777777]">
          Loading MelodyMart storefront...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
