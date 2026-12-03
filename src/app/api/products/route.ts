import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expandSearchTerms } from "@/lib/i18n";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const category = (searchParams.get("category") || "").trim();
  const brand = (searchParams.get("brand") || "").trim();
  const instrumentType = (searchParams.get("type") || "").trim();
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const minRating = Number(searchParams.get("minRating") || 0);
  const inStock = searchParams.get("inStock") === "true";
  const offer = searchParams.get("offer") === "true";
  const featured = searchParams.get("featured") === "true";
  const bestSeller = searchParams.get("bestSeller") === "true";
  const newArrival = searchParams.get("newArrival") === "true";
  const sort = searchParams.get("sort") || "featured";
  const ids = (searchParams.get("ids") || "").trim();
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 40)));

  const where: Prisma.ProductWhereInput = {};
  const andConditions: Prisma.ProductWhereInput[] = [{ status: "PUBLISHED" }];

  if (ids) {
    andConditions.push({ id: { in: ids.split(",").filter(Boolean) } });
  }

  if (category) {
    const cat = await prisma.category.findUnique({
      where: { slug: category },
      include: { children: { select: { id: true } } },
    });
    if (cat) {
      const catIds = [cat.id, ...cat.children.map((c) => c.id)];
      andConditions.push({ categoryId: { in: catIds } });
    } else {
      andConditions.push({ category: { slug: category } });
    }
  }

  if (brand) {
    const slugs = brand.split(",").filter(Boolean);
    andConditions.push({ brand: { slug: { in: slugs } } });
  }

  if (instrumentType) {
    andConditions.push({ instrumentType: { contains: instrumentType, mode: "insensitive" } });
  }

  if (minPrice > 0) {
    andConditions.push({ priceBdt: { gte: minPrice } });
  }
  if (maxPrice > 0) {
    andConditions.push({ priceBdt: { lte: maxPrice } });
  }
  if (minRating > 0) {
    andConditions.push({ ratingAvg: { gte: minRating } });
  }
  if (inStock) {
    andConditions.push({ stock: { gt: 0 } });
  }
  if (offer) {
    andConditions.push({
      OR: [{ isOffer: true }, { originalPriceBdt: { not: null } }],
    });
  }
  if (featured) andConditions.push({ isFeatured: true });
  if (bestSeller) andConditions.push({ isBestSeller: true });
  if (newArrival) andConditions.push({ isNewArrival: true });

  if (q) {
    const terms = expandSearchTerms(q);
    andConditions.push({
      OR: terms.flatMap((term) => [
        { name: { contains: term, mode: "insensitive" } },
        { nameBn: { contains: term, mode: "insensitive" } },
        { modelNumber: { contains: term, mode: "insensitive" } },
        { sku: { contains: term, mode: "insensitive" } },
        { instrumentType: { contains: term, mode: "insensitive" } },
        { searchKeywordsBn: { contains: term, mode: "insensitive" } },
        { brand: { name: { contains: term, mode: "insensitive" } } },
        { category: { name: { contains: term, mode: "insensitive" } } },
      ]),
    });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { createdAt: "desc" },
  ];

  if (sort === "best_selling") orderBy = [{ isBestSeller: "desc" }, { ratingCount: "desc" }];
  if (sort === "newest") orderBy = [{ isNewArrival: "desc" }, { createdAt: "desc" }];
  if (sort === "price_asc") orderBy = [{ priceBdt: "asc" }];
  if (sort === "price_desc") orderBy = [{ priceBdt: "desc" }];
  if (sort === "rating") orderBy = [{ ratingAvg: "desc" }, { ratingCount: "desc" }];

  const products = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy,
    take: limit,
  });

  return NextResponse.json({ products, total: products.length });
}
