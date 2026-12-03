"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role:
    | "CUSTOMER"
    | "ADMIN"
    | "SUPER_ADMIN"
    | "PRODUCT_MANAGER"
    | "ORDER_MANAGER"
    | "SUPPORT_MANAGER"
    | "CONTENT_MANAGER"
    | "ACCOUNTANT";
}

export interface CartItemView {
  id: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  sku: string;
  priceBdt: number;
  originalPriceBdt: number | null;
  stock: number;
  quantity: number;
  lineTotalBdt: number;
  imageUrl: string;
}

export interface CartState {
  items: CartItemView[];
  itemCount: number;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  couponCode: string | null;
  couponMessage: string | null;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoaded: boolean;
  cart: CartState;
  wishlistIds: string[];
  locale: Locale;
  t: (key: string) => string;
  setLocale: (loc: Locale) => void;
  refreshAuth: () => Promise<void>;
  refreshCart: (district?: string) => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  logout: () => Promise<void>;
  notify: (text: string, type?: "success" | "error" | "info") => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
}

const EMPTY_CART: CartState = {
  items: [],
  itemCount: 0,
  subtotalBdt: 0,
  discountBdt: 0,
  deliveryFeeBdt: 0,
  totalBdt: 0,
  couponCode: null,
  couponMessage: null,
};

const WISHLIST_STORAGE_KEY = "melodymart_guest_wishlist";
const LOCALE_STORAGE_KEY = "melodymart_locale";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [locale, setLocaleState] = useState<Locale>("en");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const notify = useCallback((text: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, loc);
    }
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[locale][key] || TRANSLATIONS.en[key] || key,
    [locale]
  );

  const refreshCart = useCallback(async (district = "Dhaka") => {
    try {
      const res = await fetch(`/api/cart?district=${encodeURIComponent(district)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  const refreshWishlist = useCallback(async (authenticated: boolean) => {
    if (authenticated) {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setWishlistIds((data.items || []).map((p: { id: string }) => p.id));
            return;
          }
        }
      } catch {
        // fallback below
      }
    }
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setWishlistIds(parsed);
      } catch {
        setWishlistIds([]);
      }
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user && typeof window !== "undefined") {
          // Sync any guest wishlist items to server
          const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
          const guestIds = raw ? JSON.parse(raw) : [];
          if (Array.isArray(guestIds) && guestIds.length > 0) {
            await fetch("/api/wishlist", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productIds: guestIds }),
            });
            window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
          }
        }
        await refreshWishlist(Boolean(data.user));
      }
    } finally {
      setAuthLoaded(true);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    Promise.resolve().then(() => {
      if (typeof window !== "undefined") {
        const savedLoc = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (savedLoc === "en" || savedLoc === "bn") setLocaleState(savedLoc);
      }
      refreshAuth();
      refreshCart();
    });
  }, [refreshAuth, refreshCart]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "Could not add to cart.", "error");
          return false;
        }
        setCart(data);
        notify("Added to your cart!");
        return true;
      } catch {
        notify("Network error adding item.", "error");
        return false;
      }
    },
    [notify]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (res.ok) {
        setCart(await res.json());
      }
    },
    []
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      const res = await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCart(await res.json());
        notify("Removed from cart.", "info");
      }
    },
    [notify]
  );

  const applyCoupon = useCallback(async (code: string) => {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponCode: code }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || "Invalid coupon." };
    }
    setCart(data);
    return { ok: true };
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.ok) {
          const data = await res.json();
          setWishlistIds((prev) =>
            data.saved ? Array.from(new Set([...prev, productId])) : prev.filter((id) => id !== productId)
          );
          notify(data.saved ? "Saved to wishlist." : "Removed from wishlist.", "info");
        }
      } else {
        setWishlistIds((prev) => {
          const exists = prev.includes(productId);
          const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
          if (typeof window !== "undefined") {
            window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
          }
          notify(exists ? "Removed from wishlist." : "Saved to wishlist (guest browser).", "info");
          return next;
        });
      }
    },
    [user, notify]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    await refreshCart();
    await refreshWishlist(false);
    notify("Signed out.", "info");
  }, [notify, refreshCart, refreshWishlist]);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoaded,
        cart,
        wishlistIds,
        locale,
        t,
        setLocale,
        refreshAuth,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        applyCoupon,
        toggleWishlist,
        isWishlisted,
        logout,
        notify,
        cartDrawerOpen,
        setCartDrawerOpen,
      }}
    >
      {children}

      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-xl border transition-all ${
              toast.type === "error"
                ? "bg-red-600 text-white border-red-500"
                : toast.type === "info"
                ? "bg-[#171717] text-white border-neutral-700"
                : "bg-[#171717] text-white border-[#C6A15B]"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
