"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldAlert,
  Truck,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { BANGLADESH_DISTRICTS, DHAKA_AREAS } from "@/lib/bd-locations";
import { computeDeliveryFee, formatBdt, PAYMENT_METHOD_LABELS } from "@/lib/format";

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  district: string;
  cityArea: string;
  postalCode: string | null;
}

interface PlacedOrderResult {
  order: {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    district: string;
    cityArea: string;
    subtotalBdt: number;
    discountBdt: number;
    deliveryFeeBdt: number;
    totalBdt: number;
    status: string;
    items: {
      id: string;
      productName: string;
      quantity: number;
      unitPriceBdt: number;
      totalPriceBdt: number;
    }[];
    payments: { method: string; status: string; amountBdt: number }[];
  };
  gateway: {
    method: string;
    configured: boolean;
    mode: string;
    message: string;
  };
}

export default function CheckoutPage() {
  const { user, cart, refreshCart, notify } = useStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [cityArea, setCityArea] = useState("Dhanmondi");
  const [postalCode, setPostalCode] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BKASH" | "NAGAD" | "ROCKET" | "SSLCOMMERZ">("COD");

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [placedResult, setPlacedResult] = useState<PlacedOrderResult | null>(null);

  useEffect(() => {
    if (user) {
      Promise.resolve().then(() => {
        setCustomerName((prev) => prev || user.name || "");
        setCustomerEmail((prev) => prev || user.email || "");
        setCustomerPhone((prev) => prev || user.phone || "");
      });
      fetch("/api/account/addresses")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.addresses) setSavedAddresses(data.addresses);
        })
        .catch(() => {});
    }
  }, [user]);

  const deliveryFee = computeDeliveryFee(district, Math.max(0, cart.subtotalBdt - cart.discountBdt));
  const finalTotal = Math.max(0, cart.subtotalBdt - cart.discountBdt + deliveryFee);

  function fillFromSaved(addr: SavedAddress) {
    setCustomerName(addr.fullName);
    setCustomerPhone(addr.phone);
    setDeliveryAddress(addr.addressLine);
    setDistrict(addr.district);
    setCityArea(addr.cityArea);
    setPostalCode(addr.postalCode || "");
  }

  function validateStep1() {
    if (!customerName.trim() || customerName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return false;
    }
    if (customerPhone.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX).");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return false;
    }
    if (!deliveryAddress.trim() || !district.trim() || !cityArea.trim()) {
      setErrorMsg("Delivery address, district, and city/area are required.");
      return false;
    }
    setErrorMsg("");
    return true;
  }

  async function handlePlaceOrder() {
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          district,
          cityArea,
          postalCode,
          instructions,
          paymentMethod,
          couponCode: cart.couponCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not place order.");
        notify(data.error || "Order failed.", "error");
        return;
      }
      setPlacedResult(data);
      await refreshCart();
      notify(`Order ${data.order.orderNumber} created!`);
    } finally {
      setSubmitting(false);
    }
  }

  // Order Confirmation View
  if (placedResult) {
    const { order, gateway } = placedResult;
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Order Recorded
              </p>
              <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
                Thank you, {order.customerName}!
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Your Order ID is{" "}
                <strong className="font-mono text-[#101827] bg-slate-100 px-2 py-0.5 rounded">
                  {order.orderNumber}
                </strong>
              </p>
            </div>
          </div>

          {/* Honest Gateway Status Notice */}
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-3 ${
              gateway.mode === "gateway_unconfigured"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-blue-50 border-blue-200 text-blue-900"
            }`}
          >
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                Payment Method: {PAYMENT_METHOD_LABELS[gateway.method] || gateway.method} (
                {order.payments[0]?.status})
              </p>
              <p className="mt-1">{gateway.message}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F5F7FA] p-4 rounded-xl border border-slate-200">
            <div>
              <p className="font-bold text-[#101827] mb-1">Delivery Details</p>
              <p>{order.customerName}</p>
              <p>{order.customerPhone}</p>
              <p>{order.deliveryAddress}</p>
              <p>
                {order.cityArea}, {order.district}
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-[#101827] mb-1">Order Totals</p>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatBdt(order.subtotalBdt)}</span>
              </div>
              {order.discountBdt > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatBdt(order.discountBdt)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{order.deliveryFeeBdt === 0 ? "FREE" : formatBdt(order.deliveryFeeBdt)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-[#101827] pt-1 border-t border-slate-200">
                <span>Total Payable</span>
                <span>{formatBdt(order.totalBdt)}</span>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
            {order.items.map((item) => (
              <div key={item.id} className="p-3.5 flex items-center justify-between text-sm bg-white">
                <div>
                  <p className="font-semibold text-[#101827]">{item.productName}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} × {formatBdt(item.unitPriceBdt)}
                  </p>
                </div>
                <span className="font-bold text-[#101827]">{formatBdt(item.totalPriceBdt)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&phone=${encodeURIComponent(order.customerPhone)}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold"
            >
              <Truck className="w-4 h-4" />
              <span>Track This Order</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#1C2430] hover:bg-slate-50"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
        <h1 className="text-2xl font-extrabold text-[#101827]">Your cart is empty</h1>
        <p className="text-sm text-slate-500">Add musical instruments to your cart before checking out.</p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#101827] text-white text-sm font-bold"
        >
          Explore Instruments
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mb-2">Checkout</h1>
      <p className="text-xs text-slate-500 mb-6">
        Complete your delivery details and payment preference for Bangladesh delivery.
      </p>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-6 text-xs font-bold">
        {[
          { num: 1, label: "1. Delivery Info" },
          { num: 2, label: "2. Payment Method" },
          { num: 3, label: "3. Review & Confirm" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num === 1 || validateStep1()) setStep(s.num as 1 | 2 | 3);
            }}
            className={`px-4 py-2 rounded-full border cursor-pointer transition-colors ${
              step === s.num
                ? "bg-[#101827] text-white border-[#101827]"
                : step > s.num
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-500 border-slate-200"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-extrabold text-[#101827] flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#3867FF]" />
                  <span>Customer &amp; Delivery Information</span>
                </h2>
                {savedAddresses.length > 0 && (
                  <select
                    onChange={(e) => {
                      const found = savedAddresses.find((a) => a.id === e.target.value);
                      if (found) fillFromSaved(found);
                    }}
                    defaultValue=""
                    className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-slate-50"
                  >
                    <option value="" disabled>
                      Fill from saved address...
                    </option>
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label} — {a.cityArea}, {a.district}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Address (House, Road, Flat) *
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House 12, Road 4, Block B"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {BANGLADESH_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City / Area *</label>
                  <input
                    type="text"
                    list="dhaka-areas"
                    required
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    placeholder="e.g. Dhanmondi, Mirpur, Agrabad"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                  <datalist id="dhaka-areas">
                    {DHAKA_AREAS.map((area) => (
                      <option key={area} value={area} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Postal Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1209"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Call before arrival"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => validateStep1() && setStep(2)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold cursor-pointer"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-[#101827] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#3867FF]" />
                <span>Select Payment Method (Bangladesh)</span>
              </h2>

              <div className="space-y-3">
                {[
                  {
                    id: "COD",
                    title: "Cash on Delivery (COD)",
                    desc: "Pay in cash upon receiving your musical instrument anywhere in Bangladesh.",
                    badge: "Active",
                  },
                  {
                    id: "BKASH",
                    title: "bKash",
                    desc: "Integration-ready bKash tokenized checkout (requires live/sandbox merchant keys).",
                    badge: "Gateway Ready",
                  },
                  {
                    id: "NAGAD",
                    title: "Nagad",
                    desc: "Integration-ready Nagad mobile wallet checkout (requires merchant keys).",
                    badge: "Gateway Ready",
                  },
                  {
                    id: "ROCKET",
                    title: "Rocket (DBBL)",
                    desc: "Integration-ready Rocket mobile banking payment (requires merchant keys).",
                    badge: "Gateway Ready",
                  },
                  {
                    id: "SSLCOMMERZ",
                    title: "SSLCommerz / VISA / Mastercard",
                    desc: "Integration-ready Bangladesh card & internet banking gateway.",
                    badge: "Gateway Ready",
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === opt.id
                        ? "border-[#3867FF] bg-blue-50/40 ring-1 ring-[#3867FF]"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() =>
                          setPaymentMethod(opt.id as typeof paymentMethod)
                        }
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#101827]">{opt.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{opt.desc}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 shrink-0">
                      {opt.badge}
                    </span>
                  </label>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Transparency Notice:</strong> Online payment gateways (bKash, Nagad, Rocket, SSLCommerz) do not simulate fake successful transactions without configured merchant credentials. Orders placed with an unconfigured gateway are saved as <em>Pending Gateway Payment</em>.
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold cursor-pointer"
                >
                  <span>Review Order</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-[#101827]">Review &amp; Confirm Order</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-[#101827] mb-1">Deliver To</p>
                  <p>{customerName}</p>
                  <p>{customerPhone}</p>
                  <p>{customerEmail}</p>
                  <p>{deliveryAddress}</p>
                  <p>
                    {cityArea}, {district} {postalCode}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#101827] mb-1">Payment Method</p>
                  <p className="text-sm font-semibold text-[#3867FF]">
                    {PAYMENT_METHOD_LABELS[paymentMethod]}
                  </p>
                  {instructions && (
                    <p className="mt-2 text-slate-600">Note: {instructions}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePlaceOrder}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#F5B942] hover:bg-[#eab035] text-[#101827] text-sm font-extrabold shadow-sm cursor-pointer"
                >
                  <span>{submitting ? "Creating Order..." : `Confirm Order (${formatBdt(finalTotal)})`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 sticky top-28">
          <h2 className="text-lg font-extrabold text-[#101827]">Order Summary</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-slate-100">
            {cart.items.map((item) => (
              <div key={item.id} className="pt-2.5 first:pt-0 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#101827] truncate">{item.name}</p>
                  <p className="text-slate-500">
                    Qty {item.quantity} × {formatBdt(item.priceBdt)}
                  </p>
                </div>
                <span className="font-bold text-[#101827] shrink-0">
                  {formatBdt(item.lineTotalBdt)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-bold">{formatBdt(cart.subtotalBdt)}</span>
            </div>
            {cart.discountBdt > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({cart.couponCode})</span>
                <span className="font-bold">-{formatBdt(cart.discountBdt)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery ({district})</span>
              <span className="font-semibold">
                {deliveryFee === 0 ? "FREE" : formatBdt(deliveryFee)}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-base">
              <span className="font-extrabold text-[#101827]">Payable Total</span>
              <span className="font-extrabold text-[#101827]">{formatBdt(finalTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
