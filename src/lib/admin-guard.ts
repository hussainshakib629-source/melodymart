import { NextResponse } from "next/server";
import { requireAdminSession, type SessionPayload } from "./auth";

export async function guardAdmin(): Promise<
  { ok: true; session: SessionPayload } | { ok: false; response: NextResponse }
> {
  try {
    const session = await requireAdminSession();
    return { ok: true, session };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "FORBIDDEN") {
      return {
        ok: false,
        response: NextResponse.json({ error: "Administrator access required." }, { status: 403 }),
      };
    }
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
}
