import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const zones = await prisma.shippingZone.findMany({
    where: { isActive: true },
    orderBy: { feeBdt: "asc" },
  });
  return NextResponse.json({ zones });
}
