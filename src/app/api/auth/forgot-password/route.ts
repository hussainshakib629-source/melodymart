import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Please enter your email address." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({
        message: "If an account exists for that email, a password reset link has been generated.",
      });
    }

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: expiresAt,
      },
    });

    const isDemoOrDev =
      process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_STORE_MODE === "demo";

    return NextResponse.json({
      message: isDemoOrDev
        ? "Demo/Local Mode (no SMTP email server configured): use the secure reset link below within 30 minutes."
        : "If an account exists for that email, reset instructions have been sent.",
      ...(isDemoOrDev ? { demoResetUrl: `/reset-password?token=${rawToken}` } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Failed to process request." }, { status: 500 });
  }
}
