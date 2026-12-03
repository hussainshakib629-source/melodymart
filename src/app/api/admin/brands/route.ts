import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const ALLOWED: Role[] = ["PRODUCT_MANAGER", "CONTENT_MANAGER"];

export async function GET() {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const brands = await prisma.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Brand name is required." }, { status: 400 });

    const brand = await prisma.brand.create({
      data: {
        name,
        slug: toSlug(body.slug || name),
        logoText: body.logoText ? String(body.logoText).trim() : name,
        logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null,
        description: body.description ? String(body.description).trim() : null,
        isFeatured: Boolean(body.isFeatured ?? true),
      },
    });
    await recordAuditLog(auth.session, "CREATE_BRAND", "Brand", brand.id, name);
    return NextResponse.json({ brand }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create brand." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Brand ID required." }, { status: 400 });

    const brand = await prisma.brand.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.slug !== undefined ? { slug: toSlug(String(body.slug)) } : {}),
        ...(body.logoText !== undefined ? { logoText: body.logoText ? String(body.logoText).trim() : null } : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null } : {}),
        ...(body.description !== undefined ? { description: body.description ? String(body.description).trim() : null } : {}),
        ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
      },
    });
    await recordAuditLog(auth.session, "UPDATE_BRAND", "Brand", id, brand.name);
    return NextResponse.json({ brand });
  } catch {
    return NextResponse.json({ error: "Failed to update brand." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(ALLOWED);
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
  await recordAuditLog(auth.session, "DELETE_BRAND", "Brand", id);
  return NextResponse.json({ ok: true });
}
