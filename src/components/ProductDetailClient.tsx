"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingCart,
  Zap,
  Star,
  Share2,
  ShieldCheck,
  Truck,
  ZoomIn,
  Plus,
  Minus,
  Check,
  ChevronRight,
} from "lucide-react";
import { calculateDiscountPercent, formatBdt } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface ReviewItem {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  isDemo: boolean;
  verifiedPurchase?: boolean;
  adminReply?: string | null;
  createdAt: string | Date;
}

interface VariantItem {
  id: string;
  name: string;
  sku: string;
  priceBdt: number;
  stock: number;
  attributesJson: string;
}

interface ProductFull extends ProductCardData {
  description: string;
  shortDescription?: string | null;
  specsJson: string;
  warrantyInfo: string;
  deliveryInfo: string;
  instrumentType: string;
  category: { name: string; slug: string; parent?: { name: string; slug: string } | null };
  reviews: ReviewItem[];
  variants?: VariantItem[];
}

const RECENT_KEY = "melodymart_recently_viewed";

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductFull;
  related: ProductCardData[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, user, notify } = useStore();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id || ""
  );
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>(product.reviews);
  const [recentlyViewed, setRecentlyViewed] = useState<ProductCardData[]>([]);

  const [revRating, setRevRating] = useState(5);
  const [revCity, setRevCity] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const displayPrice = activeVariant ? activeVariant.priceBdt : product.priceBdt;
  const displayStock = activeVariant ? activeVariant.stock : product.stock;
  const displaySku = activeVariant ? activeVariant.sku : product.sku;

  const images =
    product.images.length > 0
      ? product.images
      : [{ url: "/images/products/acoustic-guitar.jpg", alt: product.name }];
  const activeImage = images[selectedImageIdx] || images[0];
  const discountPct = calculateDiscountPercent(displayPrice, product.originalPriceBdt);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = displayStock <= 0;

  const specs: { label: string; value: string }[] = (() => {
    try {
      const parsed = JSON.parse(product.specsJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      const ids: string[] = raw ? JSON.parse(raw) : [];
      const otherIds = ids.filter((id) => id !== product.id).slice(0, 4);
      const updated = [product.id, ...ids.filter((id) => id !== product.id)].slice(0, 8);
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(updated));

      if (otherIds.length > 0) {
        fetch(`/api/products?ids=${encodeURIComponent(otherIds.join(","))}`)
          .then((r) => r.json())
          .then((data) => setRecentlyViewed(data.products || []))
          .catch(() => {});
      }
    } catch {
      // ignore
    }
  }, [product.id]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  }

  async function handleAddToCart() {
    if (outOfStock) return;
    setAdding(true);
    await addToCart(product.id, quantity);
    setAdding(false);
  }

  async function handleBuyNow() {
    if (outOfStock) return;
    setAdding(true);
    const ok = await addToCart(product.id, quantity);
    setAdding(false);
    if (ok) router.push("/checkout");
  }

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard && url) {
      await navigator.clipboard.writeText(url);
      notify("Product link copied to clipboard!");
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: revRating, city: revCity, comment: revComment }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not submit review.", "error");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setRevComment("");
        setRevCity("");
        notify("Thank you! Your review has been published.");
      }
    } finally {
      setRevSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-[#777777] flex-wrap">
        <Link href="/" className="hover:text-[#C6A15B]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-[#C6A15B]">Shop</Link>
        {product.category.parent && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/shop?category=${product.category.parent.slug}`} className="hover:text-[#C6A15B]">
              {product.category.parent.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-[#C6A15B]">
          {product.category.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#242424] font-semibold truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="bg-white rounded-2xl border border-[#E8E2D8] shadow-xs p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gallery with Hover Zoom */}
        <div className="space-y-4">
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            className="relative aspect-square bg-white rounded-xl border border-[#E8E2D8] overflow-hidden flex items-center justify-center cursor-zoom-in"
          >
            {discountPct && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold">
                -{discountPct}% OFF
              </span>
            )}
            <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#171717]/85 text-[#C6A15B] text-[11px]">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Hover to zoom</span>
            </span>
            <img
              src={activeImage.url}
              alt={activeImage.alt || product.name}
              fetchPriority="high"
              decoding="async"
              style={
                zoomActive
                  ? {
                      transform: "scale(1.85)",
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
              className="max-h-[88%] max-w-[88%] object-contain transition-transform duration-150"
            />
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl border p-1.5 bg-white shrink-0 cursor-pointer ${
                    idx === selectedImageIdx
                      ? "border-[#C6A15B] ring-2 ring-[#C6A15B]/30"
                      : "border-[#E8E2D8] hover:border-[#C6A15B]"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Actions */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/shop?brand=${product.brand.slug}`}
                className="px-3 py-1 rounded-full bg-[#F7F4ED] border border-[#E8E2D8] text-[#242424] hover:border-[#C6A15B] text-xs font-bold"
              >
                {product.brand.name}
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777777] hover:text-[#C6A15B] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242424] leading-tight">
              {product.name}
            </h1>
            {product.nameBn && <p className="text-sm text-[#777777]">{product.nameBn}</p>}

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#777777]">
              <span>
                Model: <strong className="text-[#242424] font-mono">{product.modelNumber}</strong>
              </span>
              <span>
                SKU: <strong className="text-[#242424] font-mono">{displaySku}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#C6A15B] text-[#C6A15B]" />
                <strong className="text-[#242424]">{product.ratingAvg.toFixed(1)}</strong>
                <span>({reviews.length || product.ratingCount} reviews)</span>
              </span>
            </div>

            {/* Price Block */}
            <div className="p-4 rounded-xl bg-[#F7F4ED] border border-[#E8E2D8] flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-[#171717]">
                    {formatBdt(displayPrice)}
                  </span>
                  {product.originalPriceBdt && product.originalPriceBdt > displayPrice && (
                    <span className="text-base text-[#777777] line-through">
                      {formatBdt(product.originalPriceBdt)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#777777] mt-1">
                  Price in BDT • Inclusive of protective packaging
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  outOfStock
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {outOfStock ? "Out of Stock" : `In Stock (${displayStock} units)`}
              </span>
            </div>

            {/* Product Variants Selector (if configured) */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                  Select Variant / Option
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                        selectedVariantId === v.id
                          ? "bg-[#171717] text-[#C6A15B] border-[#171717]"
                          : "bg-white text-[#242424] border-[#E8E2D8] hover:border-[#C6A15B]"
                      }`}
                    >
                      {v.name} — {formatBdt(v.priceBdt)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="text-sm text-[#242424] leading-relaxed">{product.description}</p>

            {/* Quantity + Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#E8E2D8] rounded-xl bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-[#F7F4ED] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, displayStock), q + 1))}
                    className="p-2.5 hover:bg-[#F7F4ED] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock || adding}
                  onClick={handleAddToCart}
                  className="h-12 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] disabled:bg-neutral-300 text-[#171717] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{outOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}</span>
                </button>

                <button
                  type="button"
                  disabled={outOfStock || adding}
                  onClick={handleBuyNow}
                  className="h-12 rounded-xl bg-[#171717] hover:bg-[#242424] disabled:bg-neutral-300 text-[#C6A15B] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-full h-11 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  wishlisted
                    ? "bg-rose-50 border-rose-200 text-rose-600"
                    : "bg-white border-[#E8E2D8] text-[#242424] hover:border-[#C6A15B]"
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                <span>{wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#E8E2D8] text-xs">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F4ED]">
              <ShieldCheck className="w-5 h-5 text-[#C6A15B] shrink-0" />
              <div>
                <p className="font-bold text-[#242424]">Warranty Info</p>
                <p className="text-[#777777] mt-0.5">{product.warrantyInfo}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F4ED]">
              <Truck className="w-5 h-5 text-[#C6A15B] shrink-0" />
              <div>
                <p className="font-bold text-[#242424]">Bangladesh Delivery</p>
                <p className="text-[#777777] mt-0.5">{product.deliveryInfo}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specs & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-[#242424] mb-4">Technical Specifications</h2>
          {specs.length === 0 ? (
            <p className="text-sm text-[#777777]">Standard manufacturer specifications apply.</p>
          ) : (
            <dl className="divide-y divide-[#E8E2D8] text-sm">
              {specs.map((s) => (
                <div key={s.label} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#777777] font-medium">{s.label}</dt>
                  <dd className="text-[#242424] font-semibold text-right">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-extrabold text-[#242424]">Customer Reviews</h2>
            <span className="text-xs text-[#777777]">
              Verified purchase badges appear automatically on completed orders.
            </span>
          </div>

          {user ? (
            <form onSubmit={handleSubmitReview} className="p-4 rounded-xl bg-[#F7F4ED] border border-[#E8E2D8] space-y-3">
              <p className="text-xs font-bold text-[#242424]">Write a Review as {user.name}</p>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="h-9 px-3 rounded-lg border border-[#E8E2D8] bg-white text-xs font-semibold"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={revCity}
                  onChange={(e) => setRevCity(e.target.value)}
                  placeholder="City (e.g. Dhaka)"
                  className="h-9 px-3 rounded-lg border border-[#E8E2D8] bg-white text-xs"
                />
              </div>
              <textarea
                rows={2}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience with this instrument..."
                className="w-full p-3 rounded-lg border border-[#E8E2D8] bg-white text-xs"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-xs font-bold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{revSubmitting ? "Posting..." : "Post Review"}</span>
              </button>
            </form>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#F7F4ED] border border-[#E8E2D8] text-xs text-[#777777] flex items-center justify-between">
              <span>Log in to share your own review for this product.</span>
              <Link href="/login" className="font-bold text-[#C6A15B] hover:underline">
                Login
              </Link>
            </div>
          )}

          <div className="space-y-3">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#777777]">No reviews yet for this product.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl border border-[#E8E2D8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#242424]">{rev.authorName}</span>
                      {rev.authorCity && (
                        <span className="text-xs text-[#777777]">({rev.authorCity})</span>
                      )}
                      {rev.isDemo && (
                        <span className="px-2 py-0.5 rounded bg-[#F7F4ED] border border-[#E8E2D8] text-[#777777] text-[10px] font-semibold">
                          Sample Demo Review
                        </span>
                      )}
                      {rev.verifiedPurchase && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#242424]">{rev.comment}</p>
                  {rev.adminReply && (
                    <div className="p-2.5 rounded-lg bg-[#F7F4ED] border border-[#E8E2D8] text-xs">
                      <strong className="text-[#171717]">MelodyMart Response:</strong> {rev.adminReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#242424]">Related &amp; Similar Instruments</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#242424]">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
