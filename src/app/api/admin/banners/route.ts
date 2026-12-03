import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const ALLOWED: Role[] = ["CONTENT_MANAGER"];

export async function GET() {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const banner = await prisma.banner.create({
    data: {
      title: String(body.title || "").trim(),
      subtitle: String(body.subtitle || "").trim(),
      ctaText: String(body.ctaText || "Shop Now").trim(),
      ctaLink: String(body.ctaLink || "/shop").trim(),
      imageUrl: body.imageUrl ? String(body.imageUrl) : "/images/products/electric-guitar.jpg",
      theme: String(body.theme || "obsidian"),
      placement: String(body.placement || "promo_grid"),
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
      isActive: Boolean(body.isActive ?? true),
    },
  });
  await recordAuditLog(auth.session, "CREATE_BANNER", "Banner", banner.id, banner.title);
  return NextResponse.json({ banner }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;
  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Banner ID required." }, { status: 400 });

  const banner = await prisma.banner.update({
    where: { id },
    data: {
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle).trim() } : {}),
      ...(body.ctaText !== undefined ? { ctaText: String(body.ctaText).trim() } : {}),
      ...(body.ctaLink !== undefined ? { ctaLink: String(body.ctaLink).trim() } : {}),
      ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl).trim() } : {}),
      ...(body.theme !== undefined ? { theme: String(body.theme).trim() } : {}),
      ...(body.placement !== undefined ? { placement: String(body.placement).trim() } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) || 0 } : {}),
    },
  });
  await recordAuditLog(auth.session, "UPDATE_BANNER", "Banner", id, banner.title);
  return NextResponse.json({ banner });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.banner.delete({ where: { id } });
  await recordAuditLog(auth.session, "DELETE_BANNER", "Banner", id);
  return NextResponse.json({ ok: true });
}
