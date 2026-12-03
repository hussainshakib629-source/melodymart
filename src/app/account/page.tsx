"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  MapPin,
  Package,
  Heart,
  Settings,
  Plus,
  Trash2,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/bd-locations";
import { formatBdt, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { isAdminRole } from "@/lib/auth-client";

interface AddressItem {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  district: string;
  cityArea: string;
  postalCode: string | null;
  isDefault: boolean;
}

interface OrderItemSummary {
  id: string;
  orderNumber: string;
  status: string;
  totalBdt: number;
  district: string;
  cityArea: string;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; totalPriceBdt: number }[];
  payments: { method: string; status: string }[];
}

interface ReturnItem {
  id: string;
  productName: string;
  reason: string;
  status: string;
  refundAmountBdt: number;
  adminNotes: string | null;
  createdAt: string;
  order: { orderNumber: string };
}

export default function AccountPage() {
  const { user, authLoaded, refreshAuth, notify, logout } = useStore();
  const [tab, setTab] = useState<"orders" | "addresses" | "returns" | "settings">("orders");
  const [orders, setOrders] = useState<OrderItemSummary[]>([]);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [returns, setReturns] = useState<ReturnItem[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrDistrict, setAddrDistrict] = useState("Dhaka");
  const [addrCity, setAddrCity] = useState("");
  const [addrPostal, setAddrPostal] = useState("");

  // Return request form
  const [retOrderId, setRetOrderId] = useState("");
  const [retProductName, setRetProductName] = useState("");
  const [retReason, setRetReason] = useState("Damaged in transit");
  const [retDesc, setRetDesc] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.resolve().then(() => {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone || "");
      setAddrName(user.name);
      setAddrPhone(user.phone || "");
    });

    fetch("/api/orders/my")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.orders) {
          setOrders(d.orders);
          if (d.orders[0]) {
            setRetOrderId(d.orders[0].id);
            setRetProductName(d.orders[0].items?.[0]?.productName || "");
          }
        }
      });

    fetch("/api/account/addresses")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.addresses && setAddresses(d.addresses));

    fetch("/api/returns")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.returns && setReturns(d.returns));
  }, [user]);

  if (!authLoaded) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[#777777]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <User className="w-12 h-12 text-neutral-300 mx-auto" />
        <h1 className="text-2xl font-extrabold text-[#242424]">Please Sign In</h1>
        <p className="text-sm text-[#777777]">
          Log in to view your MelodyMart profile, order history, returns, and saved Bangladesh addresses.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/login" className="px-6 py-2.5 rounded-xl bg-[#C6A15B] text-[#171717] text-sm font-bold">
            Login
          </Link>
          <Link href="/register" className="px-6 py-2.5 rounded-xl border border-[#E8E2D8] bg-white text-sm font-semibold">
            Sign Up
          </Link>
        </div>
      </div>
    );
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        fullName: addrName,
        phone: addrPhone,
        addressLine: addrLine,
        district: addrDistrict,
        cityArea: addrCity,
        postalCode: addrPostal,
        isDefault: addresses.length === 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save address.", "error");
      return;
    }
    setAddresses((prev) => [data.address, ...prev]);
    setAddrLine("");
    setAddrCity("");
    setAddrPostal("");
    notify("Address saved!");
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify("Address removed.", "info");
    }
  }

  async function handleReturnSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: retOrderId,
        productName: retProductName,
        reason: retReason,
        description: retDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not submit return request.", "error");
      return;
    }
    setRetDesc("");
    notify("Return request submitted!");
    const r2 = await fetch("/api/returns");
    if (r2.ok) setReturns((await r2.json()).returns || []);
  }

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        phone,
        ...(currentPassword ? { currentPassword } : {}),
        ...(newPassword ? { newPassword } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Update failed.", "error");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    await refreshAuth();
    notify("Account settings updated!");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-[#171717] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 border border-neutral-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#C6A15B] text-[#171717] font-extrabold text-xl flex items-center justify-center">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold">{user.name}</h1>
            <p className="text-xs text-neutral-300">
              {user.email} {user.phone ? `• ${user.phone}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdminRole(user.role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C6A15B] text-[#171717] text-xs font-extrabold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Open Admin Dashboard</span>
            </Link>
          )}
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold"
          >
            <Heart className="w-4 h-4 text-[#C6A15B]" />
            <span>Wishlist</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-xl border border-neutral-700 hover:bg-neutral-800 text-xs font-semibold cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { id: "orders", label: "Order History", icon: Package },
          { id: "addresses", label: "Saved Addresses", icon: MapPin },
          { id: "returns", label: "Returns & Refunds", icon: RotateCcw },
          { id: "settings", label: "Profile & Security", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border cursor-pointer ${
                tab === item.id
                  ? "bg-[#171717] text-[#C6A15B] border-[#171717]"
                  : "bg-white text-[#242424] border-[#E8E2D8] hover:border-[#C6A15B]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "orders" && (
        <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-[#242424]">Your Orders</h2>
          {orders.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#777777]">
              You haven&apos;t placed any orders yet.{" "}
              <Link href="/shop" className="text-[#C6A15B] font-semibold hover:underline">
                Start shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div key={ord.id} className="border border-[#E8E2D8] rounded-xl overflow-hidden">
                  <div className="p-4 bg-[#F7F4ED] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono font-bold text-sm text-[#171717]">
                        {ord.orderNumber}
                      </p>
                      <p className="text-xs text-[#777777]">
                        {new Date(ord.createdAt).toLocaleDateString()} • {ord.cityArea},{" "}
                        {ord.district}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-[#171717] text-[#C6A15B] text-xs font-bold">
                        {ORDER_STATUS_LABELS[ord.status] || ord.status}
                      </span>
                      <span className="font-extrabold text-sm text-[#171717]">
                        {formatBdt(ord.totalBdt)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrder(expandedOrder === ord.id ? null : ord.id)
                        }
                        className="text-xs font-bold text-[#C6A15B] hover:underline cursor-pointer"
                      >
                        {expandedOrder === ord.id ? "Hide Details" : "Order Details"}
                      </button>
                    </div>
                  </div>
                  {expandedOrder === ord.id && (
                    <div className="p-4 bg-white border-t border-[#E8E2D8] space-y-2 text-xs">
                      <p className="text-[#777777]">
                        Payment: {PAYMENT_METHOD_LABELS[ord.payments[0]?.method || "COD"]} (
                        {ord.payments[0]?.status})
                      </p>
                      <div className="divide-y divide-[#E8E2D8]">
                        {ord.items.map((it) => (
                          <div key={it.id} className="py-2 flex justify-between">
                            <span>
                              {it.productName} × {it.quantity}
                            </span>
                            <span className="font-bold">{formatBdt(it.totalPriceBdt)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "addresses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-[#242424]">Saved Addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-sm text-[#777777]">No saved delivery addresses yet.</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-xl border border-[#E8E2D8] flex justify-between gap-3"
                  >
                    <div className="text-xs space-y-0.5">
                      <span className="inline-block px-2 py-0.5 rounded bg-[#F7F4ED] font-bold text-[#242424] mb-1">
                        {a.label}
                      </span>
                      <p className="font-bold text-sm text-[#242424]">{a.fullName}</p>
                      <p className="text-[#777777]">{a.phone}</p>
                      <p className="text-[#777777]">
                        {a.addressLine}, {a.cityArea}, {a.district}{" "}
                        {a.postalCode ? `(${a.postalCode})` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(a.id)}
                      className="text-neutral-400 hover:text-red-600 self-start p-1 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#242424] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#C6A15B]" />
              <span>Add New Address</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home / Studio)"
                className="h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
              <input
                type="text"
                required
                value={addrName}
                onChange={(e) => setAddrName(e.target.value)}
                placeholder="Recipient Name"
                className="h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
              <input
                type="tel"
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Phone Number"
                className="h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
              <select
                value={addrDistrict}
                onChange={(e) => setAddrDistrict(e.target.value)}
                className="h-10 px-3 rounded-xl border border-[#E8E2D8] bg-white"
              >
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City / Area (e.g. Banani)"
                className="h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
              <input
                type="text"
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                placeholder="Postal Code"
                className="h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
              <input
                type="text"
                required
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder="Street Address / House / Flat"
                className="sm:col-span-2 h-10 px-3 rounded-xl border border-[#E8E2D8]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-bold cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === "returns" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleReturnSubmit}
            className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#242424]">Request a Return / Refund</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#777777]">You need an order before submitting a return request.</p>
            ) : (
              <>
                <select
                  value={retOrderId}
                  onChange={(e) => {
                    const ord = orders.find((o) => o.id === e.target.value);
                    setRetOrderId(e.target.value);
                    if (ord?.items?.[0]) setRetProductName(ord.items[0].productName);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] bg-white text-sm"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderNumber} — {formatBdt(o.totalBdt)}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={retProductName}
                  onChange={(e) => setRetProductName(e.target.value)}
                  placeholder="Item Name"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
                />
                <select
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] bg-white text-sm"
                >
                  <option value="Damaged in transit">Damaged in transit</option>
                  <option value="Wrong instrument or model">Wrong instrument or model</option>
                  <option value="Manufacturing defect">Manufacturing defect</option>
                  <option value="Other">Other</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={retDesc}
                  onChange={(e) => setRetDesc(e.target.value)}
                  placeholder="Describe the issue clearly..."
                  className="w-full p-3 rounded-xl border border-[#E8E2D8] text-sm"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-bold cursor-pointer"
                >
                  Submit Return Request
                </button>
              </>
            )}
          </form>

          <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-[#242424]">Your Return History</h2>
            {returns.length === 0 ? (
              <p className="text-sm text-[#777777]">No return requests submitted.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {returns.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-[#E8E2D8] space-y-1">
                    <div className="flex justify-between font-bold text-[#242424]">
                      <span>{r.order.orderNumber} — {r.productName}</span>
                      <span className="px-2 py-0.5 rounded bg-[#F7F4ED]">{r.status}</span>
                    </div>
                    <p className="text-[#777777]">Reason: {r.reason}</p>
                    {r.adminNotes && <p className="text-[#242424]">Admin note: {r.adminNotes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <form
          onSubmit={handleProfileUpdate}
          className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs max-w-xl space-y-4"
        >
          <h2 className="text-lg font-extrabold text-[#242424]">Account Settings</h2>
          <div>
            <label className="block text-xs font-bold text-[#242424] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#242424] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#242424] mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
            />
          </div>
          <div className="border-t border-[#E8E2D8] pt-4 space-y-3">
            <p className="text-xs font-bold text-[#777777] uppercase">
              Security Verification &amp; Password Change
            </p>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password (required for email/password change)"
              className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
            />
            <input
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars, optional)"
              className="w-full h-10 px-3 rounded-xl border border-[#E8E2D8] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-bold cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
}
