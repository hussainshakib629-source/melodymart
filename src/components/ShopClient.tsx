"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  Star,
  RotateCcw,
} from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface CategoryNode {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  parentId: string | null;
  _count?: { products: number };
}

interface BrandNode {
  id: string;
  name: string;
  slug: string;
}

export function ShopClient({
  categories,
  brands,
  initialProducts,
}: {
  categories: CategoryNode[];
  brands: BrandNode[];
  initialProducts: ProductCardData[];
}) {
  const searchParams = useSearchParams();
  return (
    <ShopClientInner
      key={searchParams.toString()}
      categories={categories}
      brands={brands}
      initialProducts={initialProducts}
    />
  );
}

function ShopClientInner({
  categories,
  brands,
  initialProducts,
}: {
  categories: CategoryNode[];
  brands: BrandNode[];
  initialProducts: ProductCardData[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductCardData[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states initialized from URL
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    (searchParams.get("brand") || "").split(",").filter(Boolean)
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") || "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [offer, setOffer] = useState(searchParams.get("offer") === "true");
  const [bestSeller, setBestSeller] = useState(searchParams.get("bestSeller") === "true");
  const [newArrival, setNewArrival] = useState(searchParams.get("newArrival") === "true");
  const [instrumentType, setInstrumentType] = useState(searchParams.get("type") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");

  // Expandable parent categories state
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({});

  // Organize parent + child categories
  const categoryTree = useMemo(() => {
    const parents = categories.filter((c) => !c.parentId);
    return parents.map((p) => ({
      ...p,
      children: categories.filter((c) => c.parentId === p.id),
    }));
  }, [categories]);

  const instrumentTypes = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      // @ts-expect-error instrumentType is passed from server
      if (p.instrumentType) set.add(p.instrumentType);
    });
    return Array.from(set).sort();
  }, [initialProducts]);

  // Fetch filtered products whenever filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedBrands.length > 0) params.set("brand", selectedBrands.join(","));
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (minRating) params.set("minRating", minRating);
    if (inStock) params.set("inStock", "true");
    if (offer) params.set("offer", "true");
    if (bestSeller) params.set("bestSeller", "true");
    if (newArrival) params.set("newArrival", "true");
    if (instrumentType) params.set("type", instrumentType);
    if (sort) params.set("sort", sort);

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });
    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    q,
    selectedCategory,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    offer,
    bestSeller,
    newArrival,
    instrumentType,
    sort,
  ]);

  function resetAllFilters() {
    setQ("");
    setSelectedCategory("");
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setInStock(false);
    setOffer(false);
    setBestSeller(false);
    setNewArrival(false);
    setInstrumentType("");
    setSort("featured");
    router.replace("/shop");
  }

  function toggleBrand(slug: string) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]
    );
  }

  const sidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-base text-[#101827] flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#3867FF]" />
          <span>Filters</span>
        </h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3867FF] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Expandable Categories */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Categories
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              selectedCategory === ""
                ? "bg-[#101827] text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            All Instruments
          </button>

          {categoryTree.map((parent) => {
            const isExpanded = expandedParents[parent.id] ?? true;
            const parentActive = selectedCategory === parent.slug;
            return (
              <div key={parent.id} className="space-y-0.5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(parent.slug)}
                    className={`flex-1 text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      parentActive
                        ? "bg-[#3867FF] text-white"
                        : "text-[#1C2430] hover:bg-slate-100"
                    }`}
                  >
                    {parent.name}
                  </button>
                  {parent.children.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedParents((prev) => ({
                          ...prev,
                          [parent.id]: !isExpanded,
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={`Toggle ${parent.name}`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {isExpanded && parent.children.length > 0 && (
                  <div className="pl-3 space-y-0.5 border-l border-slate-200 ml-2.5">
                    {parent.children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => setSelectedCategory(child.slug)}
                        className={`w-full text-left px-2.5 py-1 rounded-md text-xs cursor-pointer ${
                          selectedCategory === child.slug
                            ? "bg-[#F5B942]/20 text-[#101827] font-bold"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {child.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Price Range (BDT) */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Price Range (BDT ৳)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min ৳"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          />
          <input
            type="number"
            min={0}
            placeholder="Max ৳"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: "Under ৳15k", min: "", max: "15000" },
            { label: "৳15k–৳35k", min: "15000", max: "35000" },
            { label: "৳35k+", min: "35000", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinPrice(preset.min);
                setMaxPrice(preset.max);
              }}
              className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Brands
        </h3>
        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
          {brands.map((b) => (
            <label key={b.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrands.includes(b.slug)}
                onChange={() => toggleBrand(b.slug)}
                className="rounded border-slate-300 text-[#3867FF]"
              />
              <span>{b.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Instrument Type */}
      {instrumentTypes.length > 0 && (
        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Instrument Type
          </h3>
          <select
            value={instrumentType}
            onChange={(e) => setInstrumentType(e.target.value)}
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">All Types</option>
            {instrumentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Rating, Availability & Offers */}
      <div className="border-t border-slate-200 pt-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Rating &amp; Availability
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {["", "4", "4.5"].map((r) => (
            <button
              key={r || "any"}
              type="button"
              onClick={() => setMinRating(r)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                minRating === r
                  ? "bg-[#101827] text-white border-[#101827]"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              {r ? (
                <>
                  <Star className="w-3 h-3 fill-[#F5B942] text-[#F5B942]" />
                  <span>{r}+</span>
                </>
              ) : (
                <span>Any Rating</span>
              )}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>In Stock Only</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={offer}
            onChange={(e) => setOffer(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Special Offers / Discounted</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={bestSeller}
            onChange={(e) => setBestSeller(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Best Sellers</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={newArrival}
            onChange={(e) => setNewArrival(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>New Arrivals</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Top Banner + Search + Sort */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101827]">
            Musical Instruments &amp; Audio Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse guitars, digital pianos, drum kits, studio mics &amp; accessories in BDT (Demo Store Data)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, model, or বাংলা (গিটার)..."
              className="w-full h-10 pl-9 pr-8 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3867FF]"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#1C2430]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="best_selling">Sort: Best Selling</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#101827] text-white text-sm font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } lg:block bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:sticky lg:top-28`}
        >
          {sidebarContent}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {loading
                ? "Updating results..."
                : `Showing ${products.length} instrument${products.length === 1 ? "" : "s"}`}
            </span>
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="text-[#3867FF] font-semibold hover:underline cursor-pointer"
              >
                Clear search &ldquo;{q}&rdquo;
              </button>
            )}
          </div>

          {products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h2 className="text-lg font-bold text-[#101827]">No matching instruments found</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try adjusting your search keywords, clearing filters, or browsing our featured categories.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101827] text-white text-sm font-semibold hover:bg-[#3867FF] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
