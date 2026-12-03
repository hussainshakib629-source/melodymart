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
import { isAdminRole } from "@/lib/auth-client";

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
  const { user, cart, wishlistIds, locale, setLocale, t, logout, setCartDrawerOpen } = useStore();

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
    if (!trimmed) return;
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
    <header className="sticky top-0 z-40 w-full shadow-lg">
      {/* A. Top Announcement Bar */}
      <div className="bg-[#0B0B0B] text-neutral-300 text-xs border-b border-neutral-800/80">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <Truck className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
            <span className="truncate font-medium">Free Delivery Across Bangladesh</span>
            <span className="hidden md:inline-block ml-2 px-2 py-0.5 rounded bg-neutral-900 text-[10px] text-[#D6AE69] border border-neutral-800">
              Demo Store
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 text-[#D6AE69] border border-neutral-800 text-[11px] font-medium transition-colors cursor-pointer"
              title="Switch Language (English / বাংলা)"
            >
              <Globe className="w-3 h-3" />
              <span>{locale === "en" ? "EN | বাংলা" : "বাংলা | EN"}</span>
            </button>
            <Link href="/track-order" className="hover:text-[#C6A15B] transition-colors hidden sm:inline">
              {t("trackOrder")}
            </Link>
            <Link href="/contact#faq" className="hover:text-[#C6A15B] transition-colors hidden sm:inline">
              {t("help")}
            </Link>
            <Link href="/contact" className="hover:text-[#C6A15B] transition-colors">
              {t("contactUs")}
            </Link>
          </div>
        </div>
      </div>

      {/* B. Main Black Header */}
      <div className="bg-[#171717] text-white border-b border-neutral-800">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-2.5 sm:py-3 flex items-center justify-between gap-3 sm:gap-5">
          {/* Mobile Menu + Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg hover:bg-neutral-800 text-neutral-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" aria-label="MelodyMart Home">
              <MelodyMartLogo />
            </Link>
          </div>

          {/* Center Search Bar */}
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-2xl">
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
                placeholder="Search for guitars, keyboards, drums..."
                className="w-full h-10 pl-4 pr-18 rounded-full bg-white text-[#242424] placeholder:text-[#777777] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSuggestions([]);
                  }}
                  className="absolute right-11 p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1 h-8 w-8 rounded-full bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white text-[#242424] rounded-xl shadow-2xl border border-[#E8E2D8] overflow-hidden z-50">
                <div className="px-3 py-2 bg-[#F7F4ED] border-b border-[#E8E2D8] text-[11px] font-semibold text-[#777777] uppercase">
                  Quick Matches
                </div>
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#F7F4ED] border-b border-[#E8E2D8] last:border-b-0"
                  >
                    <img
                      src={item.images[0]?.url || "/images/products/acoustic-guitar.jpg"}
                      alt={item.name}
                      className="w-10 h-10 object-contain rounded bg-white border border-[#E8E2D8] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-[#777777]">
                        {item.brand.name} • {item.modelNumber}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#171717] shrink-0">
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
                  className="w-full py-2 text-xs font-bold text-[#171717] bg-[#F7F4ED] hover:bg-[#E8E2D8] text-center cursor-pointer"
                >
                  See all results for &ldquo;{searchQuery}&rdquo;
                </button>
              </div>
            )}
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/wishlist"
              className="relative p-2 rounded-lg hover:bg-neutral-800 text-neutral-200 hover:text-[#C6A15B] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C6A15B] text-[#171717] text-[10px] font-extrabold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-2 rounded-lg hover:bg-neutral-800 text-neutral-200 hover:text-[#C6A15B] transition-colors cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount}
              </span>
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-[#C6A15B]/50 text-xs font-semibold text-white transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.name.split(" ")[0]}</span>
                </Link>
                {isAdminRole(user.role) && (
                  <Link
                    href="/admin"
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#C6A15B] text-[#171717] text-xs font-extrabold hover:bg-[#D6AE69]"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#C6A15B] hover:text-[#171717] border border-[#C6A15B]/60 text-xs font-semibold text-white transition-colors"
              >
                <span>Login / Sign Up</span>
                <User className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Always-visible Mobile / Small Tablet Search Bar */}
        <div className="md:hidden border-t border-neutral-800/80 px-3 py-2 bg-[#171717]">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guitars, keyboards, drums..."
              className="w-full h-9 pl-3.5 pr-10 rounded-full bg-white text-[#242424] placeholder:text-[#777777] text-xs focus:outline-none focus:ring-2 focus:ring-[#C6A15B]"
            />
            <button
              type="submit"
              className="absolute right-1 h-7 w-7 rounded-full bg-[#C6A15B] text-[#171717] flex items-center justify-center"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Second Navigation Bar */}
        <div className="hidden lg:block border-t border-neutral-800/80 bg-[#171717]">
          <nav className="w-full max-w-[1800px] mx-auto px-6 lg:px-10 h-11 flex items-center justify-center gap-3 text-[13px] font-medium">
            <Link
              href="/"
              className={`px-4 py-1.5 rounded-md transition-colors ${
                pathname === "/"
                  ? "bg-[#C6A15B] text-[#171717] font-bold"
                  : "text-neutral-200 hover:text-[#C6A15B]"
              }`}
            >
              {t("home")}
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("shop")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <Link
                href="/shop"
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors ${
                  pathname.startsWith("/shop")
                    ? "bg-[#C6A15B] text-[#171717] font-bold"
                    : "text-neutral-200 hover:text-[#C6A15B]"
                }`}
              >
                <span>{t("shop")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>
              {openDropdown === "shop" && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                  <div className="bg-white text-[#242424] rounded-xl shadow-2xl border border-[#E8E2D8] py-2">
                    <Link href="/shop" className="block px-4 py-2 text-sm font-bold hover:bg-[#F7F4ED] hover:text-[#C6A15B]">
                      All Instruments &amp; Audio
                    </Link>
                    <Link href="/shop?category=guitars" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Guitars &amp; Basses
                    </Link>
                    <Link href="/shop?category=keyboards" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Keyboards &amp; Digital Pianos
                    </Link>
                    <Link href="/shop?category=drums-percussion-group" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Drums &amp; Percussion
                    </Link>
                    <Link href="/shop?category=string-instruments" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Violins &amp; Strings
                    </Link>
                    <Link href="/shop?category=audio-equipment" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Studio &amp; Audio Equipment
                    </Link>
                    <Link href="/shop?category=accessories-group" className="block px-4 py-2 text-sm hover:bg-[#F7F4ED]">
                      Accessories &amp; Pedals
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("categories")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => router.push("/shop")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-neutral-200 hover:text-[#C6A15B] transition-colors cursor-pointer"
              >
                <span>{t("categories")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === "categories" && (
                <div className="absolute left-0 top-full pt-1 w-[620px] z-50">
                  <div className="bg-white text-[#242424] rounded-xl shadow-2xl border border-[#E8E2D8] p-5 grid grid-cols-2 gap-5">
                    {CATEGORY_GROUPS.map((grp) => (
                      <div key={grp.slug}>
                        <Link
                          href={`/shop?category=${grp.slug}`}
                          className="text-xs font-bold uppercase tracking-wider text-[#C6A15B] hover:underline"
                        >
                          {grp.title}
                        </Link>
                        <ul className="mt-2 space-y-1.5">
                          {grp.items.map((item) => (
                            <li key={item.slug}>
                              <Link
                                href={`/shop?category=${item.slug}`}
                                className="text-sm text-[#242424] hover:text-[#C6A15B]"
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

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("brands")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => router.push("/shop")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-neutral-200 hover:text-[#C6A15B] transition-colors cursor-pointer"
              >
                <span>{t("brands")}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === "brands" && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50">
                  <div className="bg-white text-[#242424] rounded-xl shadow-2xl border border-[#E8E2D8] p-3 grid grid-cols-2 gap-1">
                    {NAV_BRANDS.map((b) => (
                      <Link
                        key={b.slug}
                        href={`/shop?brand=${b.slug}`}
                        className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#F7F4ED] hover:text-[#C6A15B] font-medium"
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
              className="px-3 py-1.5 rounded-md text-neutral-200 hover:text-[#C6A15B] transition-colors"
            >
              {t("newArrivals")}
            </Link>
            <Link
              href="/shop?bestSeller=true"
              className="px-3 py-1.5 rounded-md text-neutral-200 hover:text-[#C6A15B] transition-colors"
            >
              {t("bestSellers")}
            </Link>
            <Link
              href="/shop?offer=true"
              className="px-3 py-1.5 rounded-md text-neutral-200 hover:text-[#C6A15B] transition-colors"
            >
              {t("offers")}
            </Link>
            <Link
              href="/about"
              className={`px-3 py-1.5 rounded-md transition-colors ${
                pathname === "/about"
                  ? "bg-[#C6A15B] text-[#171717] font-bold"
                  : "text-neutral-200 hover:text-[#C6A15B]"
              }`}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={`px-3 py-1.5 rounded-md transition-colors ${
                pathname === "/contact"
                  ? "bg-[#C6A15B] text-[#171717] font-bold"
                  : "text-neutral-200 hover:text-[#C6A15B]"
              }`}
            >
              {t("contactUs")}
            </Link>
          </nav>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-neutral-800 bg-[#171717] px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guitars, keyboards, drums..."
                className="w-full h-10 pl-4 pr-12 rounded-lg bg-white text-[#242424] text-sm"
              />
              <button
                type="submit"
                className="absolute right-1 h-8 w-9 rounded-md bg-[#C6A15B] text-[#171717] flex items-center justify-center"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link href="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("home")}
              </Link>
              <Link href="/shop" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("shop")}
              </Link>
              <Link href="/shop?newArrival=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("newArrivals")}
              </Link>
              <Link href="/shop?bestSeller=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("bestSellers")}
              </Link>
              <Link href="/shop?offer=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("offers")}
              </Link>
              <Link href="/track-order" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("trackOrder")}
              </Link>
              <Link href="/about" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                About Us
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-neutral-900">
                {t("contactUs")}
              </Link>
              {isAdminRole(user?.role) && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg bg-[#C6A15B] text-[#171717] font-bold col-span-2 text-center"
                >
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
