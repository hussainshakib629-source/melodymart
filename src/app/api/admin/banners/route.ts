import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const banner = await prisma.banner.create({
    data: {
      title: String(body.title || "").trim(),
      subtitle: String(body.subtitle || "").trim(),
      ctaText: String(body.ctaText || "Shop Now").trim(),
      ctaLink: String(body.ctaLink || "/shop").trim(),
      imageUrl: body.imageUrl ? String(body.imageUrl) : "/images/products/electric-guitar.jpg",
      theme: String(body.theme || "navy"),
      placement: String(body.placement || "promo_grid"),
      isActive: Boolean(body.isActive ?? true),
    },
  });
  return NextResponse.json({ banner }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const body = await request.json();
  const banner = await prisma.banner.update({
    where: { id: String(body.id) },
    data: {
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      ...(body.title !== undefined ? { title: String(body.title) } : {}),
      ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle) } : {}),
    },
  });
  return NextResponse.json({ banner });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.banner.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
