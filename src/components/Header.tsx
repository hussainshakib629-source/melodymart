"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Truck,
  ShieldCheck,
  LogOut,
  Globe,
} from "lucide-react";
import { MelodyMartLogo } from "./MelodyMartLogo";
import { useStore } from "./StoreProvider";
import { formatBdt } from "@/lib/format";

interface SuggestionItem {
  id: string;
  name: string;
  slug: string;
  priceBdt: number;
  modelNumber: string;
  instrumentType: string;
  brand: { name: string };
  images: { url: string }[];
}

const CATEGORY_GROUPS = [
  {
    title: "Guitars",
    slug: "guitars",
    items: [
      { name: "Acoustic Guitars", slug: "acoustic-guitars" },
      { name: "Electric Guitars", slug: "electric-guitars" },
      { name: "Classical Guitars", slug: "classical-guitars" },
      { name: "Bass Guitars", slug: "bass-guitars" },
      { name: "Ukuleles", slug: "ukuleles" },
    ],
  },
  {
    title: "Keyboards",
    slug: "keyboards",
    items: [
      { name: "Keyboards & Digital Pianos", slug: "keyboards-digital-pianos" },
      { name: "Electronic Keyboards", slug: "electronic-keyboards" },
      { name: "Synthesizers", slug: "synthesizers" },
      { name: "MIDI Keyboards", slug: "midi-keyboards" },
    ],
  },
  {
    title: "Drums & Strings",
    slug: "drums-percussion-group",
    items: [
      { name: "Drums & Percussion", slug: "drums-percussion" },
      { name: "Electronic Drum Kits", slug: "electronic-drum-kits" },
      { name: "Violins & Strings", slug: "violins-strings" },
      { name: "Cajon & Hand Percussion", slug: "cajon-hand-percussion" },
    ],
  },
  {
    title: "Audio & Accessories",
    slug: "audio-equipment",
    items: [
      { name: "Microphones", slug: "microphones" },
      { name: "Studio & Recording", slug: "studio-recording" },
      { name: "DJ & Audio Equipment", slug: "dj-audio-equipment" },
      { name: "Studio Headphones", slug: "studio-headphones" },
      { name: "Musical Accessories", slug: "accessories" },
      { name: "Effects Pedals", slug: "pedals" },
    ],
  },
];

const NAV_BRANDS = [
  { name: "Yamaha", slug: "yamaha" },
  { name: "Fender", slug: "fender" },
  { name: "Gibson", slug: "gibson" },
  { name: "Ibanez", slug: "ibanez" },
  { name: "Roland", slug: "roland" },
  { name: "Casio", slug: "casio" },
  { name: "Boss", slug: "boss" },
  { name: "Shure", slug: "shure" },
  { name: "JBL", slug: "jbl" },
  { name: "Audio-Technica", slug: "audio-technica" },
  { name: "Pearl", slug: "pearl" },
  { name: "Epiphone", slug: "epiphone" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    cart,
    wishlistIds,
    locale,
    setLocale,
    t,
    logout,
    setCartDrawerOpen,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/suggest?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
        }
      } catch {
        // ignore
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileOpen(false);
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      {/* Top Utility Bar */}
      <div className="bg-[#0B111E] text-slate-300 text-xs border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Truck className="w-3.5 h-3.5 text-[#F5B942] shrink-0" />
            <span className="truncate">{t("topPromo")}</span>
            <span className="hidden md:inline-block ml-2 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-amber-300 border border-slate-700">
              Demo Store
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/90 hover:bg-slate-700 text-white text-[11px] font-medium transition-colors cursor-pointer"
              title="Switch Language (English / বাংলা)"
            >
              <Globe className="w-3 h-3 text-[#F5B942]" />
              <span>{locale === "en" ? "EN | বাংলা" : "বাংলা | EN"}</span>
            </button>

            <Link href="/track-order" className="hover:text-[#F5B942] transition-colors hidden sm:inline">
              {t("trackOrder")}
            </Link>
            <Link href="/contact#faq" className="hover:text-[#F5B942] transition-colors hidden sm:inline">
              {t("help")}
            </Link>
            <Link href="/contact" className="hover:text-[#F5B942] transition-colors">
              {t("contactUs")}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <div className="bg-[#101827] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
          {/* Mobile Menu Toggle + Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" aria-label="MelodyMart Home">
              <MelodyMartLogo />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-md transition-colors ${
                pathname === "/"
                  ? "bg-[#F5B942] text-[#101827] font-bold"
                  : "text-slate-200 hover:text-[#F5B942]"
              }`}
            >
              {t("home")}
            </Link>

            {/* Shop Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("shop")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <Link
                href="/shop"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
                  pathname.startsWith("/shop")
                    ? "text-[#F5B942] font-semibold"
                    : "text-slate-200 hover:text-[#F5B942]"
                }`}
              >
                <span>{t("shop")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>
              {openDropdown === "shop" && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                  <div className="bg-white text-[#1C2430] rounded-xl shadow-2xl border border-slate-200 py-2">
                    <Link href="/shop" className="block px-4 py-2 text-sm font-semibold hover:bg-slate-50 hover:text-[#3867FF]">
                      All Instruments & Audio
                    </Link>
                    <Link href="/shop?category=guitars" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Guitars & Basses
                    </Link>
                    <Link href="/shop?category=keyboards" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Keyboards & Digital Pianos
                    </Link>
                    <Link href="/shop?category=drums-percussion-group" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Drums & Percussion
                    </Link>
                    <Link href="/shop?category=string-instruments" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Violins & Strings
                    </Link>
                    <Link href="/shop?category=audio-equipment" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Studio & Audio Equipment
                    </Link>
                    <Link href="/shop?category=accessories-group" className="block px-4 py-2 text-sm hover:bg-slate-50">
                      Accessories & Pedals
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Categories Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("categories")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => router.push("/shop")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors cursor-pointer"
              >
                <span>{t("categories")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === "categories" && (
                <div className="absolute left-0 top-full pt-1 w-[620px] z-50">
                  <div className="bg-white text-[#1C2430] rounded-xl shadow-2xl border border-slate-200 p-5 grid grid-cols-2 gap-5">
                    {CATEGORY_GROUPS.map((grp) => (
                      <div key={grp.slug}>
                        <Link
                          href={`/shop?category=${grp.slug}`}
                          className="text-xs font-bold uppercase tracking-wider text-[#3867FF] hover:underline"
                        >
                          {grp.title}
                        </Link>
                        <ul className="mt-2 space-y-1.5">
                          {grp.items.map((item) => (
                            <li key={item.slug}>
                              <Link
                                href={`/shop?category=${item.slug}`}
                                className="text-sm text-slate-700 hover:text-[#101827] hover:font-medium"
                              >
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Brands Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("brands")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => router.push("/shop")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors cursor-pointer"
              >
                <span>{t("brands")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === "brands" && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50">
                  <div className="bg-white text-[#1C2430] rounded-xl shadow-2xl border border-slate-200 p-3 grid grid-cols-2 gap-1">
                    {NAV_BRANDS.map((b) => (
                      <Link
                        key={b.slug}
                        href={`/shop?brand=${b.slug}`}
                        className="px-3 py-1.5 rounded-lg text-sm hover:bg-slate-100 hover:text-[#3867FF] font-medium"
                      >
                        {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/shop?newArrival=true"
              className="px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors whitespace-nowrap"
            >
              {t("newArrivals")}
            </Link>
            <Link
              href="/shop?bestSeller=true"
              className="px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors whitespace-nowrap"
            >
              {t("bestSellers")}
            </Link>
            <Link
              href="/shop?offer=true"
              className="px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors whitespace-nowrap"
            >
              {t("offers")}
            </Link>
            <Link
              href="/contact"
              className="px-2.5 py-1.5 rounded-md text-slate-200 hover:text-[#F5B942] transition-colors whitespace-nowrap"
            >
              {t("contactUs")}
            </Link>
          </nav>

          {/* Right Side: Search, Wishlist, Cart, Account */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Input Desktop */}
            <div ref={searchRef} className="relative hidden md:block w-56 xl:w-64">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    if (!val.trim()) setSuggestions([]);
                  }}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full h-9 pl-3.5 pr-16 rounded-full bg-white text-[#1C2430] placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-[#F5B942]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSuggestions([]);
                    }}
                    className="absolute right-9 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-0.5 h-8 w-8 rounded-full bg-[#F5B942] hover:bg-[#eab035] text-[#101827] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Suggestions Popover */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white text-[#1C2430] rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                    Quick Matches
                  </div>
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setShowSuggestions(false)}
                      className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                    >
                      <img
                        src={item.images[0]?.url || "/images/products/acoustic-guitar.jpg"}
                        alt={item.name}
                        className="w-10 h-10 object-contain rounded bg-white border border-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {item.brand.name} • {item.modelNumber}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#101827] shrink-0">
                        {formatBdt(item.priceBdt)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
                    }}
                    className="w-full py-2 text-xs font-semibold text-[#3867FF] bg-slate-50 hover:bg-slate-100 text-center cursor-pointer"
                  >
                    See all results for &ldquo;{searchQuery}&rdquo;
                  </button>
                </div>
              )}
            </div>

            {/* Wishlist Icon */}
            <Link
              href="/wishlist"
              className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-200 hover:text-[#F5B942] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            </Link>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-200 hover:text-[#F5B942] transition-colors cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3867FF] text-white text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount}
              </span>
            </button>

            {/* Account / Login */}
            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.name.split(" ")[0]}</span>
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F5B942] text-[#101827] text-xs font-bold hover:bg-[#eab035]"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-[#3867FF] border border-slate-700 text-xs font-semibold text-white transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#F5B942]" />
                <span>{t("login")}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search + Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#101827] px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full h-10 pl-4 pr-12 rounded-lg bg-white text-[#1C2430] text-sm"
              />
              <button
                type="submit"
                className="absolute right-1 h-8 w-9 rounded-md bg-[#F5B942] text-[#101827] flex items-center justify-center"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link href="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("home")}
              </Link>
              <Link href="/shop" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("shop")}
              </Link>
              <Link href="/shop?newArrival=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("newArrivals")}
              </Link>
              <Link href="/shop?bestSeller=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("bestSellers")}
              </Link>
              <Link href="/shop?offer=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("offers")}
              </Link>
              <Link href="/track-order" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("trackOrder")}
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                {t("contactUs")}
              </Link>
              <Link href="/cart" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-800/70">
                Cart ({cart.itemCount})
              </Link>
              {user?.role === "ADMIN" && (
                <Link href="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-[#F5B942] text-[#101827] font-bold col-span-2 text-center">
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
