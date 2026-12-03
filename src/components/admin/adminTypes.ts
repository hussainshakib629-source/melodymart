export type AdminTabId =
  | "overview"
  | "products"
  | "categories"
  | "brands"
  | "inventory"
  | "orders"
  | "customers"
  | "payments"
  | "shipping"
  | "coupons"
  | "reviews"
  | "returns"
  | "wishlist"
  | "homepage"
  | "reports"
  | "notifications"
  | "staff"
  | "content"
  | "settings"
  | "security";

export interface AdminNavItem {
  id: AdminTabId;
  label: string;
  group: "Core" | "Catalog" | "Sales" | "Engagement" | "System";
  allowedRoles: string[];
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: "overview", label: "Dashboard Overview", group: "Core", allowedRoles: ["*"] },
  { id: "products", label: "Products", group: "Catalog", allowedRoles: ["PRODUCT_MANAGER", "CONTENT_MANAGER", "ORDER_MANAGER"] },
  { id: "categories", label: "Categories", group: "Catalog", allowedRoles: ["PRODUCT_MANAGER", "CONTENT_MANAGER"] },
  { id: "brands", label: "Brands", group: "Catalog", allowedRoles: ["PRODUCT_MANAGER", "CONTENT_MANAGER"] },
  { id: "inventory", label: "Inventory", group: "Catalog", allowedRoles: ["PRODUCT_MANAGER"] },
  { id: "orders", label: "Orders", group: "Sales", allowedRoles: ["ORDER_MANAGER", "ACCOUNTANT", "SUPPORT_MANAGER"] },
  { id: "customers", label: "Customers", group: "Sales", allowedRoles: ["ORDER_MANAGER", "SUPPORT_MANAGER", "ACCOUNTANT"] },
  { id: "payments", label: "Payments", group: "Sales", allowedRoles: ["ACCOUNTANT", "ORDER_MANAGER"] },
  { id: "shipping", label: "Shipping & Delivery", group: "Sales", allowedRoles: ["ORDER_MANAGER"] },
  { id: "coupons", label: "Coupons & Discounts", group: "Sales", allowedRoles: ["ORDER_MANAGER", "CONTENT_MANAGER"] },
  { id: "reviews", label: "Reviews", group: "Engagement", allowedRoles: ["SUPPORT_MANAGER"] },
  { id: "returns", label: "Returns & Refunds", group: "Engagement", allowedRoles: ["SUPPORT_MANAGER", "ORDER_MANAGER", "ACCOUNTANT"] },
  { id: "wishlist", label: "Wishlist Analytics", group: "Engagement", allowedRoles: ["ACCOUNTANT", "PRODUCT_MANAGER", "ORDER_MANAGER"] },
  { id: "homepage", label: "Homepage Management", group: "Engagement", allowedRoles: ["CONTENT_MANAGER"] },
  { id: "reports", label: "Reports & Analytics", group: "Engagement", allowedRoles: ["ACCOUNTANT", "PRODUCT_MANAGER", "ORDER_MANAGER"] },
  { id: "notifications", label: "Notifications", group: "System", allowedRoles: ["*"] },
  { id: "staff", label: "Staff & Permissions", group: "System", allowedRoles: ["SUPER_ADMIN"] },
  { id: "content", label: "Website Content", group: "System", allowedRoles: ["CONTENT_MANAGER"] },
  { id: "settings", label: "Store Settings", group: "System", allowedRoles: ["CONTENT_MANAGER", "SUPER_ADMIN"] },
  { id: "security", label: "Security & Audit Logs", group: "System", allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"] },
];

export function canAccessTab(userRole: string, allowedRoles: string[]): boolean {
  if (userRole === "ADMIN" || userRole === "SUPER_ADMIN") return true;
  if (allowedRoles.includes("*")) return true;
  return allowedRoles.includes(userRole);
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escapeCell = (val: string | number | null | undefined) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface CategoryOption {
  id: string;
  name: string;
  slug?: string;
}

export interface BrandOption {
  id: string;
  name: string;
  slug?: string;
}

export interface ProductVariantRow {
  id?: string;
  name: string;
  sku: string;
  priceBdt: number;
  stock: number;
  attributesJson?: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  sku: string;
  barcode?: string | null;
  modelNumber: string;
  instrumentType: string;
  brandId: string;
  categoryId: string;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  priceBdt: number;
  originalPriceBdt: number | null;
  costPriceBdt?: number | null;
  stock: number;
  lowStockThreshold: number;
  shortDescription?: string | null;
  description: string;
  specsJson: string;
  warrantyInfo: string;
  deliveryInfo: string;
  weightGrams?: number | null;
  dimensions?: string | null;
  tags?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: string;
  searchKeywordsBn?: string | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isOffer: boolean;
  images: { id: string; url: string; alt: string; sortOrder: number }[];
  variants?: ProductVariantRow[];
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  district: string;
  cityArea: string;
  addressLine: string;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  couponCode?: string | null;
  status: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  internalNotes?: string | null;
  cancellationReason?: string | null;
  refundStatus?: string | null;
  statusHistoryJson?: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    sku: string;
    quantity: number;
    unitPriceBdt: number;
    totalPriceBdt: number;
  }[];
  payments: {
    id: string;
    method: string;
    status: string;
    amountBdt: number;
    transactionId?: string | null;
  }[];
}

export const INPUT_CLS =
  "w-full px-3 py-2 rounded-lg border border-[#E8E2D8] bg-white text-sm text-[#242424] focus:outline-none focus:border-[#C6A15B]";

export const BTN_GOLD =
  "px-4 py-2 rounded-lg bg-[#C6A15B] hover:bg-[#D6AE69] text-[#0B0B0B] text-xs font-bold transition-colors disabled:opacity-50";

export const BTN_DARK =
  "px-4 py-2 rounded-lg bg-[#171717] hover:bg-[#242424] text-white text-xs font-semibold transition-colors disabled:opacity-50";

export const BTN_OUTLINE =
  "px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white hover:bg-[#F7F4ED] text-[#242424] text-xs font-semibold transition-colors";
