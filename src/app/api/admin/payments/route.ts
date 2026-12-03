import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { checkGatewayConfiguration } from "@/lib/payments";

export async function GET() {
  const auth = await guardAdmin(["ACCOUNTANT", "ORDER_MANAGER"]);
  if (!auth.ok) return auth.response;

  const payments = await prisma.payment.findMany({
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          status: true,
          totalBdt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const gateways = (["COD", "BKASH", "NAGAD", "ROCKET", "SSLCOMMERZ"] as const).map((m) =>
    checkGatewayConfiguration(m)
  );

  return NextResponse.json({ payments, gateways });
}
