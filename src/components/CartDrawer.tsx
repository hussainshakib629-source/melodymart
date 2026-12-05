"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatBdt } from "@/lib/format";

export function CartDrawer() {
  const { cart, cartDrawerOpen, setCartDrawerOpen, updateCartQuantity, removeFromCart } = useStore();

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="px-5 py-4 bg-[#171717] text-white flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#C6A15B]" />
            <h2 className="font-bold text-base">Your Shopping Cart ({cart.itemCount})</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F7F4ED]/50">
          {cart.items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="font-semibold text-[#242424]">Your cart is empty</p>
              <p className="text-sm text-[#777777] mt-1 mb-5">
                Explore guitars, keyboards, drums, and studio gear.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171717] text-[#C6A15B] text-sm font-bold hover:bg-[#242424]"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl border border-[#E8E2D8] bg-white"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 object-contain bg-white rounded-lg border border-[#E8E2D8] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-sm font-semibold text-[#242424] hover:text-[#C6A15B] line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#777777]">{item.brand}</p>
                  <p className="text-sm font-bold text-[#171717] mt-1">
                    {formatBdt(item.priceBdt)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-[#E8E2D8] rounded-lg bg-[#F7F4ED]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                        className="p-1.5 hover:bg-[#E8E2D8] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                        className="p-1.5 hover:bg-[#E8E2D8] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-[#E8E2D8] p-5 bg-[#F7F4ED] space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#777777]">Subtotal</span>
              <span className="font-bold text-[#242424]">{formatBdt(cart.subtotalBdt)}</span>
            </div>
            {cart.discountBdt > 0 && (
              <div className="flex justify-between text-sm text-emerald-700">
                <span>Discount ({cart.couponCode})</span>
                <span className="font-semibold">-{formatBdt(cart.discountBdt)}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="text-center py-2.5 rounded-lg border border-[#E8E2D8] bg-white text-sm font-semibold text-[#242424] hover:bg-neutral-50"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#D6AE69] text-sm font-bold text-[#171717]"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
