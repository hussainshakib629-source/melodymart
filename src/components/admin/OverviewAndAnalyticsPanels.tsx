"use client";

import React from "react";
import { Download, TrendingUp, PackageCheck, AlertTriangle, ShoppingBag, Users, Banknote, Heart } from "lucide-react";
import { formatBdt, ORDER_STATUS_LABELS } from "@/lib/format";
import { BTN_DARK, BTN_OUTLINE, downloadCsv, INPUT_CLS, type AdminOrder } from "./adminTypes";

export interface OverviewPayload {
  metrics: {
    totalSalesBdt: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    pendingOrders: number;
    processingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    lowStockCount: number;
    outOfStockCount: number;
    unreadNotifications: number;
  };
  recentOrders: AdminOrder[];
  recentCustomers: { id: string; name: string; email: string; createdAt: string }[];
  lowStockProducts: { id: string; name: string; sku: string; stock: number; lowStockThreshold: number }[];
  bestSellingProducts: { productName: string; unitsSold: number; revenueBdt: number }[];
  salesTrend: { date: string; revenueBdt: number }[];
}

export interface AnalyticsPayload {
  wishlistAnalytics: { productId: string; productName: string; sku: string; priceBdt: number; saves: number }[];
  productPerformance: { name: string; sku: string; qty: number; revenue: number }[];
  topCategories: { name: string; count: number }[];
  orders: AdminOrder[];
}

export function OverviewPanel({
  overview,
  range,
  fromDate,
  toDate,
  onRangeChange,
  onCustomDates,
}: {
  overview: OverviewPayload | null;
  range: string;
  fromDate: string;
  toDate: string;
  onRangeChange: (r: string) => void;
  onCustomDates: (from: string, to: string) => void;
}) {
  if (!overview) {
    return (
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-8 text-center text-sm text-[#777777]">
        Loading live store telemetry...
      </div>
    );
  }

  const m = overview.metrics;
  const maxTrend = Math.max(1, ...overview.salesTrend.map((d) => d.revenueBdt));

  const kpis = [
    { label: "Total Revenue", value: formatBdt(m.totalSalesBdt), icon: Banknote, accent: "text-[#C6A15B]" },
    { label: "Total Orders", value: m.totalOrders, icon: ShoppingBag, accent: "text-[#171717]" },
    { label: "Total Products", value: m.totalProducts, icon: PackageCheck, accent: "text-[#171717]" },
    { label: "Total Customers", value: m.totalCustomers, icon: Users, accent: "text-[#171717]" },
    { label: "Pending Orders", value: m.pendingOrders, icon: TrendingUp, accent: "text-amber-600" },
    { label: "Processing / Transit", value: m.processingOrders, icon: TrendingUp, accent: "text-blue-600" },
    { label: "Completed Orders", value: m.completedOrders, icon: PackageCheck, accent: "text-emerald-700" },
    { label: "Cancelled Orders", value: m.cancelledOrders, icon: AlertTriangle, accent: "text-rose-600" },
    { label: "Low Stock Alerts", value: m.lowStockCount, icon: AlertTriangle, accent: "text-amber-700" },
    { label: "Out of Stock", value: m.outOfStockCount, icon: AlertTriangle, accent: "text-rose-700" },
  ];

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Time" },
            { id: "today", label: "Today" },
            { id: "7d", label: "Last 7 Days" },
            { id: "30d", label: "Last 30 Days" },
            { id: "90d", label: "Last 90 Days" },
            { id: "year", label: "This Year" },
            { id: "custom", label: "Custom" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onRangeChange(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                range === opt.id
                  ? "bg-[#171717] text-[#C6A15B]"
                  : "bg-[#F7F4ED] text-[#242424] hover:bg-[#E8E2D8]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {range === "custom" && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => onCustomDates(e.target.value, toDate)}
              className={`${INPUT_CLS} !w-auto text-xs`}
            />
            <span className="text-xs text-[#777777]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => onCustomDates(fromDate, e.target.value)}
              className={`${INPUT_CLS} !w-auto text-xs`}
            />
          </div>
        )}
      </div>

      {/* 10 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#777777]">{k.label}</span>
                <Icon className={`w-4 h-4 ${k.accent}`} />
              </div>
              <p className={`text-xl font-extrabold mt-2 ${k.accent}`}>{k.value}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart + Best Sellers */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8E2D8] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Revenue Trend (BDT)</h3>
              <p className="text-xs text-[#777777]">Daily sales performance from live orders</p>
            </div>
          </div>
          {overview.salesTrend.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-[#777777] bg-[#F7F4ED] rounded-lg">
              No completed or active order revenue in selected period.
            </div>
          ) : (
            <div className="h-44 flex items-end gap-2 pt-4 px-2 bg-[#F7F4ED] rounded-lg border border-[#E8E2D8]">
              {overview.salesTrend.map((pt) => {
                const hPct = Math.max(8, Math.round((pt.revenueBdt / maxTrend) * 100));
                return (
                  <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 min-w-[28px]">
                    <span className="text-[10px] font-semibold text-[#242424] truncate max-w-full">
                      {Math.round(pt.revenueBdt / 1000)}k
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t-md bg-gradient-to-t from-[#171717] to-[#C6A15B] transition-all"
                      style={{ height: `${hPct}%` }}
                      title={`${pt.date}: ${formatBdt(pt.revenueBdt)}`}
                    />
                    <span className="text-[10px] text-[#777777] pb-1">{pt.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h3 className="text-sm font-bold text-[#171717] mb-3">Best Selling Instruments</h3>
          <div className="space-y-2.5">
            {overview.bestSellingProducts.length === 0 ? (
              <p className="text-xs text-[#777777]">No unit sales recorded yet.</p>
            ) : (
              overview.bestSellingProducts.map((b) => (
                <div key={b.productName} className="flex items-center justify-between text-xs border-b border-[#F7F4ED] pb-2">
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-[#242424] truncate">{b.productName}</p>
                    <p className="text-[11px] text-[#777777]">{b.unitsSold} units sold</p>
                  </div>
                  <span className="font-bold text-[#C6A15B] shrink-0">{formatBdt(b.revenueBdt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders + Customers + Low Stock */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h3 className="text-sm font-bold text-[#171717] mb-3">Recent Orders</h3>
          <div className="space-y-2">
            {overview.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between text-xs border-b border-[#F7F4ED] pb-2">
                <div>
                  <span className="font-mono font-bold text-[#171717]">{o.orderNumber}</span>
                  <p className="text-[11px] text-[#777777]">{o.customerName}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#242424] block">{formatBdt(o.totalBdt)}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#F7F4ED] text-[#242424]">
                    {ORDER_STATUS_LABELS[o.status] || o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h3 className="text-sm font-bold text-[#171717] mb-3">Recent Customers</h3>
          <div className="space-y-2">
            {overview.recentCustomers.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-xs border-b border-[#F7F4ED] pb-2">
                <div className="min-w-0">
                  <p className="font-semibold text-[#242424] truncate">{c.name}</p>
                  <p className="text-[11px] text-[#777777] truncate">{c.email}</p>
                </div>
                <span className="text-[11px] text-[#777777] shrink-0">
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h3 className="text-sm font-bold text-[#171717] mb-3">Low Stock Alerts (&le; 5 units)</h3>
          <div className="space-y-2">
            {overview.lowStockProducts.length === 0 ? (
              <p className="text-xs text-emerald-700">All products are comfortably stocked.</p>
            ) : (
              overview.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs border-b border-[#F7F4ED] pb-2">
                  <div className="min-w-0 pr-2">
                    <p className="font-medium text-[#242424] truncate">{p.name}</p>
                    <p className="text-[11px] font-mono text-[#777777]">{p.sku}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WishlistAnalyticsPanel({ analytics }: { analytics: AnalyticsPayload | null }) {
  if (!analytics) return <p className="text-sm text-[#777777]">Loading wishlist analytics...</p>;

  return (
    <div className="bg-white rounded-xl border border-[#E8E2D8] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#171717] flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#C6A15B]" /> Most Wishlisted Instruments
          </h3>
          <p className="text-xs text-[#777777]">Customer demand signals based on active Wishlist saves</p>
        </div>
      </div>

      {analytics.wishlistAnalytics.length === 0 ? (
        <p className="text-xs text-[#777777] py-6 text-center">No customer wishlist saves recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4ED] text-[#777777] border-b border-[#E8E2D8]">
              <tr>
                <th className="p-3">Instrument</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Price</th>
                <th className="p-3 text-right">Customer Saves</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4ED]">
              {analytics.wishlistAnalytics.map((w) => (
                <tr key={w.productId}>
                  <td className="p-3 font-semibold text-[#242424]">{w.productName}</td>
                  <td className="p-3 font-mono text-[#777777]">{w.sku}</td>
                  <td className="p-3 font-semibold">{formatBdt(w.priceBdt)}</td>
                  <td className="p-3 text-right font-bold text-[#C6A15B]">{w.saves}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ReportsAnalyticsPanel({ analytics }: { analytics: AnalyticsPayload | null }) {
  if (!analytics) return <p className="text-sm text-[#777777]">Loading analytics reports...</p>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#171717]">Reports & Data Export</h3>
          <p className="text-xs text-[#777777]">Export full order ledgers or SKU performance reports in CSV format</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={BTN_DARK}
            onClick={() =>
              downloadCsv(
                "melodymart-orders.csv",
                ["OrderNumber", "Customer", "Phone", "District", "Status", "Subtotal", "Discount", "DeliveryFee", "TotalBDT", "Date"],
                analytics.orders.map((o) => [
                  o.orderNumber,
                  o.customerName,
                  o.customerPhone,
                  o.district,
                  o.status,
                  o.subtotalBdt,
                  o.discountBdt,
                  o.deliveryFeeBdt,
                  o.totalBdt,
                  o.createdAt,
                ])
              )
            }
          >
            <span className="flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export Orders CSV
            </span>
          </button>
          <button
            type="button"
            className={BTN_OUTLINE}
            onClick={() =>
              downloadCsv(
                "melodymart-product-sales.csv",
                ["Product", "SKU", "UnitsSold", "RevenueBDT"],
                analytics.productPerformance.map((p) => [p.name, p.sku, p.qty, p.revenue])
              )
            }
          >
            <span className="flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export Product Sales CSV
            </span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h4 className="text-sm font-bold text-[#171717] mb-3">Product Sales Breakdown</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F7F4ED] text-[#777777] border-b border-[#E8E2D8]">
                <tr>
                  <th className="p-2.5">Instrument</th>
                  <th className="p-2.5">SKU</th>
                  <th className="p-2.5 text-right">Qty</th>
                  <th className="p-2.5 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F4ED]">
                {analytics.productPerformance.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-[#777777]">No sales records yet.</td>
                  </tr>
                ) : (
                  analytics.productPerformance.map((p) => (
                    <tr key={p.sku}>
                      <td className="p-2.5 font-semibold">{p.name}</td>
                      <td className="p-2.5 font-mono text-[#777777]">{p.sku}</td>
                      <td className="p-2.5 text-right">{p.qty}</td>
                      <td className="p-2.5 text-right font-bold text-[#C6A15B]">{formatBdt(p.revenue)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5">
          <h4 className="text-sm font-bold text-[#171717] mb-3">Catalog Distribution by Category</h4>
          <div className="space-y-2.5">
            {analytics.topCategories.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#242424]">{c.name}</span>
                  <span className="font-bold text-[#171717]">{c.count} items</span>
                </div>
                <div className="h-2 rounded-full bg-[#F7F4ED] overflow-hidden">
                  <div
                    className="h-full bg-[#C6A15B]"
                    style={{ width: `${Math.min(100, c.count * 12)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
