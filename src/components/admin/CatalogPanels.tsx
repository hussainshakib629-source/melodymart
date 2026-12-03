"use client";

import React, { useState } from "react";
import { Plus, Copy, Pencil, Trash2, Upload, X, Boxes } from "lucide-react";
import { formatBdt } from "@/lib/format";
import {
  BTN_GOLD,
  BTN_OUTLINE,
  INPUT_CLS,
  type AdminProduct,
  type BrandOption,
  type CategoryOption,
  type ProductVariantRow,
} from "./adminTypes";

interface CategoryRow {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  image: string;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  _count?: { products: number };
}

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  logoText?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  isFeatured: boolean;
  _count?: { products: number };
}

export interface InventoryResponse {
  products: {
    id: string;
    name: string;
    sku: string;
    stock: number;
    lowStockThreshold: number;
    priceBdt: number;
    brand: { name: string };
    category: { name: string };
  }[];
  logs: {
    id: string;
    previousQty: number;
    newQty: number;
    changeQty: number;
    reason: string;
    adminEmail?: string | null;
    createdAt: string;
    product: { name: string; sku: string };
  }[];
}

async function parseApiJson(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const clean = text.replace(/<[^>]+>/g, " ").trim().slice(0, 140);
    return { error: `HTTP ${res.status}: ${clean || res.statusText || "Unexpected server response"}` };
  }
}

async function compressImageFile(file: File): Promise<File> {
  // Keep small files and SVGs untouched
  if (file.type === "image/svg+xml" || file.size <= 220 * 1024) return file;
  if (typeof window === "undefined") return file;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      const url = URL.createObjectURL(file);
      el.onload = () => {
        URL.revokeObjectURL(url);
        resolve(el);
      };
      el.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Image decode failed"));
      };
      el.src = url;
    });
    const maxDim = 1100;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "product";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function ProductsPanel({
  products,
  categories,
  brands,
  onReload,
  notify,
}: {
  products: AdminProduct[];
  categories: CategoryOption[];
  brands: BrandOption[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editing, setEditing] = useState<Partial<AdminProduct> | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [variants, setVariants] = useState<ProductVariantRow[]>([]);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.modelNumber.toLowerCase().includes(q) ||
      p.brand.name.toLowerCase().includes(q)
    );
  });

  function openNew() {
    setModalError(null);
    setEditing({
      name: "",
      nameBn: "",
      sku: "",
      barcode: "",
      modelNumber: "",
      instrumentType: "Musical Instrument",
      brandId: brands[0]?.id || "",
      categoryId: categories[0]?.id || "",
      priceBdt: 0,
      originalPriceBdt: null,
      costPriceBdt: null,
      stock: 10,
      lowStockThreshold: 5,
      shortDescription: "",
      description: "",
      specsJson: JSON.stringify([{ key: "Material", value: "Spruce / Mahogany" }], null, 2),
      warrantyInfo: "1 Year Brand / Store Service Warranty",
      deliveryInfo: "2-4 business days across Bangladesh",
      weightGrams: 2500,
      dimensions: "",
      tags: "",
      seoTitle: "",
      seoDescription: "",
      status: "PUBLISHED",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: false,
    });
    setImageUrls(["/images/products/acoustic-guitar.jpg"]);
    setVariants([]);
  }

  function openEdit(p: AdminProduct) {
    setModalError(null);
    setEditing({ ...p });
    setImageUrls(p.images?.map((i) => i.url) || ["/images/products/acoustic-guitar.jpg"]);
    setVariants(p.variants ? p.variants.map((v) => ({ ...v })) : []);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploading(true);
    setModalError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const rawFile of files) {
        const prepared = await compressImageFile(rawFile);
        const fd = new FormData();
        fd.append("file", prepared);
        fd.append("bucket", "products");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await parseApiJson(res);
        if (!res.ok || !data.url) {
          throw new Error(String(data.error || `Upload failed (HTTP ${res.status})`));
        }
        uploadedUrls.push(String(data.url));
      }
      setImageUrls((prev) => {
        const withoutDefault =
          prev.length === 1 && prev[0] === "/images/products/acoustic-guitar.jpg" && !editing?.id
            ? []
            : prev;
        return [...withoutDefault, ...uploadedUrls];
      });
      notify(`${uploadedUrls.length} image(s) uploaded cleanly.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setModalError(msg);
      notify(msg, true);
    } finally {
      setUploading(false);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setModalError(null);
    try {
      const payload = {
        ...editing,
        imageUrls: imageUrls.length > 0 ? imageUrls : ["/images/products/acoustic-guitar.jpg"],
        variants,
      };
      const isUpdate = Boolean(editing.id);
      const res = await fetch(isUpdate ? `/api/admin/products/${editing.id}` : "/api/admin/products", {
        method: isUpdate ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await parseApiJson(res);
      if (!res.ok) throw new Error(String(data.error || `Failed to save product (HTTP ${res.status})`));
      notify(isUpdate ? "Product updated." : "Product created.");
      setEditing(null);
      await onReload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setModalError(msg);
      notify(msg, true);
    } finally {
      setSaving(false);
    }
  }

  async function duplicateProduct(id: string) {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ duplicateFromId: id }),
    });
    if (res.ok) {
      notify("Product duplicated as Draft.");
      await onReload();
    } else {
      notify("Duplicate failed.", true);
    }
  }

  async function toggleStatus(p: AdminProduct) {
    const next = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      notify(`Product ${next === "PUBLISHED" ? "published" : "unpublished"}.`);
      await onReload();
    }
  }

  async function deleteProduct(id: string, name: string) {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted.");
      await onReload();
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <input
            type="text"
            placeholder="Search by name, SKU, model, brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${INPUT_CLS} max-w-xs`}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${INPUT_CLS} !w-auto`}
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft / Hidden</option>
          </select>
        </div>
        <button type="button" onClick={openNew} className={BTN_GOLD}>
          <span className="flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Product
          </span>
        </button>
      </div>

      {/* Product Modal Editor */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveProduct}
            className="bg-white rounded-2xl border border-[#E8E2D8] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-5 my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D8] pb-3">
              <h3 className="text-lg font-extrabold text-[#171717]">
                {editing.id ? `Edit Instrument: ${editing.name}` : "Add New Instrument"}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#777777] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#242424]">Product Name *</label>
                <input required value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Bengali Name (Optional)</label>
                <input value={editing.nameBn || ""} onChange={(e) => setEditing({ ...editing, nameBn: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">SKU *</label>
                <input required value={editing.sku || ""} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Model Number *</label>
                <input required value={editing.modelNumber || ""} onChange={(e) => setEditing({ ...editing, modelNumber: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Barcode (Optional)</label>
                <input value={editing.barcode || ""} onChange={(e) => setEditing({ ...editing, barcode: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Brand *</label>
                <select value={editing.brandId || ""} onChange={(e) => setEditing({ ...editing, brandId: e.target.value })} className={INPUT_CLS}>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Category *</label>
                <select value={editing.categoryId || ""} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })} className={INPUT_CLS}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242424]">Status</label>
                <select value={editing.status || "PUBLISHED"} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className={INPUT_CLS}>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft (Unpublished)</option>
                </select>
              </div>
            </div>

            {/* Pricing & Inventory */}
            <div className="grid sm:grid-cols-5 gap-3 bg-[#F7F4ED] p-3 rounded-xl border border-[#E8E2D8]">
              <div>
                <label className="text-xs font-semibold">Sale / Current (BDT) *</label>
                <input type="number" required min={1} value={editing.priceBdt || 0} onChange={(e) => setEditing({ ...editing, priceBdt: Number(e.target.value) })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Compare-at / Regular</label>
                <input type="number" value={editing.originalPriceBdt ?? ""} onChange={(e) => setEditing({ ...editing, originalPriceBdt: e.target.value ? Number(e.target.value) : null })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Cost Price (Admin)</label>
                <input type="number" value={editing.costPriceBdt ?? ""} onChange={(e) => setEditing({ ...editing, costPriceBdt: e.target.value ? Number(e.target.value) : null })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Stock Qty</label>
                <input type="number" min={0} value={editing.stock ?? 0} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Low Stock Alert</label>
                <input type="number" min={1} value={editing.lowStockThreshold ?? 5} onChange={(e) => setEditing({ ...editing, lowStockThreshold: Number(e.target.value) })} className={INPUT_CLS} />
              </div>
            </div>

            {/* Descriptions & Metadata */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold">Short Description</label>
                <input value={editing.shortDescription || ""} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Tags (comma separated)</label>
                <input value={editing.tags || ""} onChange={(e) => setEditing({ ...editing, tags: e.target.value })} className={INPUT_CLS} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Full Description *</label>
                <textarea rows={3} required value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Warranty Info</label>
                <input value={editing.warrantyInfo || ""} onChange={(e) => setEditing({ ...editing, warrantyInfo: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Delivery Info</label>
                <input value={editing.deliveryInfo || ""} onChange={(e) => setEditing({ ...editing, deliveryInfo: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Weight (Grams)</label>
                <input type="number" value={editing.weightGrams ?? ""} onChange={(e) => setEditing({ ...editing, weightGrams: e.target.value ? Number(e.target.value) : null })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">Dimensions (e.g. 102x38x10 cm)</label>
                <input value={editing.dimensions || ""} onChange={(e) => setEditing({ ...editing, dimensions: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">SEO Title</label>
                <input value={editing.seoTitle || ""} onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className="text-xs font-semibold">SEO Description</label>
                <input value={editing.seoDescription || ""} onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })} className={INPUT_CLS} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Specifications JSON (array of {`{key, value}`})</label>
                <textarea rows={3} value={editing.specsJson || "[]"} onChange={(e) => setEditing({ ...editing, specsJson: e.target.value })} className={`${INPUT_CLS} font-mono text-xs`} />
              </div>
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#242424]">
              {[
                { key: "isFeatured", label: "Featured" },
                { key: "isBestSeller", label: "Best Seller" },
                { key: "isNewArrival", label: "New Arrival" },
                { key: "isOffer", label: "Special Offer / On Sale" },
              ].map((flag) => (
                <label key={flag.key} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((editing as Record<string, unknown>)[flag.key])}
                    onChange={(e) => setEditing({ ...editing, [flag.key]: e.target.checked })}
                  />
                  {flag.label}
                </label>
              ))}
            </div>

            {/* Multi-Image Manager */}
            <div className="space-y-2 border-t border-[#E8E2D8] pt-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#171717]">Product Images (First image = Main Primary)</label>
                <label className={`${BTN_OUTLINE} cursor-pointer inline-flex items-center gap-1.5`}>
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Compressing & Uploading..." : "Upload Files"}
                  <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" disabled={uploading} />
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Or paste external image URL / /images/products/..."
                  value={newImgUrl}
                  onChange={(e) => setNewImgUrl(e.target.value)}
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  className={BTN_OUTLINE}
                  onClick={() => {
                    if (newImgUrl.trim()) {
                      setImageUrls((prev) => [...prev, newImgUrl.trim()]);
                      setNewImgUrl("");
                    }
                  }}
                >
                  Add URL
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {imageUrls.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative border border-[#E8E2D8] rounded-lg p-1.5 bg-[#F7F4ED] flex items-center gap-2">
                    <img src={url} alt="" className="w-10 h-10 object-contain rounded bg-white" />
                    <div className="text-[10px]">
                      <p className="font-bold">{idx === 0 ? "Primary" : `Image ${idx + 1}`}</p>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...imageUrls];
                            const [picked] = copy.splice(idx, 1);
                            setImageUrls([picked, ...copy]);
                          }}
                          className="text-[#C6A15B] underline mr-2"
                        >
                          Set Main
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== idx))}
                        className="text-rose-600 underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants Manager */}
            <div className="space-y-2 border-t border-[#E8E2D8] pt-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#171717]">Product Variants (Color / Size / Key Count / Connector)</label>
                <button
                  type="button"
                  className={BTN_OUTLINE}
                  onClick={() =>
                    setVariants([
                      ...variants,
                      {
                        name: "Natural Gloss",
                        sku: `${editing.sku || "MM"}-VAR-${variants.length + 1}`,
                        priceBdt: editing.priceBdt || 0,
                        stock: 5,
                        attributesJson: JSON.stringify({ Color: "Natural" }),
                      },
                    ])
                  }
                >
                  + Add Variant
                </button>
              </div>
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#F7F4ED] p-2 rounded-lg">
                  <input placeholder="Variant Name" value={v.name} onChange={(e) => { const n = [...variants]; n[idx].name = e.target.value; setVariants(n); }} className={INPUT_CLS} />
                  <input placeholder="Variant SKU" value={v.sku} onChange={(e) => { const n = [...variants]; n[idx].sku = e.target.value; setVariants(n); }} className={INPUT_CLS} />
                  <input type="number" placeholder="Price BDT" value={v.priceBdt} onChange={(e) => { const n = [...variants]; n[idx].priceBdt = Number(e.target.value); setVariants(n); }} className={INPUT_CLS} />
                  <input type="number" placeholder="Stock" value={v.stock} onChange={(e) => { const n = [...variants]; n[idx].stock = Number(e.target.value); setVariants(n); }} className={INPUT_CLS} />
                  <button type="button" onClick={() => setVariants(variants.filter((_, i) => i !== idx))} className="text-xs text-rose-600 font-semibold">Remove</button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8E2D8] pt-4">
              <button type="button" onClick={() => setEditing(null)} className={BTN_OUTLINE}>Cancel</button>
              <button type="submit" disabled={saving} className={BTN_GOLD}>
                {saving ? "Saving..." : "Save Instrument"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Table */}
      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Instrument</th>
              <th className="p-3">SKU / Model</th>
              <th className="p-3">Brand / Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#F7F4ED]/60">
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={p.images?.[0]?.url || "/images/products/acoustic-guitar.jpg"}
                      alt=""
                      className="w-10 h-10 rounded-lg object-contain bg-white border border-[#E8E2D8]"
                    />
                    <div>
                      <p className="font-bold text-[#171717]">{p.name}</p>
                      <div className="flex gap-1 mt-0.5">
                        {p.isFeatured && <span className="px-1.5 py-0.2 bg-[#C6A15B]/20 text-[#9A7838] rounded text-[10px]">Featured</span>}
                        {p.isBestSeller && <span className="px-1.5 py-0.2 bg-[#171717] text-white rounded text-[10px]">Best Seller</span>}
                        {p.variants && p.variants.length > 0 && <span className="px-1.5 py-0.2 bg-blue-50 text-blue-700 rounded text-[10px]">{p.variants.length} var</span>}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3 font-mono text-[#777777]">
                  <div>{p.sku}</div>
                  <div className="text-[10px]">{p.modelNumber}</div>
                </td>
                <td className="p-3">
                  <span className="font-semibold text-[#242424]">{p.brand.name}</span>
                  <div className="text-[11px] text-[#777777]">{p.category.name}</div>
                </td>
                <td className="p-3 font-bold text-[#171717]">
                  {formatBdt(p.priceBdt)}
                  {p.originalPriceBdt && <div className="text-[10px] line-through text-[#777777]">{formatBdt(p.originalPriceBdt)}</div>}
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold ${p.stock <= 0 ? "bg-rose-100 text-rose-700" : p.stock <= p.lowStockThreshold ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(p)}
                    className={`px-2 py-0.5 rounded font-bold ${p.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    {p.status}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button type="button" onClick={() => openEdit(p)} className={BTN_OUTLINE} title="Edit">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => duplicateProduct(p.id)} className={BTN_OUTLINE} title="Duplicate">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => deleteProduct(p.id, p.name)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CategoriesPanel({
  categoriesList,
  onReload,
  notify,
}: {
  categoriesList: CategoryRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("/images/categories/cat-acoustic.jpg");
  const [isFeatured, setIsFeatured] = useState(true);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, image, isFeatured }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Failed", true);
    setName("");
    notify("Category created.");
    await onReload();
  }

  async function toggleField(c: CategoryRow, field: "isActive" | "isFeatured") {
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, [field]: !c[field] }),
    });
    if (res.ok) {
      notify("Category updated.");
      await onReload();
    }
  }

  async function delCategory(id: string) {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Delete failed", true);
    notify("Category deleted.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addCategory} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="text-xs font-semibold">Category Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Synthesizers" className={INPUT_CLS} />
        </div>
        <div>
          <label className="text-xs font-semibold">Image URL</label>
          <input value={image} onChange={(e) => setImage(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold pb-2">
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Show in Featured Strip
        </label>
        <button type="submit" className={BTN_GOLD}>+ Create Category</button>
      </form>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Category</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Products</th>
              <th className="p-3">Featured</th>
              <th className="p-3">Active</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {categoriesList.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-bold flex items-center gap-2">
                  <img src={c.image} alt="" className="w-8 h-8 rounded object-cover border border-[#E8E2D8]" />
                  {c.name}
                </td>
                <td className="p-3 font-mono text-[#777777]">{c.slug}</td>
                <td className="p-3">{c._count?.products ?? 0}</td>
                <td className="p-3">
                  <button type="button" onClick={() => toggleField(c, "isFeatured")} className={BTN_OUTLINE}>
                    {c.isFeatured ? "Featured" : "Standard"}
                  </button>
                </td>
                <td className="p-3">
                  <button type="button" onClick={() => toggleField(c, "isActive")} className={BTN_OUTLINE}>
                    {c.isActive ? "Active" : "Disabled"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => delCategory(c.id)} className="text-rose-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BrandsPanel({
  brandsList,
  onReload,
  notify,
}: {
  brandsList: BrandRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function addBrand(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, isFeatured: true }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Failed", true);
    setName("");
    setDescription("");
    notify("Brand added.");
    await onReload();
  }

  async function toggleFeatured(b: BrandRow) {
    const res = await fetch("/api/admin/brands", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, isFeatured: !b.isFeatured }),
    });
    if (res.ok) {
      notify("Brand updated.");
      await onReload();
    }
  }

  async function delBrand(id: string) {
    const res = await fetch(`/api/admin/brands?id=${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Delete failed", true);
    notify("Brand deleted.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addBrand} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="text-xs font-semibold">Brand Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Marshall" className={INPUT_CLS} />
        </div>
        <div>
          <label className="text-xs font-semibold">Brand Bio / Tagline</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLS} />
        </div>
        <button type="submit" className={BTN_GOLD}>+ Add Brand</button>
      </form>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr>
              <th className="p-3">Brand</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Products</th>
              <th className="p-3">Trusted Strip</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {brandsList.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-bold text-[#171717]">{b.name}</td>
                <td className="p-3 font-mono text-[#777777]">{b.slug}</td>
                <td className="p-3">{b._count?.products ?? 0}</td>
                <td className="p-3">
                  <button type="button" onClick={() => toggleFeatured(b)} className={BTN_OUTLINE}>
                    {b.isFeatured ? "Featured" : "Hidden"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => delBrand(b.id)} className="text-rose-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryPanel({
  inventory,
  onReload,
  notify,
}: {
  inventory: InventoryResponse | null;
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [productId, setProductId] = useState("");
  const [mode, setMode] = useState<"IN" | "OUT" | "SET">("IN");
  const [qty, setQty] = useState(5);
  const [reason, setReason] = useState("New supplier restock");

  if (!inventory) return <p className="text-sm text-[#777777]">Loading inventory ledger...</p>;

  async function adjustStock(e: React.FormEvent) {
    e.preventDefault();
    const targetId = productId || inventory?.products[0]?.id;
    if (!targetId) return;
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: targetId, mode, qty, reason }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Stock adjustment failed", true);
    notify(`Inventory updated to ${d.newStock} units.`);
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={adjustStock} className="bg-white rounded-xl border border-[#E8E2D8] p-5 grid sm:grid-cols-5 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold">Instrument</label>
          <select value={productId || inventory.products[0]?.id || ""} onChange={(e) => setProductId(e.target.value)} className={INPUT_CLS}>
            {inventory.products.map((p) => (
              <option key={p.id} value={p.id}>{p.sku} — {p.name} (Stock: {p.stock})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold">Action</label>
          <select value={mode} onChange={(e) => setMode(e.target.value as "IN" | "OUT" | "SET")} className={INPUT_CLS}>
            <option value="IN">Stock In (+)</option>
            <option value="OUT">Stock Out (-)</option>
            <option value="SET">Set Exact Qty (=)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold">Quantity</label>
          <input type="number" min={0} value={qty} onChange={(e) => setQty(Number(e.target.value))} className={INPUT_CLS} />
        </div>
        <button type="submit" className={BTN_GOLD}>
          <span className="flex items-center justify-center gap-1"><Boxes className="w-3.5 h-3.5" /> Apply</span>
        </button>
        <div className="sm:col-span-5">
          <label className="text-xs font-semibold">Audit Reason</label>
          <input required value={reason} onChange={(e) => setReason(e.target.value)} className={INPUT_CLS} />
        </div>
      </form>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 overflow-x-auto">
          <h4 className="text-sm font-bold text-[#171717] mb-3">Stock Levels (Lowest First)</h4>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4ED] text-[#777777]">
              <tr>
                <th className="p-2.5">SKU</th>
                <th className="p-2.5">Instrument</th>
                <th className="p-2.5 text-right">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4ED]">
              {inventory.products.map((p) => (
                <tr key={p.id}>
                  <td className="p-2.5 font-mono text-[#777777]">{p.sku}</td>
                  <td className="p-2.5 font-semibold">{p.name}</td>
                  <td className="p-2.5 text-right font-bold">
                    <span className={p.stock <= 0 ? "text-rose-600" : p.stock <= p.lowStockThreshold ? "text-amber-700" : "text-emerald-700"}>
                      {p.stock}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D8] p-4 overflow-x-auto">
          <h4 className="text-sm font-bold text-[#171717] mb-3">Recent Stock Adjustment History</h4>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4ED] text-[#777777]">
              <tr>
                <th className="p-2.5">SKU</th>
                <th className="p-2.5">Change</th>
                <th className="p-2.5">Reason</th>
                <th className="p-2.5">By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4ED]">
              {inventory.logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-[#777777]">No stock movements logged yet.</td>
                </tr>
              ) : (
                inventory.logs.map((l) => (
                  <tr key={l.id}>
                    <td className="p-2.5 font-mono">{l.product.sku}</td>
                    <td className="p-2.5 font-bold">
                      {l.previousQty} &rarr; {l.newQty} ({l.changeQty >= 0 ? `+${l.changeQty}` : l.changeQty})
                    </td>
                    <td className="p-2.5 text-[#777777]">{l.reason}</td>
                    <td className="p-2.5 text-[11px]">{l.adminEmail || "System"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
