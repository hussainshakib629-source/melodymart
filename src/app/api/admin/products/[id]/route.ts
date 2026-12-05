import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await guardAdmin(["PRODUCT_MANAGER", "CONTENT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.nameBn !== undefined) data.nameBn = body.nameBn ? String(body.nameBn).trim() : null;
    if (body.sku !== undefined) data.sku = String(body.sku).trim().toUpperCase();
    if (body.barcode !== undefined) data.barcode = body.barcode ? String(body.barcode).trim() : null;
    if (body.modelNumber !== undefined) data.modelNumber = String(body.modelNumber).trim();
    if (body.instrumentType !== undefined) data.instrumentType = String(body.instrumentType).trim();
    if (body.brandId !== undefined) data.brandId = String(body.brandId);
    if (body.categoryId !== undefined) data.categoryId = String(body.categoryId);
    if (body.priceBdt !== undefined) data.priceBdt = Math.max(0, Math.round(Number(body.priceBdt)));
    if (body.originalPriceBdt !== undefined) {
      data.originalPriceBdt = body.originalPriceBdt ? Math.max(0, Math.round(Number(body.originalPriceBdt))) : null;
    }
    if (body.costPriceBdt !== undefined) {
      data.costPriceBdt = body.costPriceBdt ? Math.max(0, Math.round(Number(body.costPriceBdt))) : null;
    }
    if (body.stock !== undefined) {
      const nextStock = Math.max(0, Math.round(Number(body.stock)));
      data.stock = nextStock;
      if (nextStock !== existing.stock) {
        await prisma.inventoryLog.create({
          data: {
            productId: id,
            previousQty: existing.stock,
            newQty: nextStock,
            changeQty: nextStock - existing.stock,
            reason: String(body.stockReason || "Admin stock update"),
            adminUserId: auth.session.userId,
            adminEmail: auth.session.email,
          },
        });
      }
    }
    if (body.lowStockThreshold !== undefined) {
      data.lowStockThreshold = Math.max(1, Math.round(Number(body.lowStockThreshold)));
    }
    if (body.shortDescription !== undefined) {
      data.shortDescription = body.shortDescription ? String(body.shortDescription).trim() : null;
    }
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.specsJson !== undefined) data.specsJson = String(body.specsJson);
    if (body.warrantyInfo !== undefined) data.warrantyInfo = String(body.warrantyInfo);
    if (body.deliveryInfo !== undefined) data.deliveryInfo = String(body.deliveryInfo);
    if (body.weightGrams !== undefined) {
      data.weightGrams = body.weightGrams ? Math.round(Number(body.weightGrams)) : null;
    }
    if (body.dimensions !== undefined) data.dimensions = body.dimensions ? String(body.dimensions).trim() : null;
    if (body.tags !== undefined) data.tags = body.tags ? String(body.tags).trim() : null;
    if (body.seoTitle !== undefined) data.seoTitle = body.seoTitle ? String(body.seoTitle).trim() : null;
    if (body.seoDescription !== undefined) {
      data.seoDescription = body.seoDescription ? String(body.seoDescription).trim() : null;
    }
    if (body.status !== undefined) data.status = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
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
          alt: String(data.name || existing.name),
          sortOrder: idx,
        })),
      });
    }

    if (Array.isArray(body.variants)) {
      await prisma.productVariant.deleteMany({ where: { productId: id } });
      if (body.variants.length > 0) {
        await prisma.productVariant.createMany({
          data: body.variants.map((v: { name: string; sku: string; priceBdt: number; stock: number; attributesJson?: string }) => ({
            productId: id,
            name: String(v.name),
            sku: String(v.sku).toUpperCase(),
            priceBdt: Math.round(Number(v.priceBdt || existing.priceBdt)),
            stock: Math.max(0, Math.round(Number(v.stock || 0))),
            attributesJson: v.attributesJson || "{}",
          })),
        });
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        brand: true,
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
      },
    });

    await recordAuditLog(auth.session, "UPDATE_PRODUCT", "Product", id, product.name);
    revalidatePath("/", "layout");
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
  const auth = await guardAdmin(["PRODUCT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });
  await recordAuditLog(auth.session, "DELETE_PRODUCT", "Product", id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
