import { prisma } from "./prisma";
import type { SessionPayload } from "./auth";

export async function recordAuditLog(
  session: SessionPayload,
  action: string,
  entityType: string,
  entityId?: string | null,
  details?: string | null
) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: session.userId,
        adminEmail: session.email,
        adminRole: session.role,
        action,
        entityType,
        entityId: entityId ?? null,
        details: details ?? null,
      },
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}
