import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const categories = await prisma.category.findMany({
    include: { parent: true, _count: { select: { products: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Category name is required." }, { status: 400 });

    const slug = toSlug(body.slug || name);
    const category = await prisma.category.create({
      data: {
        name,
        nameBn: body.nameBn ? String(body.nameBn).trim() : null,
        slug,
        description: body.description ? String(body.description).trim() : null,
        image: body.image ? String(body.image).trim() : "/images/products/acoustic-guitar.jpg",
        parentId: body.parentId || null,
        isFeatured: Boolean(body.isFeatured),
      },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create category." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: "Cannot delete a category that still has products assigned." },
      { status: 400 }
    );
  }
  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
