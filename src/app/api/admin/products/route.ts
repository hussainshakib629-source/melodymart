import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const auth = await guardAdmin(["PRODUCT_MANAGER", "CONTENT_MANAGER", "ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const products = await prisma.product.findMany({
    include: {
      brand: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(["PRODUCT_MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    // Duplicate existing product if duplicateFromId passed
    if (body.duplicateFromId) {
      const src = await prisma.product.findUnique({
        where: { id: String(body.duplicateFromId) },
        include: { images: true },
      });
      if (!src) return NextResponse.json({ error: "Source product not found." }, { status: 404 });

      const suffix = Date.now().toString().slice(-4);
      const copy = await prisma.product.create({
        data: {
          name: `${src.name} (Copy)`,
          nameBn: src.nameBn,
          slug: `${src.slug}-copy-${suffix}`,
          sku: `${src.sku}-${suffix}`,
          barcode: src.barcode,
          modelNumber: src.modelNumber,
          instrumentType: src.instrumentType,
          brandId: src.brandId,
          categoryId: src.categoryId,
          priceBdt: src.priceBdt,
          originalPriceBdt: src.originalPriceBdt,
          costPriceBdt: src.costPriceBdt,
          stock: src.stock,
          lowStockThreshold: src.lowStockThreshold,
          shortDescription: src.shortDescription,
          description: src.description,
          specsJson: src.specsJson,
          warrantyInfo: src.warrantyInfo,
          deliveryInfo: src.deliveryInfo,
          weightGrams: src.weightGrams,
          dimensions: src.dimensions,
          tags: src.tags,
          seoTitle: src.seoTitle,
          seoDescription: src.seoDescription,
          status: "DRAFT",
          searchKeywordsBn: src.searchKeywordsBn,
          isFeatured: false,
          isBestSeller: false,
          isNewArrival: false,
          isOffer: src.isOffer,
          isDemo: src.isDemo,
          images: {
            create: src.images.map((img, i) => ({ url: img.url, alt: img.alt, sortOrder: i })),
          },
        },
        include: { brand: true, category: true, images: true, variants: true },
      });
      await recordAuditLog(auth.session, "DUPLICATE_PRODUCT", "Product", copy.id, copy.name);
      return NextResponse.json({ product: copy }, { status: 201 });
    }

    const name = String(body.name || "").trim();
    const rawSku = String(body.sku || "").trim().toUpperCase();
    const sku = rawSku || `MM-${Date.now().toString().slice(-6)}`;
    const modelNumber = String(body.modelNumber || "").trim() || sku;
    const brandId = String(body.brandId || "");
    const categoryId = String(body.categoryId || "");
    const priceBdt = Math.max(0, Math.round(Number(body.priceBdt || 0)));

    if (!name || !brandId || !categoryId || priceBdt <= 0) {
      return NextResponse.json(
        { error: "Product name, brand, category, and positive price are required." },
        { status: 400 }
      );
    }

    const baseSlug = toSlug(name) || `product-${Date.now()}`;
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const imageUrls: string[] =
      Array.isArray(body.imageUrls) && body.imageUrls.length > 0
        ? body.imageUrls.map(String).filter(Boolean)
        : ["/images/products/acoustic-guitar.jpg"];

    const variantsInput: { name: string; sku: string; priceBdt: number; stock: number; attributesJson?: string }[] =
      Array.isArray(body.variants) ? body.variants : [];

    const originalPriceBdt = body.originalPriceBdt
      ? Math.max(0, Math.round(Number(body.originalPriceBdt)))
      : null;

    const product = await prisma.product.create({
      data: {
        name,
        nameBn: body.nameBn ? String(body.nameBn).trim() : null,
        slug,
        sku,
        barcode: body.barcode ? String(body.barcode).trim() : null,
        modelNumber,
        instrumentType: String(body.instrumentType || "Musical Instrument").trim(),
        brandId,
        categoryId,
        priceBdt,
        originalPriceBdt,
        costPriceBdt: body.costPriceBdt ? Math.round(Number(body.costPriceBdt)) : null,
        stock: Math.max(0, Math.round(Number(body.stock || 0))),
        lowStockThreshold: Math.max(1, Math.round(Number(body.lowStockThreshold || 5))),
        shortDescription: body.shortDescription ? String(body.shortDescription).trim() : null,
        description: String(body.description || name).trim(),
        specsJson:
          typeof body.specsJson === "string"
            ? body.specsJson
            : JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
        warrantyInfo: String(body.warrantyInfo || "1 Year Brand / Store Service Warranty"),
        deliveryInfo: String(body.deliveryInfo || "2–4 business days across Bangladesh"),
        weightGrams: body.weightGrams ? Math.round(Number(body.weightGrams)) : null,
        dimensions: body.dimensions ? String(body.dimensions).trim() : null,
        tags: body.tags ? String(body.tags).trim() : null,
        seoTitle: body.seoTitle ? String(body.seoTitle).trim() : null,
        seoDescription: body.seoDescription ? String(body.seoDescription).trim() : null,
        status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
        searchKeywordsBn: body.searchKeywordsBn ? String(body.searchKeywordsBn).trim() : null,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival ?? true),
        isOffer: Boolean(body.isOffer || (originalPriceBdt && originalPriceBdt > priceBdt)),
        isDemo: Boolean(body.isDemo ?? false),
        images: {
          create: imageUrls.map((url, idx) => ({ url, alt: name, sortOrder: idx })),
        },
        ...(variantsInput.length > 0
          ? {
              variants: {
                create: variantsInput.map((v) => ({
                  name: String(v.name),
                  sku: String(v.sku).toUpperCase(),
                  priceBdt: Math.round(Number(v.priceBdt || priceBdt)),
                  stock: Math.max(0, Math.round(Number(v.stock || 0))),
                  attributesJson: v.attributesJson || "{}",
                })),
              },
            }
          : {}),
      },
      include: { brand: true, category: true, images: true, variants: true },
    });

    await recordAuditLog(auth.session, "CREATE_PRODUCT", "Product", product.id, `${product.sku} - ${product.name}`);
    revalidatePath("/", "layout");
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Admin create product error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("Unique constraint") || msg.includes("P2002")) {
      return NextResponse.json(
        { error: "A product with this SKU or slug already exists. Please enter a unique SKU." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create product. Please check SKU uniqueness and required fields." },
      { status: 400 }
    );
  }
}
