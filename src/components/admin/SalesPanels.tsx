"use client";

import React, { useState } from "react";
import { Printer, Download, X, Eye, ShieldBan, ShieldCheck } from "lucide-react";
import { formatBdt, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { BTN_DARK, BTN_GOLD, BTN_OUTLINE, downloadCsv, INPUT_CLS, type AdminOrder } from "./adminTypes";

const ALL_ORDER_STATUSES = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
] as const;

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  isBlocked: boolean;
  createdAt: string;
  addresses: { id: string; label: string; addressLine: string; cityArea: string; district: string }[];
  orders: { id: string; orderNumber: string; totalBdt: number; status: string; createdAt: string }[];
}

export interface PaymentRow {
  id: string;
  method: string;
  status: string;
  amountBdt: number;
  transactionId?: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; customerName: string; customerPhone: string; status: string; totalBdt: number };
}

export interface GatewayStatusRow {
  method: string;
  configured: boolean;
  mode: string;
  message: string;
}

export interface ShippingZoneRow {
  id: string;
  name: string;
  districtsJson: string;
  feeBdt: number;
  freeThresholdBdt: number;
  estimatedDays: string;
  courierName: string;
  isActive: boolean;
}

export interface CouponRow {
  id: string;
  code: string;
  description?: string | null;
  discountType: string;
  discountValue: number;
  minOrderBdt: number;
  maxDiscountBdt?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  applicableCategorySlug?: string | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
}

export interface ReturnRow {
  id: string;
  orderId: string;
  reason: string;
  status: string;
  refundAmountBdt: number;
  adminNotes?: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; customerName: string; customerPhone: string; totalBdt: number };
}

function escapeHtml(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildInvoiceHtml(order: AdminOrder) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #E8E2D8;">${escapeHtml(i.productName)} <small style="color:#777;">(${escapeHtml(i.sku)})</small></td><td style="padding:8px;border-bottom:1px solid #E8E2D8;text-align:center;">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #E8E2D8;text-align:right;">${escapeHtml(formatBdt(i.unitPriceBdt))}</td><td style="padding:8px;border-bottom:1px solid #E8E2D8;text-align:right;">${escapeHtml(formatBdt(i.totalPriceBdt))}</td></tr>`
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"/><title>Invoice ${escapeHtml(order.orderNumber)}</title></head><body style="font-family:Arial,sans-serif;background:#F7F4ED;color:#242424;padding:32px;"><div style="max-width:720px;margin:0 auto;background:#fff;border:1px solid #E8E2D8;border-radius:12px;overflow:hidden;"><div style="background:#171717;color:#C6A15B;padding:20px 24px;display:flex;justify-content:space-between;align-items:center;"><div><h1 style="margin:0;font-size:22px;">MelodyMart</h1><p style="margin:4px 0 0;color:#ccc;font-size:12px;">Your Music. Your Instruments. Your Melody.</p></div><div style="text-align:right;"><strong style="font-size:16px;">INVOICE</strong><div style="font-size:12px;color:#fff;">#${escapeHtml(order.orderNumber)}</div></div></div><div style="padding:24px;"><p style="margin:0 0 8px;"><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerPhone)})</p><p style="margin:0 0 8px;"><strong>Address:</strong> ${escapeHtml(order.addressLine)}, ${escapeHtml(order.cityArea)}, ${escapeHtml(order.district)}</p><p style="margin:0 0 16px;"><strong>Date:</strong> ${escapeHtml(new Date(order.createdAt).toLocaleString())} &bull; <strong>Status:</strong> ${escapeHtml(ORDER_STATUS_LABELS[order.status] || order.status)}</p><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#F7F4ED;text-align:left;"><th style="padding:8px;">Item</th><th style="padding:8px;text-align:center;">Qty</th><th style="padding:8px;text-align:right;">Unit</th><th style="padding:8px;text-align:right;">Total</th></tr></thead><tbody>${rows}</tbody></table><div style="margin-top:20px;text-align:right;font-size:13px;"><p>Subtotal: ${escapeHtml(formatBdt(order.subtotalBdt))}</p><p>Discount: -${escapeHtml(formatBdt(order.discountBdt))}</p><p>Delivery: ${escapeHtml(formatBdt(order.deliveryFeeBdt))}</p><p style="font-size:17px;font-weight:bold;color:#171717;">Grand Total: ${escapeHtml(formatBdt(order.totalBdt))}</p></div></div></div></body></html>`;
}

export function OrdersPanel({
  orders,
  onReload,
  notify,
}: {
  orders: AdminOrder[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeOrder, setActiveOrder] = useState<AdminOrder | null>(null);
  const [status, setStatus] = useState("");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [refundStatus, setRefundStatus] = useState("");

  function openOrder(o: AdminOrder) {
    setActiveOrder(o);
    setStatus(o.status);
    setCourierName(o.courierName || "");
    setTrackingNumber(o.trackingNumber || "");
    setInternalNotes(o.internalNotes || "");
    setCancellationReason(o.cancellationReason || "");
    setRefundStatus(o.refundStatus || "");
  }

  async function saveOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrder) return;
    const res = await fetch(`/api/admin/orders/${activeOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, courierName, trackingNumber, internalNotes, cancellationReason, refundStatus }),
    });
    if (!res.ok) return notify("Failed to update order", true);
    notify(`Order ${activeOrder.orderNumber} updated.`);
    setActiveOrder(null);
    await onReload();
  }

  function printInvoice(o: AdminOrder) {
    const win = window.open("", "_blank", "width=820,height=720");
    if (!win) return;
    win.document.write(buildInvoiceHtml(o));
    win.document.close();
    win.print();
  }

  function downloadInvoice(o: AdminOrder) {
    const blob = new Blob([buildInvoiceHtml(o)], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${o.orderNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex flex-wrap gap-3 items-center">
        <input
          placeholder="Search order #, customer, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${INPUT_CLS} max-w-xs`}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${INPUT_CLS} !w-auto`}>
          <option value="ALL">All 11 Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s] || s}</option>
          ))}
        </select>
      </div>

      {activeOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={saveOrder} className="bg-white rounded-2xl border border-[#E8E2D8] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-[#E8E2D8] pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#171717]">Order {activeOrder.orderNumber}</h3>
                <p className="text-xs text-[#777777]">{new Date(activeOrder.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => printInvoice(activeOrder)} className={BTN_OUTLINE}>
                  <span className="flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print</span>
                </button>
                <button type="button" onClick={() => downloadInvoice(activeOrder)} className={BTN_OUTLINE}>
                  <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Invoice</span>
                </button>
                <button type="button" onClick={() => setActiveOrder(null)}><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F7F4ED] p-3 rounded-xl border border-[#E8E2D8]">
              <div>
                <p className="font-bold text-[#171717]">Customer & Shipping</p>
                <p>{activeOrder.customerName} &bull; {activeOrder.customerPhone}</p>
                <p>{activeOrder.addressLine}, {activeOrder.cityArea}, {activeOrder.district}</p>
              </div>
              <div>
                <p className="font-bold text-[#171717]">Payment Breakdown</p>
                <p>Method: {PAYMENT_METHOD_LABELS[activeOrder.payments?.[0]?.method] || activeOrder.payments?.[0]?.method || "COD"} ({activeOrder.payments?.[0]?.status || "PENDING"})</p>
                <p className="font-bold text-[#C6A15B]">Total: {formatBdt(activeOrder.totalBdt)}</p>
              </div>
            </div>

            <div className="border border-[#E8E2D8] rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F7F4ED]">
                  <tr><th className="p-2">Instrument</th><th className="p-2">SKU</th><th className="p-2">Qty</th><th className="p-2 text-right">Total</th></tr>
                </thead>
                <tbody className="divide-y divide-[#F7F4ED]">
                  {activeOrder.items.map((it) => (
                    <tr key={it.id}>
                      <td className="p-2 font-medium">{it.productName}</td>
                      <td className="p-2 font-mono text-[#777777]">{it.sku}</td>
                      <td className="p-2">{it.quantity}</td>
                      <td className="p-2 text-right font-bold">{formatBdt(it.totalPriceBdt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold">Order Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={INPUT_CLS}>
                  {ALL_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{ORDER_STATUS_LABELS[s] || s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold">Courier Name</label>
                <input value={courierName} onChange={(e) => setCourierName(e.target.value)} placeholder="e.g. Steadfast / Pathao" className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Tracking Number</label>
                <input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Consignment / Tracking ID" className={INPUT_CLS} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Internal Admin Notes</label>
                <input value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Refund Status</label>
                <input value={refundStatus} onChange={(e) => setRefundStatus(e.target.value)} placeholder="None / Approved / Refunded" className={INPUT_CLS} />
              </div>
              <div className="sm:col-span-3">
                <label className="text-xs font-semibold">Cancellation Reason (if Cancelled)</label>
                <input value={cancellationReason} onChange={(e) => setCancellationReason(e.target.value)} className={INPUT_CLS} />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8E2D8] pt-3">
              <button type="button" onClick={() => setActiveOrder(null)} className={BTN_OUTLINE}>Close</button>
              <button type="submit" className={BTN_GOLD}>Save Order Changes</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">District</th>
              <th className="p-3">Items</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-[#F7F4ED]/60">
                <td className="p-3 font-mono font-bold text-[#171717]">{o.orderNumber}</td>
                <td className="p-3">
                  <div className="font-semibold">{o.customerName}</div>
                  <div className="text-[11px] text-[#777777]">{o.customerPhone}</div>
                </td>
                <td className="p-3">{o.district}</td>
                <td className="p-3">{o.items.length}</td>
                <td className="p-3 font-bold text-[#171717]">{formatBdt(o.totalBdt)}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-[#F7F4ED] border border-[#E8E2D8] font-semibold">
                    {ORDER_STATUS_LABELS[o.status] || o.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => openOrder(o)} className={BTN_OUTLINE}>
                    <span className="inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Details</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomersPanel({
  customers,
  onReload,
  notify,
}: {
  customers: CustomerRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || "").includes(search)
  );

  async function toggleBlock(c: CustomerRow) {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isBlocked: !c.isBlocked }),
    });
    if (res.ok) {
      notify(`${c.email} ${!c.isBlocked ? "blocked" : "unblocked"}.`);
      await onReload();
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-4">
        <input
          placeholder="Search customer by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${INPUT_CLS} max-w-sm`}
        />
      </div>
      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Saved Addresses</th>
              <th className="p-3">Orders</th>
              <th className="p-3">Total Spent</th>
              <th className="p-3 text-right">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {filtered.map((c) => {
              const spent = c.orders.reduce((acc, o) => acc + (o.status === "CANCELLED" ? 0 : o.totalBdt), 0);
              return (
                <tr key={c.id}>
                  <td className="p-3">
                    <div className="font-bold text-[#171717]">{c.name}</div>
                    <div className="text-[11px] text-[#777777]">{c.email}</div>
                  </td>
                  <td className="p-3">{c.phone || "—"}</td>
                  <td className="p-3">{c.addresses.length}</td>
                  <td className="p-3 font-semibold">{c.orders.length}</td>
                  <td className="p-3 font-bold text-[#C6A15B]">{formatBdt(spent)}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleBlock(c)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        c.isBlocked ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {c.isBlocked ? <ShieldBan className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      {c.isBlocked ? "Blocked (Unblock)" : "Active (Block)"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaymentsPanel({ payments, gateways }: { payments: PaymentRow[]; gateways: GatewayStatusRow[] }) {
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-5 gap-3">
        {gateways.map((g) => (
          <div key={g.method} className="bg-white rounded-xl border border-[#E8E2D8] p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-[#171717]">{PAYMENT_METHOD_LABELS[g.method] || g.method}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${g.configured ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>
                {g.configured ? "Ready" : "Env Needed"}
              </span>
            </div>
            <p className="text-[11px] text-[#777777] mt-1">{g.mode}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex justify-between items-center">
        <h3 className="text-sm font-bold text-[#171717]">Payment Transactions Ledger</h3>
        <button
          type="button"
          className={BTN_DARK}
          onClick={() =>
            downloadCsv(
              "melodymart-payments.csv",
              ["Order", "Customer", "Method", "Status", "AmountBDT", "TransactionID", "Date"],
              payments.map((p) => [p.order.orderNumber, p.order.customerName, p.method, p.status, p.amountBdt, p.transactionId || "", p.createdAt])
            )
          }
        >
          Export Payments CSV
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Method</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Transaction ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-mono font-bold">{p.order.orderNumber}</td>
                <td className="p-3">{p.order.customerName}</td>
                <td className="p-3">{PAYMENT_METHOD_LABELS[p.method] || p.method}</td>
                <td className="p-3 font-bold">{formatBdt(p.amountBdt)}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-[#F7F4ED] font-semibold">{p.status}</span></td>
                <td className="p-3 font-mono text-[#777777]">{p.transactionId || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ShippingZonesPanel({
  zones,
  onReload,
  notify,
}: {
  zones: ShippingZoneRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [districtsText, setDistrictsText] = useState("");
  const [feeBdt, setFeeBdt] = useState(120);
  const [freeThresholdBdt, setFreeThresholdBdt] = useState(25000);
  const [estimatedDays, setEstimatedDays] = useState("2-4 business days");
  const [courierName, setCourierName] = useState("Steadfast / Pathao");

  async function addZone(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, districtsText, feeBdt, freeThresholdBdt, estimatedDays, courierName }),
    });
    if (!res.ok) return notify("Failed to create zone", true);
    setName("");
    setDistrictsText("");
    notify("Shipping zone added.");
    await onReload();
  }

  async function toggleZone(z: ShippingZoneRow) {
    const res = await fetch("/api/admin/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: z.id, isActive: !z.isActive }),
    });
    if (res.ok) {
      notify("Shipping zone updated.");
      await onReload();
    }
  }

  async function delZone(id: string) {
    const res = await fetch(`/api/admin/shipping?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Zone removed.");
      await onReload();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addZone} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-3 gap-3 items-end">
        <div><label className="text-xs font-semibold">Zone Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sylhet & Chattogram" className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Districts (comma-separated, blank = fallback)</label><input value={districtsText} onChange={(e) => setDistrictsText(e.target.value)} placeholder="Sylhet, Chattogram" className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Delivery Fee (BDT)</label><input type="number" value={feeBdt} onChange={(e) => setFeeBdt(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Free Shipping Over (BDT)</label><input type="number" value={freeThresholdBdt} onChange={(e) => setFreeThresholdBdt(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">ETA</label><input value={estimatedDays} onChange={(e) => setEstimatedDays(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Courier Partner</label><input value={courierName} onChange={(e) => setCourierName(e.target.value)} className={INPUT_CLS} /></div>
        <button type="submit" className={BTN_GOLD}>+ Add Shipping Zone</button>
      </form>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr><th className="p-3">Zone</th><th className="p-3">Districts</th><th className="p-3">Fee</th><th className="p-3">Free Over</th><th className="p-3">ETA / Courier</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {zones.map((z) => (
              <tr key={z.id}>
                <td className="p-3 font-bold">{z.name}</td>
                <td className="p-3 text-[#777777]">{z.districtsJson}</td>
                <td className="p-3 font-bold">{formatBdt(z.feeBdt)}</td>
                <td className="p-3">{formatBdt(z.freeThresholdBdt)}</td>
                <td className="p-3">{z.estimatedDays} &bull; {z.courierName}</td>
                <td className="p-3"><button type="button" onClick={() => toggleZone(z)} className={BTN_OUTLINE}>{z.isActive ? "Active" : "Disabled"}</button></td>
                <td className="p-3 text-right"><button type="button" onClick={() => delZone(z.id)} className="text-rose-600 hover:underline">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CouponsPanel({
  coupons,
  onReload,
  notify,
}: {
  coupons: CouponRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderBdt, setMinOrderBdt] = useState(2000);
  const [maxDiscountBdt, setMaxDiscountBdt] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  async function addCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discountType,
        discountValue,
        minOrderBdt,
        maxDiscountBdt: maxDiscountBdt ? Number(maxDiscountBdt) : null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        expiresAt: expiresAt || null,
      }),
    });
    if (!res.ok) return notify("Failed to create coupon", true);
    setCode("");
    notify("Coupon created.");
    await onReload();
  }

  async function toggleActive(c: CouponRow) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    notify("Coupon status updated.");
    await onReload();
  }

  async function delCoupon(id: string) {
    await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    notify("Coupon deleted.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addCoupon} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-4 gap-3 items-end">
        <div><label className="text-xs font-semibold">Coupon Code *</label><input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="MELODY15" className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Type</label><select value={discountType} onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FIXED")} className={INPUT_CLS}><option value="PERCENT">Percentage (%)</option><option value="FIXED">Fixed (BDT)</option></select></div>
        <div><label className="text-xs font-semibold">Value</label><input type="number" min={1} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Min Spend (BDT)</label><input type="number" value={minOrderBdt} onChange={(e) => setMinOrderBdt(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Max Discount Cap</label><input type="number" value={maxDiscountBdt} onChange={(e) => setMaxDiscountBdt(e.target.value)} placeholder="Optional" className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Usage Limit</label><input type="number" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="Unlimited" className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Expires At</label><input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={INPUT_CLS} /></div>
        <button type="submit" className={BTN_GOLD}>+ Create Coupon</button>
      </form>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr><th className="p-3">Code</th><th className="p-3">Discount</th><th className="p-3">Min Order</th><th className="p-3">Usage</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono font-bold text-[#171717]">{c.code}</td>
                <td className="p-3 font-semibold">{c.discountType === "PERCENT" ? `${c.discountValue}%` : formatBdt(c.discountValue)}</td>
                <td className="p-3">{formatBdt(c.minOrderBdt)}</td>
                <td className="p-3">{c.usedCount} / {c.usageLimit ?? "∞"}</td>
                <td className="p-3"><button type="button" onClick={() => toggleActive(c)} className={BTN_OUTLINE}>{c.isActive ? "Active" : "Paused"}</button></td>
                <td className="p-3 text-right"><button type="button" onClick={() => delCoupon(c.id)} className="text-rose-600 hover:underline">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReturnsPanel({
  returnsList,
  onReload,
  notify,
}: {
  returnsList: ReturnRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  async function updateReturn(id: string, status: string, refundAmountBdt: number) {
    const res = await fetch("/api/admin/returns", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, refundAmountBdt }),
    });
    if (!res.ok) return notify("Update failed", true);
    notify(`Return marked ${status}.`);
    await onReload();
  }

  return (
    <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
      <table className="w-full text-xs text-left">
        <thead className="bg-[#171717] text-[#C6A15B]">
          <tr><th className="p-3">Order #</th><th className="p-3">Customer</th><th className="p-3">Reason</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-[#F7F4ED]">
          {returnsList.length === 0 ? (
            <tr><td colSpan={6} className="p-6 text-center text-[#777777]">No return or refund requests yet.</td></tr>
          ) : (
            returnsList.map((r) => (
              <tr key={r.id}>
                <td className="p-3 font-mono font-bold">{r.order.orderNumber}</td>
                <td className="p-3">{r.order.customerName}<div className="text-[11px] text-[#777777]">{r.order.customerPhone}</div></td>
                <td className="p-3 max-w-xs">{r.reason}</td>
                <td className="p-3 font-bold">{formatBdt(r.refundAmountBdt || r.order.totalBdt)}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-[#F7F4ED] font-semibold">{r.status}</span></td>
                <td className="p-3 text-right space-x-1">
                  <button type="button" onClick={() => updateReturn(r.id, "APPROVED", r.order.totalBdt)} className={BTN_OUTLINE}>Approve</button>
                  <button type="button" onClick={() => updateReturn(r.id, "REFUNDED", r.order.totalBdt)} className={BTN_GOLD}>Mark Refunded</button>
                  <button type="button" onClick={() => updateReturn(r.id, "REJECTED", 0)} className="text-rose-600 px-2 py-1">Reject</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
