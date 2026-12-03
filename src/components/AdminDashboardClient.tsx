"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, RefreshCw, LogOut, Music2 } from "lucide-react";
import {
  ADMIN_NAV_ITEMS,
  canAccessTab,
  type AdminOrder,
  type AdminProduct,
  type AdminTabId,
  type BrandOption,
  type CategoryOption,
} from "./admin/adminTypes";
import {
  OverviewPanel,
  ReportsAnalyticsPanel,
  WishlistAnalyticsPanel,
  type AnalyticsPayload,
  type OverviewPayload,
} from "./admin/OverviewAndAnalyticsPanels";
import {
  BrandsPanel,
  CategoriesPanel,
  InventoryPanel,
  ProductsPanel,
  type InventoryResponse,
} from "./admin/CatalogPanels";
import {
  CouponsPanel,
  CustomersPanel,
  OrdersPanel,
  PaymentsPanel,
  ReturnsPanel,
  ShippingZonesPanel,
  type CouponRow,
  type CustomerRow,
  type GatewayStatusRow,
  type PaymentRow,
  type ReturnRow,
  type ShippingZoneRow,
} from "./admin/SalesPanels";
import {
  HomepagePanel,
  NotificationsAndSupportPanel,
  ReviewsPanel,
  SecurityAuditPanel,
  StaffPanel,
  StoreSettingsAndContentPanel,
  type AuditPayload,
  type BannerRow,
  type NotificationRow,
  type ReviewRow,
  type StaffRow,
  type SupportPayload,
} from "./admin/OperationsPanels";

export function AdminDashboardClient({
  categories,
  brands,
  userRole = "ADMIN",
  userName = "Administrator",
  userEmail = "",
}: {
  categories: CategoryOption[];
  brands: BrandOption[];
  userRole?: string;
  userName?: string;
  userEmail?: string;
}) {
  const router = useRouter();
  const allowedTabs = ADMIN_NAV_ITEMS.filter((item) => canAccessTab(userRole, item.allowedRoles));
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);

  // Date filter for Overview
  const [range, setRange] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Module Data States
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categoriesList, setCategoriesList] = useState<[]>([]);
  const [brandsList, setBrandsList] = useState<[]>([]);
  const [inventory, setInventory] = useState<InventoryResponse | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [paymentsData, setPaymentsData] = useState<{ payments: PaymentRow[]; gateways: GatewayStatusRow[] }>({
    payments: [],
    gateways: [],
  });
  const [shippingZones, setShippingZones] = useState<ShippingZoneRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [returnsList, setReturnsList] = useState<ReturnRow[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [support, setSupport] = useState<SupportPayload | null>(null);
  const [staffList, setStaffList] = useState<StaffRow[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [audit, setAudit] = useState<AuditPayload | null>(null);

  const notify = useCallback((msg: string, err?: boolean) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadTabData = useCallback(
    async (tab: AdminTabId) => {
      try {
        if (tab === "overview") {
          const qs = new URLSearchParams({ range });
          if (range === "custom" && fromDate) qs.set("from", fromDate);
          if (range === "custom" && toDate) qs.set("to", toDate);
          const r = await fetch(`/api/admin/overview?${qs.toString()}`);
          if (r.ok) setOverview(await r.json());
        } else if (tab === "products") {
          const r = await fetch("/api/admin/products");
          if (r.ok) setProducts((await r.json()).products || []);
        } else if (tab === "categories") {
          const r = await fetch("/api/admin/categories");
          if (r.ok) setCategoriesList((await r.json()).categories || []);
        } else if (tab === "brands") {
          const r = await fetch("/api/admin/brands");
          if (r.ok) setBrandsList((await r.json()).brands || []);
        } else if (tab === "inventory") {
          const r = await fetch("/api/admin/inventory");
          if (r.ok) setInventory(await r.json());
        } else if (tab === "orders") {
          const r = await fetch("/api/admin/orders");
          if (r.ok) setOrders((await r.json()).orders || []);
        } else if (tab === "customers") {
          const r = await fetch("/api/admin/customers");
          if (r.ok) setCustomers((await r.json()).customers || []);
        } else if (tab === "payments") {
          const r = await fetch("/api/admin/payments");
          if (r.ok) setPaymentsData(await r.json());
        } else if (tab === "shipping") {
          const r = await fetch("/api/admin/shipping");
          if (r.ok) setShippingZones((await r.json()).zones || []);
        } else if (tab === "coupons") {
          const r = await fetch("/api/admin/coupons");
          if (r.ok) setCoupons((await r.json()).coupons || []);
        } else if (tab === "reviews") {
          const r = await fetch("/api/admin/reviews");
          if (r.ok) setReviews((await r.json()).reviews || []);
        } else if (tab === "returns") {
          const r = await fetch("/api/admin/returns");
          if (r.ok) setReturnsList((await r.json()).returns || []);
        } else if (tab === "wishlist" || tab === "reports") {
          const r = await fetch("/api/admin/analytics");
          if (r.ok) setAnalytics(await r.json());
        } else if (tab === "homepage") {
          const r = await fetch("/api/admin/banners");
          if (r.ok) setBanners((await r.json()).banners || []);
        } else if (tab === "notifications") {
          const [rn, rs] = await Promise.all([fetch("/api/admin/notifications"), fetch("/api/admin/support")]);
          if (rn.ok) setNotifications((await rn.json()).notifications || []);
          if (rs.ok) setSupport(await rs.json());
        } else if (tab === "staff") {
          const r = await fetch("/api/admin/staff");
          if (r.ok) setStaffList((await r.json()).staff || []);
        } else if (tab === "content" || tab === "settings") {
          const r = await fetch("/api/admin/content");
          if (r.ok) setSettings((await r.json()).settings || {});
        } else if (tab === "security") {
          const r = await fetch("/api/admin/audit");
          if (r.ok) setAudit(await r.json());
        }
      } catch (e) {
        console.error("Failed loading admin module:", e);
      }
    },
    [range, fromDate, toDate]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadTabData(activeTab);
    });
    return () => {
      active = false;
    };
  }, [activeTab, loadTabData]);

  async function saveSettings(next: Record<string, string>) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: next }),
    });
    if (!res.ok) return notify("Failed to save settings", true);
    setSettings(next);
    notify("Store configuration saved.");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const currentTabInfo = ADMIN_NAV_ITEMS.find((i) => i.id === activeTab);
  const groups: ("Core" | "Catalog" | "Sales" | "Engagement" | "System")[] = [
    "Core",
    "Catalog",
    "Sales",
    "Engagement",
    "System",
  ];

  return (
    <div className="min-h-screen bg-[#F7F4ED] flex flex-col lg:flex-row">
      {/* Dark Obsidian Vertical Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "fixed inset-0 z-40 flex" : "hidden lg:flex"
        } lg:w-64 bg-[#0B0B0B] text-white flex-col shrink-0 border-r border-[#242424]`}
      >
        <div className="p-5 border-b border-[#242424] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#171717] border border-[#C6A15B]/50 flex items-center justify-center">
              <Music2 className="w-4 h-4 text-[#C6A15B]" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-[#C6A15B] block leading-tight">MelodyMart</span>
              <span className="text-[10px] text-[#777777] tracking-wider uppercase">Admin Console</span>
            </div>
          </Link>
          <button type="button" onClick={() => setMobileNavOpen(false)} className="lg:hidden text-[#777777]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          {groups.map((grp) => {
            const items = allowedTabs.filter((i) => i.group === grp);
            if (items.length === 0) return null;
            return (
              <div key={grp}>
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">{grp}</p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const active = activeTab === item.id;
                    const badge =
                      item.id === "notifications" && overview?.metrics?.unreadNotifications
                        ? overview.metrics.unreadNotifications
                        : 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                          active
                            ? "bg-[#C6A15B] text-[#0B0B0B] font-bold"
                            : "text-neutral-300 hover:bg-[#171717] hover:text-[#D6AE69]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px]">
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#242424] bg-[#171717] text-xs space-y-2">
          <div>
            <p className="font-bold text-white truncate">{userName}</p>
            <p className="text-[11px] text-[#C6A15B] font-mono">{userRole}</p>
            {userEmail && <p className="text-[10px] text-[#777777] truncate">{userEmail}</p>}
          </div>
          <div className="flex gap-2">
            <Link href="/" className="flex-1 text-center py-1.5 rounded bg-[#0B0B0B] border border-[#242424] text-neutral-300 hover:text-white text-[11px]">
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded bg-[#0B0B0B] border border-[#242424] text-rose-400 hover:text-rose-300 text-[11px] flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area on Warm Ivory */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E8E2D8] px-5 py-3.5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#171717] text-[#C6A15B]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#171717]">{currentTabInfo?.label || "Admin Console"}</h1>
              <p className="text-xs text-[#777777]">MelodyMart Bangladesh &bull; Live Database Operations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {toast && (
              <span
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  toast.err ? "bg-rose-100 text-rose-800" : "bg-[#171717] text-[#C6A15B]"
                }`}
              >
                {toast.msg}
              </span>
            )}
            <button
              type="button"
              onClick={() => loadTabData(activeTab)}
              className="p-2 rounded-lg border border-[#E8E2D8] bg-[#F7F4ED] hover:bg-[#E8E2D8] text-[#242424]"
              title="Refresh Module"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="p-5 flex-1">
          {activeTab === "overview" && (
            <OverviewPanel
              overview={overview}
              range={range}
              fromDate={fromDate}
              toDate={toDate}
              onRangeChange={(r) => setRange(r)}
              onCustomDates={(f, t) => {
                setFromDate(f);
                setToDate(t);
              }}
            />
          )}
          {activeTab === "products" && (
            <ProductsPanel
              products={products}
              categories={categories}
              brands={brands}
              onReload={() => loadTabData("products")}
              notify={notify}
            />
          )}
          {activeTab === "categories" && (
            <CategoriesPanel
              categoriesList={categoriesList}
              onReload={() => loadTabData("categories")}
              notify={notify}
            />
          )}
          {activeTab === "brands" && (
            <BrandsPanel brandsList={brandsList} onReload={() => loadTabData("brands")} notify={notify} />
          )}
          {activeTab === "inventory" && (
            <InventoryPanel inventory={inventory} onReload={() => loadTabData("inventory")} notify={notify} />
          )}
          {activeTab === "orders" && (
            <OrdersPanel orders={orders} onReload={() => loadTabData("orders")} notify={notify} />
          )}
          {activeTab === "customers" && (
            <CustomersPanel customers={customers} onReload={() => loadTabData("customers")} notify={notify} />
          )}
          {activeTab === "payments" && (
            <PaymentsPanel payments={paymentsData.payments} gateways={paymentsData.gateways} />
          )}
          {activeTab === "shipping" && (
            <ShippingZonesPanel
              zones={shippingZones}
              onReload={() => loadTabData("shipping")}
              notify={notify}
            />
          )}
          {activeTab === "coupons" && (
            <CouponsPanel coupons={coupons} onReload={() => loadTabData("coupons")} notify={notify} />
          )}
          {activeTab === "reviews" && (
            <ReviewsPanel reviews={reviews} onReload={() => loadTabData("reviews")} notify={notify} />
          )}
          {activeTab === "returns" && (
            <ReturnsPanel returnsList={returnsList} onReload={() => loadTabData("returns")} notify={notify} />
          )}
          {activeTab === "wishlist" && <WishlistAnalyticsPanel analytics={analytics} />}
          {activeTab === "homepage" && (
            <HomepagePanel banners={banners} onReload={() => loadTabData("homepage")} notify={notify} />
          )}
          {activeTab === "reports" && <ReportsAnalyticsPanel analytics={analytics} />}
          {activeTab === "notifications" && (
            <NotificationsAndSupportPanel
              notifications={notifications}
              support={support}
              onReload={() => loadTabData("notifications")}
              notify={notify}
            />
          )}
          {activeTab === "staff" && (
            <StaffPanel staffList={staffList} onReload={() => loadTabData("staff")} notify={notify} />
          )}
          {(activeTab === "content" || activeTab === "settings") && (
            <StoreSettingsAndContentPanel
              key={`${activeTab}-${Object.keys(settings).length}`}
              mode={activeTab}
              settings={settings}
              onSave={saveSettings}
            />
          )}
          {activeTab === "security" && <SecurityAuditPanel audit={audit} />}
        </main>
      </div>
    </div>
  );
}
