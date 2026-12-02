import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const addresses = await prisma.address.findMany({
    where: { userId: session.userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const label = String(body.label || "Home").trim();
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const addressLine = String(body.addressLine || "").trim();
    const district = String(body.district || "").trim();
    const cityArea = String(body.cityArea || "").trim();
    const postalCode = String(body.postalCode || "").trim();
    const isDefault = Boolean(body.isDefault);

    if (!fullName || !phone || !addressLine || !district || !cityArea) {
      return NextResponse.json(
        { error: "Please fill in all required address fields." },
        { status: 400 }
      );
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.userId },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: session.userId,
        label,
        fullName,
        phone,
        addressLine,
        district,
        cityArea,
        postalCode: postalCode || null,
        isDefault,
      },
    });
    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    console.error("Address create error:", err);
    return NextResponse.json({ error: "Failed to save address." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address ID is required." }, { status: 400 });
  }

  await prisma.address.deleteMany({
    where: { id, userId: session.userId },
  });
  return NextResponse.json({ ok: true });
}
