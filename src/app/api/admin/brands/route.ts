import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const brands = await prisma.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Brand name is required." }, { status: 400 });

    const brand = await prisma.brand.create({
      data: {
        name,
        slug: toSlug(name),
        logoText: body.logoText ? String(body.logoText).trim() : name,
        description: body.description ? String(body.description).trim() : null,
        isFeatured: Boolean(body.isFeatured ?? true),
      },
    });
    return NextResponse.json({ brand }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create brand." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: "Cannot delete a brand that still has products assigned." },
      { status: 400 }
    );
  }
  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
