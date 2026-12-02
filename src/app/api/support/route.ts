import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Name, email, subject, and message are required." },
        { status: 400 }
      );
    }

    const saved = await prisma.supportMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        message,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        ticketId: saved.id,
        message: "Thank you! Your message has been received by MelodyMart Support.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to submit message." }, { status: 500 });
  }
}
