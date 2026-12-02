export function formatBdt(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳ ${safe.toLocaleString("en-BD")}`;
}

export function calculateDiscountPercent(
  priceBdt: number,
  originalPriceBdt?: number | null
): number | null {
  if (!originalPriceBdt || originalPriceBdt <= priceBdt) return null;
  return Math.round(((originalPriceBdt - priceBdt) / originalPriceBdt) * 100);
}

export const FREE_SHIPPING_THRESHOLD_BDT = 25000;

export function computeDeliveryFee(district: string, subtotalBdt: number): number {
  if (subtotalBdt <= 0) return 0;
  if (subtotalBdt >= FREE_SHIPPING_THRESHOLD_BDT) return 0;
  const normalized = (district || "").trim().toLowerCase();
  if (normalized === "dhaka" || normalized === "") return 80;
  return 150;
}

export interface CouponLike {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderBdt: number;
  maxDiscountBdt: number | null;
  isActive: boolean;
  expiresAt: Date | string | null;
}

export function computeCouponDiscount(
  coupon: CouponLike | null | undefined,
  subtotalBdt: number
): { valid: boolean; discountBdt: number; reason?: string } {
  if (!coupon) return { valid: false, discountBdt: 0, reason: "Invalid coupon code." };
  if (!coupon.isActive) return { valid: false, discountBdt: 0, reason: "This coupon is no longer active." };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountBdt: 0, reason: "This coupon has expired." };
  }
  if (subtotalBdt < coupon.minOrderBdt) {
    return {
      valid: false,
      discountBdt: 0,
      reason: `Minimum order of ${formatBdt(coupon.minOrderBdt)} required for ${coupon.code}.`,
    };
  }

  let discount =
    coupon.discountType === "PERCENT"
      ? Math.round((subtotalBdt * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountBdt && discount > coupon.maxDiscountBdt) {
    discount = coupon.maxDiscountBdt;
  }
  if (discount > subtotalBdt) {
    discount = subtotalBdt;
  }
  return { valid: true, discountBdt: discount };
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  ORDER_PLACED: "Order Placed",
  ORDER_CONFIRMED: "Order Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_TIMELINE_STEPS = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: "Cash on Delivery",
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  SSLCOMMERZ: "SSLCommerz / Card",
};
