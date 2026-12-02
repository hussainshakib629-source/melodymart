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
    <div className="group bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-[#3867FF]/40 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Top Image Area */}
      <div className="relative bg-white p-4 pt-5 aspect-square flex items-center justify-center overflow-hidden border-b border-slate-100">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {discountPct ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white shadow-sm">
              -{discountPct}%
            </span>
          ) : product.isNewArrival ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
              New
            </span>
          ) : null}
        </div>

        {/* Availability Pill */}
        <span
          className={`absolute top-3 right-3 z-10 px-2 py-0.5 rounded text-[11px] font-semibold ${
            outOfStock
              ? "bg-slate-100 text-slate-500"
              : product.stock <= 5
              ? "bg-amber-50 text-amber-700 border border-amber-200"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {outOfStock ? t("outOfStock") : product.stock <= 5 ? `Only ${product.stock} left` : t("inStock")}
        </span>

        <Link href={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
          <img
            src={imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <Link
              href={`/shop?brand=${product.brand.slug}`}
              className="text-[11px] font-semibold uppercase tracking-wider text-[#3867FF] hover:underline"
            >
              {product.brand.name}
            </Link>
            <span className="text-[11px] text-slate-400 font-mono">{product.modelNumber}</span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="block font-semibold text-sm text-[#1C2430] hover:text-[#3867FF] transition-colors line-clamp-2 min-h-[2.5rem]"
          >
            {product.name}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-1.5 text-xs">
            <Star className="w-3.5 h-3.5 fill-[#F5B942] text-[#F5B942]" />
            <span className="font-semibold text-[#1C2430]">{product.ratingAvg.toFixed(1)}</span>
            <span className="text-slate-400">({product.ratingCount})</span>
          </div>

          {/* Price */}
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-extrabold text-[#101827]">
              {formatBdt(product.priceBdt)}
            </span>
            {product.originalPriceBdt && product.originalPriceBdt > product.priceBdt && (
              <span className="text-xs text-slate-400 line-through">
                {formatBdt(product.originalPriceBdt)}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                wishlisted
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white border-slate-200 text-[#1C2430] hover:bg-slate-50"
              }`}
              aria-label={`Toggle wishlist for ${product.name}`}
            >
              <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
              <span>{t("wishlist")}</span>
            </button>

            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-[#1C2430] hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </Link>
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAdd}
            className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              outOfStock
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : justAdded
                ? "bg-emerald-600 text-white"
                : "bg-[#101827] hover:bg-[#3867FF] text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>{outOfStock ? t("outOfStock") : adding ? "Adding..." : t("addToCart")}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
