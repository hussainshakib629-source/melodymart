import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import type { Role } from "@prisma/client";
import { guardAdmin } from "@/lib/admin-guard";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
const ALLOWED: Role[] = ["PRODUCT_MANAGER", "CONTENT_MANAGER"];

export async function POST(request: Request) {
  const auth = await guardAdmin(ALLOWED);
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "products").replace(/[^a-z-]/g, "") || "products";
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be under 5 MB." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Unsupported format. Use JPG, PNG, WebP, or SVG." },
        { status: 400 }
      );
    }

    const mimeMap: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
    };
    const mime = mimeMap[ext] || "image/png";

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${bucket}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;

    // Optional Supabase Storage upload when configured
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && supabaseKey) {
      try {
        const uploadRes = await fetch(
          `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${bucket}/${filename}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${supabaseKey}`,
              apikey: supabaseKey,
              "Content-Type": mime,
              "x-upsert": "true",
            },
            body: buffer,
          }
        );
        if (uploadRes.ok) {
          const publicUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${filename}`;
          return NextResponse.json({ url: publicUrl, storage: "supabase" }, { status: 201 });
        }
      } catch (e) {
        console.warn("Supabase storage upload fallback triggered:", e);
      }
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        { url: `data:${mime};base64,${buffer.toString("base64")}`, storage: "inline" },
        { status: 201 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}`, storage: "local" }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
