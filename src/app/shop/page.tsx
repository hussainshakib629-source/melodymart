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
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
