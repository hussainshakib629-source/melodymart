import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await guardAdmin(["ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const zones = await prisma.shippingZone.findMany({ orderBy: { feeBdt: "asc" } });
  return NextResponse.json({ zones });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(["ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const districts = Array.isArray(body.districts)
      ? body.districts
      : String(body.districtsText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    const feeBdt = Math.max(0, Math.round(Number(body.feeBdt || 0)));
    const freeThresholdBdt = Math.max(0, Math.round(Number(body.freeThresholdBdt || 25000)));
    const estimatedDays = String(body.estimatedDays || "2–4 business days").trim();
    const courierName = String(body.courierName || "MelodyMart Courier").trim();

    if (!name) return NextResponse.json({ error: "Zone name is required." }, { status: 400 });

    const zone = await prisma.shippingZone.create({
      data: {
        name,
        districtsJson: JSON.stringify(districts),
        feeBdt,
        freeThresholdBdt,
        estimatedDays,
        courierName,
        isActive: Boolean(body.isActive ?? true),
      },
    });
    await recordAuditLog(auth.session, "CREATE_SHIPPING_ZONE", "ShippingZone", zone.id, zone.name);
    return NextResponse.json({ zone }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create shipping zone." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(["ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Zone ID required." }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (body.feeBdt !== undefined) data.feeBdt = Math.max(0, Math.round(Number(body.feeBdt)));
  if (body.freeThresholdBdt !== undefined) {
    data.freeThresholdBdt = Math.max(0, Math.round(Number(body.freeThresholdBdt)));
  }
  if (body.estimatedDays !== undefined) data.estimatedDays = String(body.estimatedDays);
  if (body.courierName !== undefined) data.courierName = String(body.courierName);
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

  const zone = await prisma.shippingZone.update({ where: { id }, data });
  await recordAuditLog(auth.session, "UPDATE_SHIPPING_ZONE", "ShippingZone", id, zone.name);
  return NextResponse.json({ zone });
}

export async function DELETE(request: Request) {
  const auth = await guardAdmin(["ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  await prisma.shippingZone.delete({ where: { id } });
  await recordAuditLog(auth.session, "DELETE_SHIPPING_ZONE", "ShippingZone", id);
  return NextResponse.json({ ok: true });
}
