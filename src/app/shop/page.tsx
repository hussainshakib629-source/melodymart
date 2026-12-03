import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ShopClient } from "@/components/ShopClient";

async function ShopContent() {
  const [categories, brands, initialProducts] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <ShopClient
      categories={categories}
      brands={brands}
      initialProducts={initialProducts}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-16 text-center text-sm text-[#777777]">
          Loading catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
