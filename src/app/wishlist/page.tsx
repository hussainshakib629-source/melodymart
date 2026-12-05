"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { ProductCardData } from "@/components/ProductCard";
import { formatBdt } from "@/lib/format";

export default function WishlistPage() {
  const { wishlistIds, toggleWishlist, addToCart, user } = useStore();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      if (wishlistIds.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/products?ids=${encodeURIComponent(wishlistIds.join(","))}`);
        if (res.ok && !cancelled) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [wishlistIds]);

  async function handleMoveToCart(productId: string) {
    const ok = await addToCart(productId, 1);
    if (ok) await toggleWishlist(productId);
  }

  return (
    <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242424]">My Wishlist</h1>
          <p className="text-xs text-[#777777] mt-1">
            {user
              ? "Synced to your MelodyMart account."
              : "Saved in your browser storage. Sign in to sync across devices."}
          </p>
        </div>
        <Link href="/shop" className="text-sm font-semibold text-[#C6A15B] hover:underline">
          Browse Catalog →
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-12 text-center text-sm text-[#777777]">
          Loading saved instruments...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-12 text-center space-y-4 shadow-xs">
          <Heart className="w-12 h-12 text-neutral-300 mx-auto" />
          <h2 className="text-xl font-bold text-[#242424]">No instruments saved yet</h2>
          <p className="text-sm text-[#777777] max-w-md mx-auto">
            Click the Wishlist heart button on any instrument to save it for later.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C6A15B] text-[#171717] text-sm font-bold"
          >
            <span>Explore Instruments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-[#E8E2D8] rounded-xl p-4 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <Link
                  href={`/products/${product.slug}`}
                  className="aspect-square bg-white rounded-lg border border-[#E8E2D8] flex items-center justify-center p-4 mb-3"
                >
                  <img
                    src={product.images[0]?.url || "/images/products/acoustic-guitar.jpg"}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain"
                  />
                </Link>
                <p className="text-[11px] font-bold uppercase text-[#C6A15B]">{product.brand.name}</p>
                <Link
                  href={`/products/${product.slug}`}
                  className="font-bold text-sm text-[#242424] hover:text-[#C6A15B] line-clamp-2 mt-0.5"
                >
                  {product.name}
                </Link>
                <p className="text-base font-extrabold text-[#171717] mt-2">
                  {formatBdt(product.priceBdt)}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => handleMoveToCart(product.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#D6AE69] disabled:bg-neutral-200 text-[#171717] text-xs font-bold cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>{product.stock <= 0 ? "Out of Stock" : "Move to Cart"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="p-2.5 rounded-lg border border-[#E8E2D8] text-[#777777] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
