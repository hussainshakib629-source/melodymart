"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, Eye, Check } from "lucide-react";
import { calculateDiscountPercent, formatBdt } from "@/lib/format";
import { useStore } from "./StoreProvider";

export interface ProductCardData {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  sku: string;
  modelNumber: string;
  priceBdt: number;
  originalPriceBdt?: number | null;
  stock: number;
  ratingAvg: number;
  ratingCount: number;
  isNewArrival?: boolean;
  brand: { name: string; slug: string };
  category?: { name: string; slug: string };
  images: { url: string; alt: string }[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, toggleWishlist, isWishlisted, t } = useStore();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discountPct = calculateDiscountPercent(product.priceBdt, product.originalPriceBdt);
  const imageUrl = product.images[0]?.url || "/images/products/acoustic-guitar.jpg";
  const outOfStock = product.stock <= 0;

  async function handleAdd() {
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, 1);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1500);
    }
  }

  return (
    <div className="group bg-white rounded-2xl border border-[#E8E2D8] shadow-xs hover:shadow-xl hover:border-[#C6A15B] transition-all duration-200 flex flex-col overflow-hidden h-full">
      {/* Top Image Area */}
      <div className="relative bg-white p-5 sm:p-6 h-56 sm:h-60 flex items-center justify-center overflow-hidden border-b border-[#E8E2D8]">
        {/* Discount / New Badge */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {discountPct ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 text-white shadow-xs">
              -{discountPct}%
            </span>
          ) : product.isNewArrival ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-xs">
              New
            </span>
          ) : null}
        </div>

        {/* Wishlist Heart Top-Right (matching reference screenshot) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            wishlisted
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-white/95 border-[#E8E2D8] text-[#777777] hover:text-[#C6A15B] hover:border-[#C6A15B]"
          }`}
          aria-label={`Toggle wishlist for ${product.name}`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>

        <Link href={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <Link
              href={`/shop?brand=${product.brand.slug}`}
              className="text-[11px] font-bold uppercase tracking-wider text-[#C6A15B] hover:underline"
            >
              {product.brand.name}
            </Link>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                outOfStock
                  ? "bg-neutral-100 text-[#777777]"
                  : product.stock <= 5
                  ? "bg-amber-50 text-amber-800"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {outOfStock ? t("outOfStock") : product.stock <= 5 ? `${product.stock} left` : t("inStock")}
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="block font-bold text-sm text-[#242424] hover:text-[#C6A15B] transition-colors line-clamp-2 min-h-[2.5rem]"
          >
            {product.name}
          </Link>

          <p className="text-[11px] text-[#777777] font-mono mt-0.5">Model: {product.modelNumber}</p>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-1.5 text-xs">
            <Star className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]" />
            <span className="font-bold text-[#242424]">{product.ratingAvg.toFixed(1)}</span>
            <span className="text-[#777777]">({product.ratingCount})</span>
          </div>

          {/* Price */}
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-extrabold text-[#171717]">
              {formatBdt(product.priceBdt)}
            </span>
            {product.originalPriceBdt && product.originalPriceBdt > product.priceBdt && (
              <span className="text-xs text-[#777777] line-through">
                {formatBdt(product.originalPriceBdt)}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart (Champagne Gold) + Details (White Bordered) matching reference screenshot */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAdd}
            className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              outOfStock
                ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                : justAdded
                ? "bg-emerald-600 text-white"
                : "bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                <span>{outOfStock ? "Sold Out" : adding ? "..." : t("addToCart")}</span>
              </>
            )}
          </button>

          <Link
            href={`/products/${product.slug}`}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap border border-[#E8E2D8] bg-white text-[#242424] hover:border-[#C6A15B] hover:bg-[#F7F4ED] transition-colors"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>Details</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
