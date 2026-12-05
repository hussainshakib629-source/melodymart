"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Plus, Minus, Trash2, Tag, ArrowRight, Truck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatBdt, FREE_SHIPPING_THRESHOLD_BDT } from "@/lib/format";

export default function CartPage() {
  const { cart, updateCartQuantity, removeFromCart, applyCoupon, notify } = useStore();
  const [couponInput, setCouponInput] = useState(cart.couponCode || "");
  const [applying, setApplying] = useState(false);

  async function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApplying(true);
    const res = await applyCoupon(couponInput.trim());
    setApplying(false);
    if (res.ok) {
      notify(couponInput.trim() ? "Coupon applied!" : "Coupon removed.", "success");
    } else {
      notify(res.error || "Invalid coupon.", "error");
    }
  }

  async function handleClearCoupon() {
    setCouponInput("");
    await applyCoupon("");
    notify("Coupon removed.", "info");
  }

  return (
    <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242424] mb-6">
        Shopping Cart
      </h1>

      {cart.items.length === 0 ? (
        <div className="bg-white border border-[#E8E2D8] rounded-2xl p-12 text-center shadow-xs space-y-4">
          <ShoppingBag className="w-14 h-14 text-neutral-300 mx-auto" />
          <h2 className="text-xl font-bold text-[#242424]">Your shopping cart is empty</h2>
          <p className="text-sm text-[#777777] max-w-md mx-auto">
            Browse our collection of guitars, keyboards, drums, microphones, and studio gear.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-bold transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white border border-[#E8E2D8] rounded-2xl shadow-xs overflow-hidden divide-y divide-[#E8E2D8]">
            {cart.items.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <Link
                  href={`/products/${item.slug}`}
                  className="w-24 h-24 rounded-xl border border-[#E8E2D8] bg-white p-2 flex items-center justify-center shrink-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="max-w-full max-h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#C6A15B] uppercase">{item.brand}</p>
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-bold text-base text-[#242424] hover:text-[#C6A15B] line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#777777] font-mono mt-0.5">SKU: {item.sku}</p>
                  <p className="text-sm font-bold text-[#171717] mt-1.5">
                    {formatBdt(item.priceBdt)}{" "}
                    <span className="text-xs font-normal text-[#777777]">each</span>
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="inline-flex items-center border border-[#E8E2D8] rounded-xl bg-[#F7F4ED]">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                      className="p-2 hover:bg-[#E8E2D8] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                      className="p-2 hover:bg-[#E8E2D8] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[90px]">
                    <p className="text-sm font-extrabold text-[#171717]">
                      {formatBdt(item.lineTotalBdt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-5 sticky top-32">
            <h2 className="text-lg font-extrabold text-[#242424]">Order Summary</h2>

            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#C6A15B]" />
                <span>Discount Coupon</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="e.g. MELODY10"
                  className="flex-1 h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm uppercase"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="h-10 px-4 rounded-xl bg-[#171717] hover:bg-[#242424] text-[#C6A15B] text-xs font-bold cursor-pointer"
                >
                  {applying ? "..." : "Apply"}
                </button>
              </div>
              {cart.couponCode && (
                <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                  <span>Applied: <strong>{cart.couponCode}</strong></span>
                  <button type="button" onClick={handleClearCoupon} className="underline cursor-pointer">
                    Remove
                  </button>
                </div>
              )}
              <p className="text-[11px] text-[#777777]">
                Demo codes: <code className="text-[#242424]">MELODY10</code>,{" "}
                <code className="text-[#242424]">DHAKA500</code>,{" "}
                <code className="text-[#242424]">WELCOME250</code>
              </p>
            </form>

            <div className="border-t border-[#E8E2D8] pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#777777]">Subtotal ({cart.itemCount} items)</span>
                <span className="font-bold text-[#242424]">{formatBdt(cart.subtotalBdt)}</span>
              </div>
              {cart.discountBdt > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span className="font-bold">-{formatBdt(cart.discountBdt)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#777777]">Estimated Delivery (Dhaka)</span>
                <span className="font-semibold text-[#242424]">
                  {cart.deliveryFeeBdt === 0 ? "FREE" : formatBdt(cart.deliveryFeeBdt)}
                </span>
              </div>
              <div className="border-t border-[#E8E2D8] pt-3 flex justify-between text-base">
                <span className="font-extrabold text-[#242424]">Total</span>
                <span className="font-extrabold text-[#171717]">{formatBdt(cart.totalBdt)}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F4ED] border border-[#E8E2D8] text-xs text-[#242424] flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
              <span>
                Free delivery across Bangladesh on orders over {formatBdt(FREE_SHIPPING_THRESHOLD_BDT)}.
              </span>
            </div>

            <Link
              href="/checkout"
              className="w-full h-12 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/shop"
              className="block text-center text-xs font-semibold text-[#C6A15B] hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
