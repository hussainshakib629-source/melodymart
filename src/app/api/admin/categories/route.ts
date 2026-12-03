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

  const categories = await prisma.category.findMany({
    include: { parent: true, _count: { select: { products: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(ALLOWED);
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
        image: body.image ? String(body.image).trim() : "/images/categories/cat-acoustic.jpg",
        parentId: body.parentId || null,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isFeatured: Boolean(body.isFeatured),
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      },
    });
    await recordAuditLog(auth.session, "CREATE_CATEGORY", "Category", category.id, `${name} (${slug})`);
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create category." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Category ID required." }, { status: 400 });

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.nameBn !== undefined ? { nameBn: body.nameBn ? String(body.nameBn).trim() : null } : {}),
        ...(body.slug !== undefined ? { slug: toSlug(String(body.slug)) } : {}),
        ...(body.description !== undefined ? { description: body.description ? String(body.description).trim() : null } : {}),
        ...(body.image !== undefined ? { image: String(body.image).trim() } : {}),
        ...(body.parentId !== undefined ? { parentId: body.parentId || null } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) || 0 } : {}),
        ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });
    await recordAuditLog(auth.session, "UPDATE_CATEGORY", "Category", id, category.name);
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ error: "Failed to update category." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(ALLOWED);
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
  await recordAuditLog(auth.session, "DELETE_CATEGORY", "Category", id);
  return NextResponse.json({ ok: true });
}
