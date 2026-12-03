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

export interface ShippingZoneLike {
  name: string;
  districtsJson: string;
  feeBdt: number;
  freeThresholdBdt: number;
  isActive: boolean;
}

export function computeDeliveryFee(
  district: string,
  subtotalBdt: number,
  zones?: ShippingZoneLike[]
): number {
  if (subtotalBdt <= 0) return 0;

  if (zones && zones.length > 0) {
    const active = zones.filter((z) => z.isActive);
    const norm = (district || "").trim().toLowerCase();
    let matched: ShippingZoneLike | undefined;

    for (const z of active) {
      try {
        const list = JSON.parse(z.districtsJson) as string[];
        if (Array.isArray(list) && list.some((d) => d.toLowerCase() === norm)) {
          matched = z;
          break;
        }
      } catch {
        // ignore invalid json
      }
    }

    if (!matched) {
      matched = active.find((z) => {
        try {
          const list = JSON.parse(z.districtsJson) as string[];
          return !Array.isArray(list) || list.length === 0;
        } catch {
          return true;
        }
      }) || active[0];
    }

    if (matched) {
      if (subtotalBdt >= matched.freeThresholdBdt) return 0;
      return matched.feeBdt;
    }
  }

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
  startsAt?: Date | string | null;
  expiresAt: Date | string | null;
  usageLimit?: number | null;
  usedCount?: number;
}

export function computeCouponDiscount(
  coupon: CouponLike | null | undefined,
  subtotalBdt: number
): { valid: boolean; discountBdt: number; reason?: string } {
  if (!coupon) return { valid: false, discountBdt: 0, reason: "Invalid coupon code." };
  if (!coupon.isActive) return { valid: false, discountBdt: 0, reason: "This coupon is no longer active." };
  if (coupon.startsAt && new Date(coupon.startsAt).getTime() > Date.now()) {
    return { valid: false, discountBdt: 0, reason: "This coupon is not active yet." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountBdt: 0, reason: "This coupon has expired." };
  }
  if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
    return { valid: false, discountBdt: 0, reason: "This coupon usage limit has been reached." };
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
  ORDER_PLACED: "Pending",
  ORDER_CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  REFUNDED: "Refunded",
};

export const ORDER_TIMELINE_STEPS = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "PACKED",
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
