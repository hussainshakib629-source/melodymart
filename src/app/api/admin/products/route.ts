import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const products = await prisma.product.findMany({
    include: {
      brand: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const nameBn = String(body.nameBn || "").trim();
    const sku = String(body.sku || "").trim().toUpperCase();
    const modelNumber = String(body.modelNumber || "").trim();
    const instrumentType = String(body.instrumentType || "").trim();
    const brandId = String(body.brandId || "");
    const categoryId = String(body.categoryId || "");
    const priceBdt = Math.max(0, Math.round(Number(body.priceBdt || 0)));
    const originalPriceBdt = body.originalPriceBdt
      ? Math.max(0, Math.round(Number(body.originalPriceBdt)))
      : null;
    const stock = Math.max(0, Math.round(Number(body.stock || 0)));
    const description = String(body.description || "").trim();
    const specsJson =
      typeof body.specsJson === "string"
        ? body.specsJson
        : JSON.stringify(Array.isArray(body.specs) ? body.specs : []);
    const warrantyInfo = String(body.warrantyInfo || "1 Year Store Service Warranty");
    const deliveryInfo = String(body.deliveryInfo || "2–4 business days across Bangladesh");
    const searchKeywordsBn = String(body.searchKeywordsBn || "").trim();
    const imageUrls: string[] = Array.isArray(body.imageUrls) && body.imageUrls.length > 0
      ? body.imageUrls.map(String).filter(Boolean)
      : ["/images/products/acoustic-guitar.jpg"];

    if (!name || !sku || !modelNumber || !brandId || !categoryId || priceBdt <= 0) {
      return NextResponse.json(
        { error: "Name, SKU, model number, brand, category, and positive price are required." },
        { status: 400 }
      );
    }

    const baseSlug = toSlug(name) || `product-${Date.now()}`;
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.product.create({
      data: {
        name,
        nameBn: nameBn || null,
        slug,
        sku,
        modelNumber,
        instrumentType: instrumentType || "Musical Instrument",
        brandId,
        categoryId,
        priceBdt,
        originalPriceBdt,
        stock,
        description: description || name,
        specsJson,
        warrantyInfo,
        deliveryInfo,
        searchKeywordsBn: searchKeywordsBn || null,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival ?? true),
        isOffer: Boolean(body.isOffer || (originalPriceBdt && originalPriceBdt > priceBdt)),
        isDemo: Boolean(body.isDemo ?? false),
        images: {
          create: imageUrls.map((url, idx) => ({
            url,
            alt: name,
            sortOrder: idx,
          })),
        },
      },
      include: { brand: true, category: true, images: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Admin create product error:", err);
    return NextResponse.json({ error: "Failed to create product (check unique SKU)." }, { status: 400 });
  }
}
