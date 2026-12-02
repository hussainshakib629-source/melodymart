"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Users,
  Tag,
  MessageSquare,
  LifeBuoy,
  Settings,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  X,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Eye,
  Star,
} from "lucide-react";
import { MelodyMartLogo } from "./MelodyMartLogo";
import { useStore } from "./StoreProvider";
import {
  calculateDiscountPercent,
  formatBdt,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";

type AdminTab =
  | "overview"
  | "products"
  | "catalog_meta"
  | "orders"
  | "customers"
  | "promotions"
  | "reviews"
  | "support"
  | "settings";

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

interface AdminCategory {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  parentId: string | null;
  isFeatured: boolean;
  parent?: { name: string } | null;
  _count?: { products: number };
}

interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  logoText: string | null;
  description: string | null;
  _count?: { products: number };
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
  warrantyInfo: string;
  deliveryInfo: string;
  searchKeywordsBn: string | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isOffer: boolean;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  images: { url: string; alt: string }[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  district: string;
  cityArea: string;
  postalCode: string | null;
  instructions: string | null;
  status: string;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  couponCode: string | null;
  cancellationReason: string | null;
  refundStatus: string | null;
  createdAt: string;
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

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  addresses: {
    id: string;
    label: string;
    addressLine: string;
    cityArea: string;
    district: string;
  }[];
  orders: {
    id: string;
    orderNumber: string;
    totalBdt: number;
    status: string;
    createdAt: string;
  }[];
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrderBdt: number;
  maxDiscountBdt: number | null;
  isActive: boolean;
}

interface AdminBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string | null;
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
  createdAt: string;
  product: { name: string; slug: string };
}

interface SupportTicket {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface SubscriberItem {
  id: string;
  email: string;
  createdAt: string;
}

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "products", label: "Products & Inventory", icon: Package },
  { id: "catalog_meta", label: "Categories & Brands", icon: Layers },
  { id: "orders", label: "Orders & Refunds", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "promotions", label: "Coupons & Banners", icon: Tag },
  { id: "reviews", label: "Customer Reviews", icon: MessageSquare },
  { id: "support", label: "Support & Subscribers", icon: LifeBuoy },
  { id: "settings", label: "Admin Settings", icon: Settings },
];

export function AdminDashboardClient({
  categories,
  brands,
}: {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}) {
  const { user, refreshAuth, logout, notify } = useStore();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [catList, setCatList] = useState<AdminCategory[]>([]);
  const [brandList, setBrandList] = useState<AdminBrand[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportTicket[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);

  // Filters & selected detail drawers
  const [productSearch, setProductSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
  const [cancelReasonDraft, setCancelReasonDraft] = useState("");
  const [refundDraft, setRefundDraft] = useState("");

  // Add/Edit Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState("");
  const [pNameBn, setPNameBn] = useState("");
  const [pSku, setPSku] = useState("");
  const [pModel, setPModel] = useState("");
  const [pType, setPType] = useState("Acoustic Guitar");
  const [pBrandId, setPBrandId] = useState(brands[0]?.id || "");
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || "");
  const [pPrice, setPPrice] = useState("");
  const [pOrigPrice, setPOrigPrice] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pDesc, setPDesc] = useState("");
  const [pKeywordsBn, setPKeywordsBn] = useState("");
  const [pWarranty, setPWarranty] = useState("1 Year Brand / Store Service Warranty");
  const [pDelivery, setPDelivery] = useState("2–4 business days across Bangladesh");
  const [pImages, setPImages] = useState<string[]>(["/images/products/acoustic-guitar.jpg"]);
  const [pNewImageInput, setPNewImageInput] = useState("");
  const [pSpecsText, setPSpecsText] = useState("Body Shape: Dreadnought\nTop Wood: Spruce\nFinish: Natural");
  const [pFeatured, setPFeatured] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pNewArrival, setPNewArrival] = useState(true);
  const [pOffer, setPOffer] = useState(false);

  // Category & Brand forms
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameBn, setNewCatNameBn] = useState("");
  const [newCatParent, setNewCatParent] = useState("");
  const [newCatFeatured, setNewCatFeatured] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDesc, setNewBrandDesc] = useState("");

  // Coupons & Banners forms
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [cValue, setCValue] = useState("10");
  const [cMin, setCMin] = useState("3000");
  const [cMax, setCMax] = useState("2000");
  const [bTitle, setBTitle] = useState("");
  const [bSub, setBSub] = useState("");
  const [bLink, setBLink] = useState("/shop?offer=true");
  const [bTheme, setBTheme] = useState("navy");

  // Admin Account Settings form
  const [admName, setAdmName] = useState("");
  const [admEmail, setAdmEmail] = useState("");
  const [admPhone, setAdmPhone] = useState("");
  const [admCurrPass, setAdmCurrPass] = useState("");
  const [admNewPass, setAdmNewPass] = useState("");

  const loadTabData = useCallback(async (target: AdminTab) => {
    if (target === "overview") {
      const r = await fetch("/api/admin/overview");
      if (r.ok) setOverview(await r.json());
    } else if (target === "products" || target === "catalog_meta") {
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
    } else if (target === "support") {
      const r = await fetch("/api/admin/support");
      if (r.ok) {
        const d = await r.json();
        setSupportMessages(d.messages || []);
        setSubscribers(d.subscribers || []);
      }
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadTabData(tab);
      if (user) {
        setAdmName((prev) => prev || user.name);
        setAdmEmail((prev) => prev || user.email);
        setAdmPhone((prev) => prev || user.phone || "");
      }
    });
  }, [tab, loadTabData, user]);

  function openNewProduct() {
    setEditingId(null);
    setPName("");
    setPNameBn("");
    setPSku("");
    setPModel("");
    setPType("Acoustic Guitar");
    setPBrandId(brandList[0]?.id || brands[0]?.id || "");
    setPCategoryId(catList[0]?.id || categories[0]?.id || "");
    setPPrice("");
    setPOrigPrice("");
    setPStock("10");
    setPDesc("");
    setPKeywordsBn("");
    setPWarranty("1 Year Brand / Store Service Warranty");
    setPDelivery("2–4 business days across Bangladesh");
    setPImages(["/images/products/acoustic-guitar.jpg"]);
    setPSpecsText("Body Shape: Dreadnought\nTop Wood: Spruce\nFinish: Natural");
    setPFeatured(false);
    setPBestSeller(false);
    setPNewArrival(true);
    setPOffer(false);
    setShowProductForm(true);
  }

  function openEditProduct(prod: AdminProduct) {
    setEditingId(prod.id);
    setPName(prod.name);
    setPNameBn(prod.nameBn || "");
    setPSku(prod.sku);
    setPModel(prod.modelNumber);
    setPType(prod.instrumentType);
    setPBrandId(prod.brandId);
    setPCategoryId(prod.categoryId);
    setPPrice(String(prod.priceBdt));
    setPOrigPrice(prod.originalPriceBdt ? String(prod.originalPriceBdt) : "");
    setPStock(String(prod.stock));
    setPDesc(prod.description);
    setPKeywordsBn(prod.searchKeywordsBn || "");
    setPWarranty(prod.warrantyInfo);
    setPDelivery(prod.deliveryInfo);
    setPImages(
      prod.images.length > 0
        ? prod.images.map((i) => i.url)
        : ["/images/products/acoustic-guitar.jpg"]
    );
    try {
      const parsed = JSON.parse(prod.specsJson) as { label: string; value: string }[];
      setPSpecsText(parsed.map((s) => `${s.label}: ${s.value}`).join("\n"));
    } catch {
      setPSpecsText("");
    }
    setPFeatured(prod.isFeatured);
    setPBestSeller(prod.isBestSeller);
    setPNewArrival(prod.isNewArrival);
    setPOffer(prod.isOffer);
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
      setPImages((prev) => [...prev, data.url]);
      notify("Image uploaded & added to gallery!");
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
      nameBn: pNameBn,
      sku: pSku,
      modelNumber: pModel,
      instrumentType: pType,
      brandId: pBrandId,
      categoryId: pCategoryId,
      priceBdt: Number(pPrice),
      originalPriceBdt: pOrigPrice ? Number(pOrigPrice) : null,
      stock: Number(pStock),
      description: pDesc,
      searchKeywordsBn: pKeywordsBn,
      warrantyInfo: pWarranty,
      deliveryInfo: pDelivery,
      imageUrls: pImages.length > 0 ? pImages : ["/images/products/acoustic-guitar.jpg"],
      specsJson: JSON.stringify(specs),
      isFeatured: pFeatured,
      isBestSeller: pBestSeller,
      isNewArrival: pNewArrival,
      isOffer: pOffer,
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

  async function handleQuickStock(prod: AdminProduct, delta: number) {
    const nextStock = Math.max(0, prod.stock + delta);
    const res = await fetch(`/api/admin/products/${prod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, stock: nextStock } : p))
      );
      notify(`Stock updated to ${nextStock}`);
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!window.confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify("Product deleted.", "info");
    }
  }

  async function handleUpdateOrder(
    orderId: string,
    updates: { status?: string; cancellationReason?: string; refundStatus?: string }
  ) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (res.ok) {
      notify("Order updated!");
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
    } else {
      notify(data.error || "Failed to update order.", "error");
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        nameBn: newCatNameBn || null,
        parentId: newCatParent || null,
        isFeatured: newCatFeatured,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewCatName("");
      setNewCatNameBn("");
      setNewCatParent("");
      setNewCatFeatured(false);
      notify("Category added!");
      loadTabData("catalog_meta");
    } else {
      notify(data.error || "Failed to add category.", "error");
    }
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Cannot delete category.", "error");
      return;
    }
    notify("Category deleted.", "info");
    loadTabData("catalog_meta");
  }

  async function handleAddBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBrandName, description: newBrandDesc }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewBrandName("");
      setNewBrandDesc("");
      notify("Brand added!");
      loadTabData("catalog_meta");
    } else {
      notify(data.error || "Failed to add brand.", "error");
    }
  }

  async function handleDeleteBrand(id: string) {
    const res = await fetch(`/api/admin/brands?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Cannot delete brand.", "error");
      return;
    }
    notify("Brand deleted.", "info");
    loadTabData("catalog_meta");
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
        maxDiscountBdt: cMax ? Number(cMax) : null,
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

  async function handleDeleteCoupon(id: string) {
    await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("Coupon deleted.", "info");
    loadTabData("promotions");
  }

  async function handleAddBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: bTitle,
        subtitle: bSub,
        ctaLink: bLink,
        theme: bTheme,
      }),
    });
    if (res.ok) {
      setBTitle("");
      setBSub("");
      notify("Banner added!");
      loadTabData("promotions");
    }
  }

  async function handleToggleBanner(id: string, isActive: boolean) {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    loadTabData("promotions");
  }

  async function handleDeleteBanner(id: string) {
    await fetch(`/api/admin/banners?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("Banner deleted.", "info");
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

  async function handleDeleteReview(id: string) {
    await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("Review deleted.", "info");
    loadTabData("reviews");
  }

  async function handleSupportStatus(id: string, status: string) {
    const res = await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      notify(`Ticket marked ${status}`);
      loadTabData("support");
    }
  }

  async function handleAdminProfileSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: admName,
        email: admEmail,
        phone: admPhone,
        ...(admCurrPass ? { currentPassword: admCurrPass } : {}),
        ...(admNewPass ? { newPassword: admNewPass } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Update failed.", "error");
      return;
    }
    setAdmCurrPass("");
    setAdmNewPass("");
    await refreshAuth();
    notify("Admin account updated in database!");
  }

  const filteredProducts = products.filter((p) => {
    const s = productSearch.trim().toLowerCase();
    if (!s) return true;
    return (
      p.name.toLowerCase().includes(s) ||
      p.sku.toLowerCase().includes(s) ||
      p.brand.name.toLowerCase().includes(s) ||
      p.category.name.toLowerCase().includes(s)
    );
  });

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter && o.status !== orderStatusFilter) return false;
    const s = orderSearch.trim().toLowerCase();
    if (!s) return true;
    return (
      o.orderNumber.toLowerCase().includes(s) ||
      o.customerName.toLowerCase().includes(s) ||
      o.customerPhone.toLowerCase().includes(s)
    );
  });

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#1C2430]">
      {/* Left Vertical Sidebar (Desktop) */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-y-0 left-0 z-50 flex" : "hidden lg:flex"
        } w-64 bg-[#101827] text-white flex-col justify-between border-r border-slate-800 shrink-0`}
      >
        <div>
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <Link href="/admin" onClick={() => setTab("overview")}>
              <MelodyMartLogo compact />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-3">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Admin Console
            </p>
            <nav className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#F5B942] text-[#101827] font-bold shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-[#3867FF] text-xs font-semibold text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#101827]">
                {SIDEBAR_ITEMS.find((i) => i.id === tab)?.label}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Connected to live Supabase PostgreSQL database
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-[#101827]">{user?.name || "Admin"}</p>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setTab("settings")}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#101827] cursor-pointer"
            >
              Credentials
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* 1. OVERVIEW */}
          {tab === "overview" && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Total Sales", value: formatBdt(overview.metrics.totalSalesBdt), accent: "border-l-[#F5B942]" },
                  { label: "Total Orders", value: overview.metrics.totalOrders, accent: "border-l-[#3867FF]" },
                  { label: "Pending Orders", value: overview.metrics.pendingOrders, accent: "border-l-amber-500" },
                  { label: "Total Products", value: overview.metrics.totalProducts, accent: "border-l-emerald-500" },
                  { label: "Registered Customers", value: overview.metrics.totalCustomers, accent: "border-l-indigo-500" },
                ].map((m) => (
                  <div
                    key={m.label}
                    className={`bg-white border border-slate-200 border-l-4 ${m.accent} rounded-xl p-4 shadow-xs`}
                  >
                    <p className="text-xs font-semibold text-slate-500">{m.label}</p>
                    <p className="text-2xl font-extrabold text-[#101827] mt-1">{m.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#101827]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab("orders")}
                      className="text-xs font-bold text-[#3867FF] hover:underline cursor-pointer"
                    >
                      Manage All Orders →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {overview.recentOrders.map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-[#101827]">{o.orderNumber}</span>
                          <span className="text-slate-500 ml-2">{o.customerName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3867FF] font-semibold">
                            {ORDER_STATUS_LABELS[o.status]}
                          </span>
                          <span className="font-bold">{formatBdt(o.totalBdt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#101827]">Low Stock Alerts (≤ 5)</h2>
                    <button
                      type="button"
                      onClick={() => setTab("products")}
                      className="text-xs font-bold text-[#3867FF] hover:underline cursor-pointer"
                    >
                      Restock →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {overview.lowStockProducts.length === 0 ? (
                      <p className="text-slate-500 py-4">All products are well stocked.</p>
                    ) : (
                      overview.lowStockProducts.map((p) => (
                        <div key={p.id} className="py-2.5 flex justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#101827]">{p.name}</p>
                            <p className="text-[11px] font-mono text-slate-400">{p.sku}</p>
                          </div>
                          <span className="font-bold text-amber-700 shrink-0">{p.stock} left</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS & INVENTORY */}
          {tab === "products" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by name, SKU, brand..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={openNewProduct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Complete Vertical Add/Edit Product Form */}
              {showProductForm && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#101827]">
                        {editingId ? "Edit Instrument Listing" : "Add New Musical Instrument"}
                      </h2>
                      <p className="text-xs text-slate-500">
                        All fields sync directly with your live Supabase database and storefront.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">Product Name (English) *</label>
                      <input
                        required
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="e.g. Yamaha F310 Acoustic Guitar"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Product Name (বাংলা - Optional)</label>
                      <input
                        value={pNameBn}
                        onChange={(e) => setPNameBn(e.target.value)}
                        placeholder="ইয়ামাহা F310 অ্যাকোস্টিক গিটার"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">SKU (Unique) *</label>
                      <input
                        required
                        value={pSku}
                        onChange={(e) => setPSku(e.target.value.toUpperCase())}
                        placeholder="MM-YAM-F310"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 font-mono text-sm uppercase"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Model Number *</label>
                      <input
                        required
                        value={pModel}
                        onChange={(e) => setPModel(e.target.value)}
                        placeholder="F310-NAT"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Instrument Type *</label>
                      <input
                        required
                        value={pType}
                        onChange={(e) => setPType(e.target.value)}
                        placeholder="Acoustic Guitar"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Brand *</label>
                      <select
                        value={pBrandId}
                        onChange={(e) => setPBrandId(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm"
                      >
                        {brandList.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category *</label>
                      <select
                        value={pCategoryId}
                        onChange={(e) => setPCategoryId(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm"
                      >
                        {catList.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.parent ? `${c.parent.name} → ` : ""}
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Stock Quantity *</label>
                      <input
                        required
                        type="number"
                        min={0}
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Selling Price (৳ BDT) *</label>
                      <input
                        required
                        type="number"
                        min={1}
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        placeholder="16900"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Original Price Before Discount (৳ BDT)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pOrigPrice}
                        onChange={(e) => setPOrigPrice(e.target.value)}
                        placeholder="19900 (leave empty if no discount)"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      {pPrice && pOrigPrice && Number(pOrigPrice) > Number(pPrice) ? (
                        <span className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 font-bold">
                          Auto Discount: -{calculateDiscountPercent(Number(pPrice), Number(pOrigPrice))}%
                        </span>
                      ) : (
                        <span className="text-slate-400">No discount badge</span>
                      )}
                    </div>

                    {/* Product Images Gallery Manager */}
                    <div className="md:col-span-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="font-bold text-slate-700">Product Image Gallery</label>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Image File</span>
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {pImages.map((url, idx) => (
                          <div
                            key={`${url}-${idx}`}
                            className="relative w-20 h-20 rounded-xl border border-slate-300 bg-white p-1.5 flex items-center justify-center"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt="Preview" className="max-w-full max-h-full object-contain" />
                            <button
                              type="button"
                              onClick={() => setPImages((prev) => prev.filter((_, i) => i !== idx))}
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center cursor-pointer"
                              aria-label="Remove image"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          value={pNewImageInput}
                          onChange={(e) => setPNewImageInput(e.target.value)}
                          placeholder="Or paste an image URL (e.g. /images/products/electric-guitar.jpg)"
                          className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (pNewImageInput.trim()) {
                              setPImages((prev) => [...prev, pNewImageInput.trim()]);
                              setPNewImageInput("");
                            }
                          }}
                          className="px-4 h-9 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-xs cursor-pointer"
                        >
                          Add URL
                        </button>
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block font-bold text-slate-700 mb-1">Full Description *</label>
                      <textarea
                        rows={3}
                        required
                        value={pDesc}
                        onChange={(e) => setPDesc(e.target.value)}
                        placeholder="Describe tonewood, features, and ideal musicians..."
                        className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Technical Specifications (one per line: Label: Value)
                      </label>
                      <textarea
                        rows={3}
                        value={pSpecsText}
                        onChange={(e) => setPSpecsText(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Bengali Search Keywords</label>
                        <input
                          value={pKeywordsBn}
                          onChange={(e) => setPKeywordsBn(e.target.value)}
                          placeholder="গিটার অ্যাকোস্টিক"
                          className="w-full h-9 px-3 rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Warranty Info</label>
                        <input
                          value={pWarranty}
                          onChange={(e) => setPWarranty(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Delivery Info</label>
                        <input
                          value={pDelivery}
                          onChange={(e) => setPDelivery(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>

                    {/* Storefront Visibility Flags */}
                    <div className="md:col-span-3 flex flex-wrap gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="font-bold text-slate-700">Homepage Sections:</span>
                      {[
                        { label: "Featured Product", val: pFeatured, set: setPFeatured },
                        { label: "Best Seller", val: pBestSeller, set: setPBestSeller },
                        { label: "New Arrival", val: pNewArrival, set: setPNewArrival },
                        { label: "Special Offer", val: pOffer, set: setPOffer },
                      ].map((flag) => (
                        <label key={flag.label} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={flag.val}
                            onChange={(e) => flag.set(e.target.checked)}
                          />
                          <span className="font-semibold">{flag.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#eab035] text-[#101827] text-xs font-extrabold cursor-pointer"
                    >
                      {editingId ? "Save Product Changes" : "Publish Product"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Products Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Instrument</th>
                      <th className="p-3.5">SKU / Brand</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Price (BDT)</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Tags</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/60">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={prod.images[0]?.url || "/images/products/acoustic-guitar.jpg"}
                              alt={prod.name}
                              className="w-10 h-10 object-contain rounded-lg border border-slate-200 bg-white shrink-0"
                            />
                            <div>
                              <p className="font-bold text-[#101827]">{prod.name}</p>
                              <p className="text-[11px] text-slate-400">Model: {prod.modelNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <p className="font-mono font-semibold">{prod.sku}</p>
                          <p className="text-slate-500">{prod.brand.name}</p>
                        </td>
                        <td className="p-3.5">{prod.category.name}</td>
                        <td className="p-3.5">
                          <p className="font-extrabold text-[#101827]">{formatBdt(prod.priceBdt)}</p>
                          {prod.originalPriceBdt && (
                            <p className="text-[11px] text-slate-400 line-through">
                              {formatBdt(prod.originalPriceBdt)}
                            </p>
                          )}
                        </td>
                        <td className="p-3.5">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickStock(prod, -1)}
                              className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span
                              className={`min-w-[26px] text-center font-bold ${
                                prod.stock <= 5 ? "text-amber-700" : "text-emerald-700"
                              }`}
                            >
                              {prod.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStock(prod, 1)}
                              className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="flex flex-wrap gap-1">
                            {prod.isFeatured && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                Featured
                              </span>
                            )}
                            {prod.isBestSeller && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                                Best
                              </span>
                            )}
                            {prod.isNewArrival && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                New
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <Link
                            href={`/products/${prod.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold"
                          >
                            <Eye className="w-3 h-3" />
                          </Link>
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
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. CATEGORIES & BRANDS */}
          {tab === "catalog_meta" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Categories Panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <h2 className="text-base font-extrabold text-[#101827]">
                  Categories ({catList.length})
                </h2>
                <form onSubmit={handleAddCategory} className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <input
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category Name *"
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    value={newCatNameBn}
                    onChange={(e) => setNewCatNameBn(e.target.value)}
                    placeholder="Bengali Name (optional)"
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <select
                    value={newCatParent}
                    onChange={(e) => setNewCatParent(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">Top-Level Category</option>
                    {catList
                      .filter((c) => !c.parentId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          Under: {c.name}
                        </option>
                      ))}
                  </select>
                  <label className="flex items-center gap-2 px-2">
                    <input
                      type="checkbox"
                      checked={newCatFeatured}
                      onChange={(e) => setNewCatFeatured(e.target.checked)}
                    />
                    <span className="font-semibold">Featured on Home</span>
                  </label>
                  <button
                    type="submit"
                    className="col-span-2 h-9 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer"
                  >
                    Add Category
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                  {catList.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#101827]">
                          {c.parent ? `${c.parent.name} → ` : ""}
                          {c.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {c._count?.products || 0} products {c.isFeatured ? "• Featured" : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(c.id)}
                        className="p-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        title="Delete empty category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Brands Panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <h2 className="text-base font-extrabold text-[#101827]">
                  Brands ({brandList.length})
                </h2>
                <form onSubmit={handleAddBrand} className="space-y-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <input
                    required
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="Brand Name *"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    value={newBrandDesc}
                    onChange={(e) => setNewBrandDesc(e.target.value)}
                    placeholder="Short Description (optional)"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer"
                  >
                    Add Brand
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                  {brandList.map((b) => (
                    <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#101827]">{b.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {b._count?.products || 0} products
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBrand(b.id)}
                        className="p-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        title="Delete empty brand"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. ORDERS & REFUNDS */}
          {tab === "orders" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, customer, phone..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                >
                  <option value="">All Order Statuses</option>
                  {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="p-3.5">Order ID</th>
                        <th className="p-3.5">Customer</th>
                        <th className="p-3.5">Payment</th>
                        <th className="p-3.5">Total</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((o) => (
                        <tr
                          key={o.id}
                          className={`hover:bg-slate-50 ${
                            selectedOrder?.id === o.id ? "bg-blue-50/50" : ""
                          }`}
                        >
                          <td className="p-3.5 font-mono font-bold text-[#101827]">
                            {o.orderNumber}
                          </td>
                          <td className="p-3.5">
                            <p className="font-semibold">{o.customerName}</p>
                            <p className="text-slate-400">{o.customerPhone}</p>
                          </td>
                          <td className="p-3.5">
                            {PAYMENT_METHOD_LABELS[o.payments[0]?.method || "COD"]}
                            <p className="text-[11px] text-slate-400">{o.payments[0]?.status}</p>
                          </td>
                          <td className="p-3.5 font-bold">{formatBdt(o.totalBdt)}</td>
                          <td className="p-3.5">
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateOrder(o.id, { status: e.target.value })}
                              className="h-8 px-2 rounded-lg border border-slate-300 bg-white font-semibold text-xs"
                            >
                              {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(o);
                                setCancelReasonDraft(o.cancellationReason || "");
                                setRefundDraft(o.refundStatus || "");
                              }}
                              className="px-2.5 py-1 rounded bg-[#101827] text-white font-semibold cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Full Order Detail Panel */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                  {selectedOrder ? (
                    <>
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <div>
                          <p className="text-[11px] text-slate-400">Order Details</p>
                          <h3 className="font-mono font-extrabold text-base text-[#101827]">
                            {selectedOrder.orderNumber}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(null)}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <p className="font-bold text-[#101827]">{selectedOrder.customerName}</p>
                        <p>{selectedOrder.customerPhone} • {selectedOrder.customerEmail}</p>
                        <p className="text-slate-600">
                          {selectedOrder.deliveryAddress}, {selectedOrder.cityArea},{" "}
                          {selectedOrder.district} {selectedOrder.postalCode || ""}
                        </p>
                        {selectedOrder.instructions && (
                          <p className="text-amber-800 pt-1">Note: {selectedOrder.instructions}</p>
                        )}
                      </div>

                      <div className="divide-y divide-slate-100 text-xs">
                        {selectedOrder.items.map((it) => (
                          <div key={it.id} className="py-2 flex justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#101827]">{it.productName}</p>
                              <p className="text-slate-400">
                                {it.sku} × {it.quantity}
                              </p>
                            </div>
                            <span className="font-bold">{formatBdt(it.totalPriceBdt)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-slate-200 pt-3 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span>{formatBdt(selectedOrder.subtotalBdt)}</span>
                        </div>
                        {selectedOrder.discountBdt > 0 && (
                          <div className="flex justify-between text-emerald-700">
                            <span>Discount ({selectedOrder.couponCode})</span>
                            <span>-{formatBdt(selectedOrder.discountBdt)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Delivery Fee</span>
                          <span>{formatBdt(selectedOrder.deliveryFeeBdt)}</span>
                        </div>
                        <div className="flex justify-between font-extrabold text-sm pt-1">
                          <span>Total</span>
                          <span>{formatBdt(selectedOrder.totalBdt)}</span>
                        </div>
                      </div>

                      {/* Cancellation & Refund Management */}
                      <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
                        <p className="font-bold text-[#101827]">Cancellation &amp; Refund Notes</p>
                        <input
                          value={cancelReasonDraft}
                          onChange={(e) => setCancelReasonDraft(e.target.value)}
                          placeholder="Cancellation reason (if cancelled)"
                          className="w-full h-9 px-3 rounded-lg border border-slate-300"
                        />
                        <input
                          value={refundDraft}
                          onChange={(e) => setRefundDraft(e.target.value)}
                          placeholder="Refund status (e.g. Refunded via bKash)"
                          className="w-full h-9 px-3 rounded-lg border border-slate-300"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateOrder(selectedOrder.id, {
                              cancellationReason: cancelReasonDraft,
                              refundStatus: refundDraft,
                            })
                          }
                          className="w-full h-9 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer"
                        >
                          Save Order Notes
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 py-10 text-center">
                      Click <strong>Inspect</strong> on any order to see full customer address, items, and cancellation/refund controls.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS */}
          {tab === "customers" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Email / Phone</th>
                      <th className="p-3.5">Orders</th>
                      <th className="p-3.5">Total Spent</th>
                      <th className="p-3.5 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => {
                      const spent = c.orders.reduce((s, o) => s + o.totalBdt, 0);
                      return (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="p-3.5 font-bold text-[#101827]">{c.name}</td>
                          <td className="p-3.5">
                            <p>{c.email}</p>
                            <p className="text-slate-400">{c.phone || "No phone"}</p>
                          </td>
                          <td className="p-3.5">{c.orders.length}</td>
                          <td className="p-3.5 font-bold">{formatBdt(spent)}</td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedCustomer(c)}
                              className="px-2.5 py-1 rounded bg-[#101827] text-white font-semibold cursor-pointer"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
                {selectedCustomer ? (
                  <>
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <h3 className="font-extrabold text-sm text-[#101827]">
                        {selectedCustomer.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(null)}
                        className="text-slate-400 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <p className="font-bold text-slate-600 mb-1">Saved Addresses</p>
                      {selectedCustomer.addresses.length === 0 ? (
                        <p className="text-slate-400">None saved</p>
                      ) : (
                        selectedCustomer.addresses.map((a) => (
                          <p key={a.id} className="text-slate-600 mb-1">
                            • <strong>{a.label}:</strong> {a.addressLine}, {a.cityArea}, {a.district}
                          </p>
                        ))
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-600 mb-1">Order History</p>
                      {selectedCustomer.orders.length === 0 ? (
                        <p className="text-slate-400">No orders placed yet.</p>
                      ) : (
                        selectedCustomer.orders.map((o) => (
                          <div key={o.id} className="py-1.5 flex justify-between border-b border-slate-100">
                            <span className="font-mono font-bold">{o.orderNumber}</span>
                            <span>{ORDER_STATUS_LABELS[o.status]}</span>
                            <span className="font-bold">{formatBdt(o.totalBdt)}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-slate-500 text-center py-8">
                    Select a customer to view saved addresses and order history.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 6. COUPONS & BANNERS */}
          {tab === "promotions" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-base font-extrabold text-[#101827]">Discount Coupons</h2>
                <form onSubmit={handleAddCoupon} className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <input
                    required
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value.toUpperCase())}
                    placeholder="Code (e.g. POHELA20)"
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white uppercase font-mono"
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
                    placeholder="Discount Value"
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="number"
                    required
                    value={cMin}
                    onChange={(e) => setCMin(e.target.value)}
                    placeholder="Min Order (BDT)"
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="number"
                    value={cMax}
                    onChange={(e) => setCMax(e.target.value)}
                    placeholder="Max Discount Cap (BDT)"
                    className="col-span-2 h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="submit"
                    className="col-span-2 h-9 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer"
                  >
                    Create Coupon
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs">
                  {coupons.map((cp) => (
                    <div key={cp.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-[#101827]">{cp.code}</span>
                        <span className="text-slate-500 ml-2">
                          ({cp.discountType === "PERCENT" ? `${cp.discountValue}%` : formatBdt(cp.discountValue)} off, min {formatBdt(cp.minOrderBdt)})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(cp.id, cp.isActive)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                            cp.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cp.isActive ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(cp.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-base font-extrabold text-[#101827]">Homepage Promo Banners</h2>
                <form onSubmit={handleAddBanner} className="space-y-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <input
                    required
                    value={bTitle}
                    onChange={(e) => setBTitle(e.target.value)}
                    placeholder="Banner Headline *"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    required
                    value={bSub}
                    onChange={(e) => setBSub(e.target.value)}
                    placeholder="Subtitle *"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={bLink}
                      onChange={(e) => setBLink(e.target.value)}
                      placeholder="Target URL (/shop?offer=true)"
                      className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                    />
                    <select
                      value={bTheme}
                      onChange={(e) => setBTheme(e.target.value)}
                      className="h-9 px-3 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="navy">Midnight Navy</option>
                      <option value="blue">Electric Blue</option>
                      <option value="gold">Warm Gold</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-9 rounded-lg bg-[#101827] hover:bg-[#3867FF] text-white font-bold cursor-pointer"
                  >
                    Add Promo Banner
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs">
                  {banners.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-[#101827]">{b.title}</p>
                        <p className="text-slate-500">{b.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleBanner(b.id, b.isActive)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                            b.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {b.isActive ? "Visible" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. REVIEWS */}
          {tab === "reviews" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-[#101827]">
                Customer Reviews Moderation ({reviews.length})
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {reviews.map((r) => (
                  <div key={r.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="max-w-2xl space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#101827]">{r.authorName}</span>
                        <span className="text-slate-400">on {r.product.name}</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {r.rating}
                        </span>
                        {r.isDemo && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Demo Sample
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600">{r.comment}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-slate-100 font-semibold">{r.status}</span>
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
                        className="p-1.5 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        className="p-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. SUPPORT & SUBSCRIBERS */}
          {tab === "support" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-base font-extrabold text-[#101827]">
                  Customer Support Inquiries ({supportMessages.length})
                </h2>
                {supportMessages.length === 0 ? (
                  <p className="text-xs text-slate-500">No support messages received yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {supportMessages.map((msg) => (
                      <div key={msg.id} className="py-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-[#101827]">
                            {msg.subject} — <span className="text-slate-500">{msg.name} ({msg.email})</span>
                          </p>
                          <select
                            value={msg.status}
                            onChange={(e) => handleSupportStatus(msg.id, e.target.value)}
                            className="h-7 px-2 rounded border border-slate-300 bg-white font-semibold text-[11px]"
                          >
                            <option value="OPEN">OPEN</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="RESOLVED">RESOLVED</option>
                          </select>
                        </div>
                        <p className="text-slate-600">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
                <h2 className="text-base font-extrabold text-[#101827]">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
                {subscribers.length === 0 ? (
                  <p className="text-xs text-slate-500">No subscribers yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {subscribers.map((sub) => (
                      <li key={sub.id} className="py-2 flex justify-between">
                        <span className="font-medium">{sub.email}</span>
                        <span className="text-slate-400">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* 9. ADMIN ACCOUNT & CREDENTIALS */}
          {tab === "settings" && (
            <form
              onSubmit={handleAdminProfileSave}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-xl space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#101827]">
                  Admin Credentials &amp; Security
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Change your administrator login email or password directly in the database.
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Name</label>
                <input
                  required
                  value={admName}
                  onChange={(e) => setAdmName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Login Email</label>
                <input
                  type="email"
                  required
                  value={admEmail}
                  onChange={(e) => setAdmEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={admPhone}
                  onChange={(e) => setAdmPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Password Verification &amp; Update
                </p>
                <input
                  type="password"
                  value={admCurrPass}
                  onChange={(e) => setAdmCurrPass(e.target.value)}
                  placeholder="Current password (required to change email or password)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="password"
                  minLength={8}
                  value={admNewPass}
                  onChange={(e) => setAdmNewPass(e.target.value)}
                  placeholder="New password (min 8 characters, optional)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold cursor-pointer"
              >
                Update Admin Credentials
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
