import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";

const STAFF_ROLES: Role[] = [
  "ADMIN",
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
  "SUPPORT_MANAGER",
  "CONTENT_MANAGER",
  "ACCOUNTANT",
];

export async function GET() {
  const auth = await guardAdmin(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const staff = await prisma.user.findMany({
    where: { role: { in: STAFF_ROLES } },
    select: { id: true, name: true, email: true, phone: true, role: true, isBlocked: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
  const auth = await guardAdmin(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "PRODUCT_MANAGER") as Role;

    if (!name || !email || password.length < 8 || !STAFF_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Valid name, email, 8+ char password, and staff role are required." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, name: true, email: true, role: true },
    });

    await recordAuditLog(auth.session, "CREATE_STAFF", "User", created.id, `${email} (${role})`);
    return NextResponse.json({ staff: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Email already exists or invalid data." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await guardAdmin(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const id = String(body.id || "");
  const role = body.role as Role | undefined;
  if (!id || !role || ![...STAFF_ROLES, "CUSTOMER"].includes(role)) {
    return NextResponse.json({ error: "Valid staff ID and role required." }, { status: 400 });
  }
  if (id === auth.session.userId && role === "CUSTOMER") {
    return NextResponse.json({ error: "Cannot demote yourself." }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  await recordAuditLog(auth.session, "UPDATE_STAFF_ROLE", "User", id, `${updated.email} -> ${role}`);
  return NextResponse.json({ staff: updated });
}
