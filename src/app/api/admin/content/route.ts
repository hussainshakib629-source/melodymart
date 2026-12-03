import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await guardAdmin(["CONTENT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const rows = await prisma.storeSetting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(["CONTENT_MANAGER"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const entries = Object.entries(body.settings || {}) as [string, string][];

  for (const [key, value] of entries) {
    await prisma.storeSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }

  await recordAuditLog(
    auth.session,
    "UPDATE_STORE_CONTENT",
    "StoreSetting",
    null,
    `Updated ${entries.length} settings`
  );

  return NextResponse.json({ ok: true });
}
