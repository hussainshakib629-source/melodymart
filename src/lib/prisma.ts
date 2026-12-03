import { PrismaClient } from "@prisma/client";

function getServerlessDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw || (!process.env.VERCEL && !process.env.CI)) return undefined;
  try {
    const u = new URL(raw);
    u.searchParams.set("pgbouncer", "true");
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "25");
    return u.toString();
  } catch {
    return undefined;
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const datasourceUrl = getServerlessDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
