"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tag,
  MessageSquare,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  X,
} from "lucide-react";
import { formatBdt, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { useStore } from "./StoreProvider";

type AdminTab = "overview" | "products" | "orders" | "customers" | "promotions" | "reviews";

interface OverviewData {
  metrics: {
    totalSalesBdt: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    totalCustomers: number;
  };
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    totalBdt: number;
    status: string;
    createdAt: string;
  }[];
  lowStockProducts: { id: string; name: string; sku: string; stock: number }[];
}

interface AdminProduct {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  sku: string;
  modelNumber: string;
  instrumentType: string;
  brandId: string;
  categoryId: string;
  priceBdt: number;
  originalPriceBdt: number | null;
  stock: number;
  description: string;
  specsJson: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isOffer: boolean;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  images: { url: string }[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  district: string;
  cityArea: string;
  status: string;
  totalBdt: number;
  cancellationReason: string | null;
  refundStatus: string | null;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; totalPriceBdt: number }[];
  payments: { method: string; status: string }[];
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  orders: { id: string; orderNumber: string; totalBdt: number; status: string }[];
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrderBdt: number;
  isActive: boolean;
}

interface AdminBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLink: string;
  theme: string;
  isActive: boolean;
}

interface AdminReview {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  isDemo: boolean;
  status: string;
  product: { name: string; slug: string };
}

export function AdminDashboardClient({
  categories,
  brands,
}: {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}) {
  const { notify } = useStore();
  const [tab, setTab] = useState<AdminTab>("overview");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [catList, setCatList] = useState(categories);
  const [brandList, setBrandList] = useState(brands);

  // Add/Edit Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pModel, setPModel] = useState("");
  const [pType, setPType] = useState("Acoustic Guitar");
  const [pBrandId, setPBrandId] = useState(brands[0]?.id || "");
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || "");
  const [pPrice, setPPrice] = useState("");
  const [pOrigPrice, setPOrigPrice] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pDesc, setPDesc] = useState("");
  const [pImageUrl, setPImageUrl] = useState("/images/products/acoustic-guitar.jpg");
  const [pSpecsText, setPSpecsText] = useState("Body: Spruce\nFinish: Natural");

  // Quick category/brand/coupon forms
  const [newCatName, setNewCatName] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [cValue, setCValue] = useState("10");
  const [cMin, setCMin] = useState("3000");

  const loadTabData = useCallback(async (target: AdminTab) => {
    if (target === "overview") {
      const r = await fetch("/api/admin/overview");
      if (r.ok) setOverview(await r.json());
    } else if (target === "products") {
      const [rp, rc, rb] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/brands"),
      ]);
      if (rp.ok) setProducts((await rp.json()).products || []);
      if (rc.ok) setCatList((await rc.json()).categories || []);
      if (rb.ok) setBrandList((await rb.json()).brands || []);
    } else if (target === "orders") {
      const r = await fetch("/api/admin/orders");
      if (r.ok) setOrders((await r.json()).orders || []);
    } else if (target === "customers") {
      const r = await fetch("/api/admin/customers");
      if (r.ok) setCustomers((await r.json()).customers || []);
    } else if (target === "promotions") {
      const [rc, rb] = await Promise.all([
        fetch("/api/admin/coupons"),
        fetch("/api/admin/banners"),
      ]);
      if (rc.ok) setCoupons((await rc.json()).coupons || []);
      if (rb.ok) setBanners((await rb.json()).banners || []);
    } else if (target === "reviews") {
      const r = await fetch("/api/admin/reviews");
      if (r.ok) setReviews((await r.json()).reviews || []);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadTabData(tab);
    });
  }, [tab, loadTabData]);

  function openNewProduct() {
    setEditingId(null);
    setPName("");
    setPSku("");
    setPModel("");
    setPType("Acoustic Guitar");
    setPBrandId(brandList[0]?.id || "");
    setPCategoryId(catList[0]?.id || "");
    setPPrice("");
    setPOrigPrice("");
    setPStock("10");
    setPDesc("");
    setPImageUrl("/images/products/acoustic-guitar.jpg");
    setPSpecsText("Body: Spruce\nFinish: Natural");
    setShowProductForm(true);
  }

  function openEditProduct(prod: AdminProduct) {
    setEditingId(prod.id);
    setPName(prod.name);
    setPSku(prod.sku);
    setPModel(prod.modelNumber);
    setPType(prod.instrumentType);
    setPBrandId(prod.brandId);
    setPCategoryId(prod.categoryId);
    setPPrice(String(prod.priceBdt));
    setPOrigPrice(prod.originalPriceBdt ? String(prod.originalPriceBdt) : "");
    setPStock(String(prod.stock));
    setPDesc(prod.description);
    setPImageUrl(prod.images[0]?.url || "/images/products/acoustic-guitar.jpg");
    try {
      const parsed = JSON.parse(prod.specsJson) as { label: string; value: string }[];
      setPSpecsText(parsed.map((s) => `${s.label}: ${s.value}`).join("\n"));
    } catch {
      setPSpecsText("");
    }
    setShowProductForm(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Upload failed.", "error");
    } else {
      setPImageUrl(data.url);
      notify("Image uploaded!");
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const specs = pSpecsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split(":");
        return { label: label.trim(), value: rest.join(":").trim() || "Standard" };
      });

    const payload = {
      name: pName,
      sku: pSku,
      modelNumber: pModel,
      instrumentType: pType,
      brandId: pBrandId,
      categoryId: pCategoryId,
      priceBdt: Number(pPrice),
      originalPriceBdt: pOrigPrice ? Number(pOrigPrice) : null,
      stock: Number(pStock),
      description: pDesc,
      imageUrls: [pImageUrl],
      specsJson: JSON.stringify(specs),
    };

    const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save product.", "error");
      return;
    }
    setShowProductForm(false);
    notify(editingId ? "Product updated!" : "Product created!");
    loadTabData("products");
  }

  async function handleDeleteProduct(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify("Product deleted.", "info");
    }
  }

  async function handleUpdateOrderStatus(orderId: string, status: string) {
    const body: Record<string, string> = { status };
    if (status === "CANCELLED") {
      body.cancellationReason = "Cancelled by administrator";
      body.refundStatus = "Pending review";
    }
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      notify(`Order status updated to ${ORDER_STATUS_LABELS[status]}.`);
      loadTabData("orders");
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName }),
    });
    if (res.ok) {
      setNewCatName("");
      notify("Category added!");
      loadTabData("products");
    }
  }

  async function handleAddBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBrandName }),
    });
    if (res.ok) {
      setNewBrandName("");
      notify("Brand added!");
      loadTabData("products");
    }
  }

  async function handleAddCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cCode,
        discountType: cType,
        discountValue: Number(cValue),
        minOrderBdt: Number(cMin),
        description: `${cType === "PERCENT" ? `${cValue}%` : `৳${cValue}`} discount`,
      }),
    });
    if (res.ok) {
      setCCode("");
      notify("Coupon created!");
      loadTabData("promotions");
    } else {
      notify("Could not create coupon.", "error");
    }
  }

  async function handleToggleCoupon(id: string, isActive: boolean) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    loadTabData("promotions");
  }

  async function handleToggleBanner(id: string, isActive: boolean) {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    loadTabData("promotions");
  }

  async function handleModerateReview(id: string, status: "APPROVED" | "REJECTED") {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    notify(`Review ${status.toLowerCase()}.`);
    loadTabData("reviews");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-[#101827] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
            Protected Admin Console
          </span>
          <h1 className="text-2xl font-extrabold mt-0.5">MelodyMart Store Management</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "products", label: "Products", icon: Package },
            { id: "orders", label: "Orders", icon: ShoppingBag },
            { id: "customers", label: "Customers", icon: Users },
            { id: "promotions", label: "Promotions", icon: Tag },
            { id: "reviews", label: "Reviews", icon: MessageSquare },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  tab === item.id
                    ? "bg-[#F5B942] text-[#101827]"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Total Sales", value: formatBdt(overview.metrics.totalSalesBdt) },
              { label: "Total Orders", value: overview.metrics.totalOrders },
              { label: "Pending Orders", value: overview.metrics.pendingOrders },
              { label: "Total Products", value: overview.metrics.totalProducts },
              { label: "Customers", value: overview.metrics.totalCustomers },
            ].map((m) => (
              <div key={m.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">{m.label}</p>
                <p className="text-2xl font-extrabold text-[#101827] mt-1">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h2 className="text-base font-extrabold text-[#101827] mb-3">Recent Orders</h2>
              <div className="divide-y divide-slate-100 text-xs">
                {overview.recentOrders.map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-[#101827]">{o.orderNumber}</span>
                      <span className="text-slate-500 ml-2">{o.customerName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#3867FF] font-semibold">
                        {ORDER_STATUS_LABELS[o.status]}
                      </span>
                      <span className="font-bold">{formatBdt(o.totalBdt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h2 className="text-base font-extrabold text-[#101827] mb-3">Low Stock Alerts (≤ 5)</h2>
              <div className="divide-y divide-slate-100 text-xs">
                {overview.lowStockProducts.length === 0 ? (
                  <p className="text-slate-500">All products well stocked.</p>
                ) : (
                  overview.lowStockProducts.map((p) => (
                    <div key={p.id} className="py-2.5 flex justify-between gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      <span className="font-bold text-amber-700 shrink-0">{p.stock} left</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products + Categories + Brands */}
      {tab === "products" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-[#101827]">
              Product Catalog ({products.length})
            </h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#101827]">
                  {editingId ? "Edit Product" : "Add New Musical Instrument"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Product Name *"
                  className="h-10 px-3 rounded-xl border border-slate-300 sm:col-span-2"
                />
                <input
                  required
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  placeholder="SKU (e.g. MM-YAM-01) *"
                  className="h-10 px-3 rounded-xl border border-slate-300 font-mono"
                />
                <input
                  required
                  value={pModel}
                  onChange={(e) => setPModel(e.target.value)}
                  placeholder="Model Number *"
                  className="h-10 px-3 rounded-xl border border-slate-300"
                />
                <input
                  required
                  value={pType}
                  onChange={(e) => setPType(e.target.value)}
                  placeholder="Instrument Type"
                  className="h-10 px-3 rounded-xl border border-slate-300"
                />
                <select
                  value={pBrandId}
                  onChange={(e) => setPBrandId(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-300 bg-white"
                >
                  {brandList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={pCategoryId}
                  onChange={(e) => setPCategoryId(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-300 bg-white"
                >
                  {catList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  min={1}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Price (BDT) *"
                  className="h-10 px-3 rounded-xl border border-slate-300"
                />
                <input
                  type="number"
                  min={0}
                  value={pOrigPrice}
                  onChange={(e) => setPOrigPrice(e.target.value)}
                  placeholder="Original Price (optional)"
                  className="h-10 px-3 rounded-xl border border-slate-300"
                />
                <input
                  required
                  type="number"
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="Stock Qty *"
                  className="h-10 px-3 rounded-xl border border-slate-300"
                />
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input
                    value={pImageUrl}
                    onChange={(e) => setPImageUrl(e.target.value)}
                    placeholder="Image URL"
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Product Description"
                  className="sm:col-span-3 p-3 rounded-xl border border-slate-300 text-xs"
                />
                <textarea
                  rows={2}
                  value={pSpecsText}
                  onChange={(e) => setPSpecsText(e.target.value)}
                  placeholder="Specs (one per line, Label: Value)"
                  className="sm:col-span-3 p-3 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#F5B942] text-[#101827] text-xs font-extrabold cursor-pointer"
              >
                {editingId ? "Update Product" : "Create Product"}
              </button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">SKU</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5 font-semibold text-[#101827]">{prod.name}</td>
                    <td className="p-3.5 font-mono text-slate-500">{prod.sku}</td>
                    <td className="p-3.5">{prod.category.name}</td>
                    <td className="p-3.5 font-bold">{formatBdt(prod.priceBdt)}</td>
                    <td className="p-3.5">{prod.stock}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(prod)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Manage Categories & Brands */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form onSubmit={handleAddCategory} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#101827]">Quick Add Category</h3>
              <div className="flex gap-2">
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                />
                <button type="submit" className="px-4 h-9 rounded-lg bg-[#101827] text-white text-xs font-bold cursor-pointer">
                  Add
                </button>
              </div>
            </form>

            <form onSubmit={handleAddBrand} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#101827]">Quick Add Brand</h3>
              <div className="flex gap-2">
                <input
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="New brand name"
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                />
                <button type="submit" className="px-4 h-9 rounded-lg bg-[#101827] text-white text-xs font-bold cursor-pointer">
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Orders */}
      {tab === "orders" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-mono font-bold text-[#101827]">{o.orderNumber}</td>
                  <td className="p-3.5">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="text-slate-400">{o.customerPhone}</p>
                  </td>
                  <td className="p-3.5">
                    {o.cityArea}, {o.district}
                  </td>
                  <td className="p-3.5">
                    {PAYMENT_METHOD_LABELS[o.payments[0]?.method || "COD"]} ({o.payments[0]?.status})
                  </td>
                  <td className="p-3.5 font-bold">{formatBdt(o.totalBdt)}</td>
                  <td className="p-3.5">
                    <select
                      value={o.status}
                      onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-300 bg-white font-semibold text-xs"
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customers */}
      {tab === "customers" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => {
                const spent = c.orders.reduce((s, o) => s + o.totalBdt, 0);
                return (
                  <tr key={c.id}>
                    <td className="p-3.5 font-semibold text-[#101827]">{c.name}</td>
                    <td className="p-3.5">{c.email}</td>
                    <td className="p-3.5">{c.phone || "—"}</td>
                    <td className="p-3.5">{c.orders.length}</td>
                    <td className="p-3.5 font-bold">{formatBdt(spent)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Promotions */}
      {tab === "promotions" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#101827]">Discount Coupons</h2>
            <form onSubmit={handleAddCoupon} className="grid grid-cols-2 gap-2 text-xs">
              <input
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                placeholder="Code (e.g. EID20)"
                className="h-9 px-3 rounded-lg border border-slate-300 uppercase font-mono"
              />
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as "PERCENT" | "FIXED")}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="PERCENT">Percent (%)</option>
                <option value="FIXED">Fixed (BDT)</option>
              </select>
              <input
                type="number"
                required
                value={cValue}
                onChange={(e) => setCValue(e.target.value)}
                placeholder="Value"
                className="h-9 px-3 rounded-lg border border-slate-300"
              />
              <input
                type="number"
                required
                value={cMin}
                onChange={(e) => setCMin(e.target.value)}
                placeholder="Min Order (BDT)"
                className="h-9 px-3 rounded-lg border border-slate-300"
              />
              <button
                type="submit"
                className="col-span-2 h-9 rounded-lg bg-[#101827] text-white font-bold cursor-pointer"
              >
                Create Coupon
              </button>
            </form>

            <div className="divide-y divide-slate-100 text-xs">
              {coupons.map((cp) => (
                <div key={cp.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-[#101827]">{cp.code}</span>
                    <span className="text-slate-500 ml-2">
                      ({cp.discountType === "PERCENT" ? `${cp.discountValue}%` : formatBdt(cp.discountValue)} off)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(cp.id, cp.isActive)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      cp.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {cp.isActive ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#101827]">Homepage Promo Banners</h2>
            <div className="divide-y divide-slate-100 text-xs">
              {banners.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#101827]">{b.title}</p>
                    <p className="text-slate-500">{b.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleBanner(b.id, b.isActive)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 cursor-pointer ${
                      b.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {b.isActive ? "Visible" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reviews Moderation */}
      {tab === "reviews" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
          <h2 className="text-base font-extrabold text-[#101827]">Review Moderation</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {reviews.map((r) => (
              <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-2xl">
                  <p className="font-bold text-[#101827]">
                    {r.authorName} on <span className="text-[#3867FF]">{r.product.name}</span> ({r.rating}★)
                  </p>
                  <p className="text-slate-600 mt-0.5">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">{r.status}</span>
                  <button
                    type="button"
                    onClick={() => handleModerateReview(r.id, "APPROVED")}
                    className="p-1.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    title="Approve"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerateReview(r.id, "REJECTED")}
                    className="p-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    title="Reject"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
