import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expandSearchTerms } from "@/lib/i18n";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ suggestions: [] });
  }

  const terms = expandSearchTerms(q);
  const suggestions = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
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
    },
    select: {
      id: true,
      name: true,
      slug: true,
      priceBdt: true,
      modelNumber: true,
      instrumentType: true,
      brand: { select: { name: true } },
      images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
    },
    take: 6,
  });

  return NextResponse.json({ suggestions });
}
