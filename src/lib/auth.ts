import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE_NAME = "melodymart_session";
export const CART_COOKIE_NAME = "melodymart_cart_token";

export const ADMIN_ROLES: Role[] = [
  "ADMIN",
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
  "SUPPORT_MANAGER",
  "CONTENT_MANAGER",
  "ACCOUNTANT",
];

export function isAdminRole(role: string | undefined | null): boolean {
  return Boolean(role && ADMIN_ROLES.includes(role as Role));
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

function getJwtSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.VERCEL_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be configured in production.");
    }
    return new TextEncoder().encode("melodymart-local-dev-secret-change-in-production-32chars");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.email || !payload.role) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name || ""),
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = await verifySessionToken(token);
  if (!parsed) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, email: true, name: true, role: true, isBlocked: true },
  });
  if (!dbUser || dbUser.isBlocked) return null;
  return {
    userId: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
  };
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdminSession(allowedRoles?: Role[]): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  if (!isAdminRole(session.role)) throw new Error("FORBIDDEN");

  // ADMIN and SUPER_ADMIN always have full access
  if (session.role === "ADMIN" || session.role === "SUPER_ADMIN") {
    return session;
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export function sessionCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
