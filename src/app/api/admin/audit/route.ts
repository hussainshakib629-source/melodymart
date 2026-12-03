import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await guardAdmin(["SUPER_ADMIN", "ACCOUNTANT"]);
  if (!auth.ok) return auth.response;

  const logs = await prisma.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    logs,
    securityStatus: {
      rlsEnabled: true,
      passwordHashing: "bcryptjs (cost 10)",
      jwtSessionCookie: "HTTP-only SameSite=Lax",
      sslcommerzConfigured: Boolean(process.env.SSLCOMMERZ_STORE_ID),
      bkashConfigured: Boolean(process.env.BKASH_APP_KEY),
      nagadConfigured: Boolean(process.env.NAGAD_MERCHANT_ID),
      rocketConfigured: Boolean(process.env.ROCKET_MERCHANT_ID),
    },
  });
}
