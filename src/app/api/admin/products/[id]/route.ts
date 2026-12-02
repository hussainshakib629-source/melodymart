import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.nameBn !== undefined) data.nameBn = body.nameBn ? String(body.nameBn).trim() : null;
    if (body.sku !== undefined) data.sku = String(body.sku).trim().toUpperCase();
    if (body.modelNumber !== undefined) data.modelNumber = String(body.modelNumber).trim();
    if (body.instrumentType !== undefined) data.instrumentType = String(body.instrumentType).trim();
    if (body.brandId !== undefined) data.brandId = String(body.brandId);
    if (body.categoryId !== undefined) data.categoryId = String(body.categoryId);
    if (body.priceBdt !== undefined) data.priceBdt = Math.max(0, Math.round(Number(body.priceBdt)));
    if (body.originalPriceBdt !== undefined) {
      data.originalPriceBdt = body.originalPriceBdt ? Math.max(0, Math.round(Number(body.originalPriceBdt))) : null;
    }
    if (body.stock !== undefined) data.stock = Math.max(0, Math.round(Number(body.stock)));
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.specsJson !== undefined) data.specsJson = String(body.specsJson);
    if (body.warrantyInfo !== undefined) data.warrantyInfo = String(body.warrantyInfo);
    if (body.deliveryInfo !== undefined) data.deliveryInfo = String(body.deliveryInfo);
    if (body.searchKeywordsBn !== undefined) {
      data.searchKeywordsBn = body.searchKeywordsBn ? String(body.searchKeywordsBn).trim() : null;
    }
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isBestSeller !== undefined) data.isBestSeller = Boolean(body.isBestSeller);
    if (body.isNewArrival !== undefined) data.isNewArrival = Boolean(body.isNewArrival);
    if (body.isOffer !== undefined) data.isOffer = Boolean(body.isOffer);

    if (Array.isArray(body.imageUrls) && body.imageUrls.length > 0) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.productImage.createMany({
        data: body.imageUrls.map((url: string, idx: number) => ({
          productId: id,
          url: String(url),
          alt: String(data.name || "Product"),
          sortOrder: idx,
        })),
      });
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
    });

    return NextResponse.json({ product });
  } catch (err) {
    console.error("Admin update product error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
