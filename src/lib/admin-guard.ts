import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { requireAdminSession, type SessionPayload } from "./auth";

export async function guardAdmin(
  allowedRoles?: Role[]
): Promise<{ ok: true; session: SessionPayload } | { ok: false; response: NextResponse }> {
  try {
    const session = await requireAdminSession(allowedRoles);
    return { ok: true, session };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "FORBIDDEN") {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Insufficient permissions for this administrative module." },
          { status: 403 }
        ),
      };
    }
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
}
