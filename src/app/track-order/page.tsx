"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch, CheckCircle2, Clock, XCircle } from "lucide-react";
import {
  formatBdt,
  ORDER_STATUS_LABELS,
  ORDER_TIMELINE_STEPS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  customerName: string;
  district: string;
  cityArea: string;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  courierName?: string | null;
  trackingNumber?: string | null;
  cancellationReason: string | null;
  refundStatus: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    productName: string;
    sku: string;
    quantity: number;
    unitPriceBdt: number;
    totalPriceBdt: number;
  }[];
  payments: { method: string; status: string; amountBdt: number }[];
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("orderNumber") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookupOrder(ord: string, ph: string) {
    if (!ord.trim() || !ph.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(ord.trim())}&phone=${encodeURIComponent(ph.trim())}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) setError(data.error || "Order not found.");
      else setOrder(data.order);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const qOrd = searchParams.get("orderNumber");
    const qPh = searchParams.get("phone");
    if (!qOrd || !qPh) return;
    let cancelled = false;
    fetch(
      `/api/orders/track?orderNumber=${encodeURIComponent(qOrd.trim())}&phone=${encodeURIComponent(qPh.trim())}`,
      { cache: "no-store" }
    )
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) setError(data.error || "Order not found.");
        else setOrder(data.order);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    lookupOrder(orderNumber, phone);
  }

  const currentIdx = order
    ? ORDER_TIMELINE_STEPS.indexOf(order.status as (typeof ORDER_TIMELINE_STEPS)[number])
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#171717] text-[#C6A15B] flex items-center justify-center shrink-0">
            <PackageSearch className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#242424]">Track Your Order</h1>
            <p className="text-xs text-[#777777]">
              Enter your Order ID and the phone number used during checkout to view live status.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Order ID (e.g. MM-2026-1001)"
            className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm font-mono uppercase"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (e.g. +8801711223344)"
            className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-extrabold cursor-pointer"
          >
            {loading ? "Checking..." : "Track Order"}
          </button>
        </form>

        <p className="text-[11px] text-[#777777]">
          Sample demo order:{" "}
          <button
            type="button"
            onClick={() => {
              setOrderNumber("MM-2026-1001");
              setPhone("+8801711223344");
              lookupOrder("MM-2026-1001", "+8801711223344");
            }}
            className="text-[#C6A15B] font-mono underline cursor-pointer font-bold"
          >
            MM-2026-1001 / +8801711223344
          </button>
        </p>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E2D8] pb-4">
            <div>
              <p className="text-xs text-[#777777]">Order ID</p>
              <h2 className="text-xl font-extrabold font-mono text-[#171717]">
                {order.orderNumber}
              </h2>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                order.status === "CANCELLED"
                  ? "bg-red-100 text-red-700"
                  : order.status === "DELIVERED"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-[#171717] text-[#C6A15B]"
              }`}
            >
              {ORDER_STATUS_LABELS[order.status] || order.status}
            </span>
          </div>

          {["CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"].includes(order.status) ? (
            <div className="p-4 rounded-xl bg-[#F7F4ED] border border-[#E8E2D8] flex items-start gap-3 text-sm text-[#242424]">
              <XCircle className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{ORDER_STATUS_LABELS[order.status]}</p>
                {order.cancellationReason && <p className="text-xs mt-1">{order.cancellationReason}</p>}
                {order.refundStatus && <p className="text-xs mt-1">Refund: {order.refundStatus}</p>}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
              {ORDER_TIMELINE_STEPS.map((st, idx) => {
                const completed = idx <= currentIdx;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-xl border text-center space-y-1.5 ${
                      completed
                        ? "bg-[#171717] border-[#C6A15B] text-[#D6AE69]"
                        : "bg-[#F7F4ED] border-[#E8E2D8] text-[#777777]"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#C6A15B] mx-auto" />
                    ) : (
                      <Clock className="w-5 h-5 mx-auto" />
                    )}
                    <p className="text-[11px] font-bold leading-tight">
                      {ORDER_STATUS_LABELS[st]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F7F4ED] p-4 rounded-xl border border-[#E8E2D8]">
            <div>
              <p className="font-bold text-[#242424] mb-1">Recipient &amp; Courier</p>
              <p>{order.customerName}</p>
              <p>
                {order.cityArea}, {order.district}
              </p>
              {order.courierName && (
                <p className="mt-1">
                  Courier: <strong>{order.courierName}</strong>{" "}
                  {order.trackingNumber ? `(${order.trackingNumber})` : ""}
                </p>
              )}
              <p className="text-[#777777] mt-1">
                Placed: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-[#242424] mb-1">Payment &amp; Total</p>
              <p>
                Method: {PAYMENT_METHOD_LABELS[order.payments[0]?.method || "COD"]} (
                {order.payments[0]?.status})
              </p>
              <p className="font-extrabold text-sm text-[#171717] pt-1">
                Total: {formatBdt(order.totalBdt)}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E8E2D8] border border-[#E8E2D8] rounded-xl overflow-hidden">
            {order.items.map((item) => (
              <div key={item.id} className="p-3.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#242424]">{item.productName}</p>
                  <p className="text-xs text-[#777777]">
                    SKU {item.sku} • Qty {item.quantity}
                  </p>
                </div>
                <span className="font-bold">{formatBdt(item.totalPriceBdt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#777777]">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
