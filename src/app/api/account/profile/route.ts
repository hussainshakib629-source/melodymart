import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession, signSessionToken, sessionCookieOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = body.name !== undefined ? String(body.name).trim() : undefined;
    const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : undefined;
    const phone = body.phone !== undefined ? String(body.phone).trim() : undefined;
    const currentPassword = body.currentPassword ? String(body.currentPassword) : undefined;
    const newPassword = body.newPassword ? String(body.newPassword) : undefined;

    const currentUser = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!currentUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (name) {
      if (name.length < 2) {
        return NextResponse.json({ error: "Name must be at least 2 characters." }, { status: 400 });
      }
      data.name = name;
    }
    if (phone !== undefined) {
      data.phone = phone || null;
    }

    const changingEmail = Boolean(email && email !== currentUser.email);
    const changingPassword = Boolean(newPassword);

    if (changingEmail || changingPassword) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, currentUser.passwordHash))) {
        return NextResponse.json(
          { error: "Current password is required and must be correct to change email or password." },
          { status: 400 }
        );
      }
    }

    if (changingEmail && email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing && existing.id !== currentUser.id) {
        return NextResponse.json({ error: "That email is already in use." }, { status: 409 });
      }
      data.email = email;
    }

    if (changingPassword && newPassword) {
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      data.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    const token = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });
    const response = NextResponse.json({ user: updated });
    response.cookies.set({ ...sessionCookieOptions(), value: token });
    return response;
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
