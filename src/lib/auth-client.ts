export const CLIENT_ADMIN_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
  "SUPPORT_MANAGER",
  "CONTENT_MANAGER",
  "ACCOUNTANT",
] as const;

export function isAdminRole(role?: string | null): boolean {
  return Boolean(role && (CLIENT_ADMIN_ROLES as readonly string[]).includes(role));
}
