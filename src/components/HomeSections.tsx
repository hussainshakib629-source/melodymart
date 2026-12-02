"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Lock,
  Sparkles,
  Headphones,
  Award,
  Star,
  Play,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
}

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logoText: string | null;
}

interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string | null;
  theme: string;
}

interface DemoReviewItem {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  isDemo: boolean;
}

interface HomeClientProps {
  categories: CategoryItem[];
  featuredProducts: ProductCardData[];
  bestSellers: ProductCardData[];
  newArrivals: ProductCardData[];
  banners: BannerItem[];
  brands: BrandItem[];
  demoReviews: DemoReviewItem[];
}

export function HomeClient({
  categories,
  featuredProducts,
  bestSellers,
  newArrivals,
  banners,
  brands,
  demoReviews,
}: HomeClientProps) {
  const { t } = useStore();
  const [heroSlide, setHeroSlide] = useState(0);
  const [reviewOffset, setReviewOffset] = useState(0);

  const heroSlides = [
    {
      badge: "Bangladesh's Dedicated Musical Instrument Store",
      prefix: t("heroTitlePrefix"),
      highlight: t("heroTitleHighlight"),
      suffix: t("heroTitleSuffix"),
      sub: t("heroSub"),
    },
    {
      badge: "Studio & Stage Ready Gear in BDT",
      prefix: "Elevate Every",
      highlight: "Performance",
      suffix: "Today.",
      sub: "Explore electric guitars, weighted digital pianos, drum kits, condenser microphones, and studio monitors.",
    },
  ];
  const activeHero = heroSlides[heroSlide];

  const visibleReviews =
    demoReviews.length <= 3
      ? demoReviews
      : [0, 1, 2].map((i) => demoReviews[(reviewOffset + i) % demoReviews.length]);

  return (
    <div className="bg-[#F5F7FA]">
      {/* A. Hero Section */}
      <section className="relative bg-[#101827] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero/hero-stage.jpg"
            alt="Professional guitars, drum kit, digital piano, and studio headphones"
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B111E] via-[#101827]/85 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:py-20 lg:py-24">
          <div className="max-w-xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#F5B942]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeHero.badge}</span>
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {activeHero.prefix}{" "}
              <span className="text-[#F5B942]">{activeHero.highlight}</span>{" "}
              {activeHero.suffix}
            </h1>

            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-lg">
              {activeHero.sub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F5B942] hover:bg-[#eab035] text-[#101827] font-bold text-sm shadow-lg transition-all"
              >
                <span>{t("exploreBtn")}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?bestSeller=true"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#101827]/80 hover:bg-[#1b273d] border border-slate-500/70 text-white font-semibold text-sm transition-all"
              >
                <span>{t("shopBestSellersBtn")}</span>
                <Play className="w-3.5 h-3.5 fill-current" />
              </Link>
            </div>
          </div>

          {/* Slide Dots */}
          <div className="flex items-center gap-2 mt-10">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setHeroSlide(idx)}
                aria-label={`Hero slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  heroSlide === idx ? "w-7 bg-[#F5B942]" : "w-2 bg-slate-500 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* B. Shop by Category (10 Featured Categories) */}
      <section className="max-w-7xl mx-auto px-4 pt-10 pb-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#F5B942]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("shopByCategory")}
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#3867FF] hover:underline"
          >
            <span>{t("viewAllCategories")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-[#3867FF]/50 transition-all flex flex-col"
            >
              <div className="bg-gradient-to-b from-[#131d31] to-[#1d2c4b] p-4 h-32 flex items-center justify-center overflow-hidden">
                <img
                  src={cat.image || "/images/products/acoustic-guitar.jpg"}
                  alt={cat.name}
                  className="h-24 w-24 object-contain rounded-lg bg-white/95 p-1.5 group-hover:scale-105 transition-transform duration-300 shadow"
                />
              </div>
              <div className="p-3 text-center flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#101827] group-hover:text-[#3867FF] transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                      {cat.description}
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#3867FF] mt-2">
                  <span>{t("shopNow")}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* C. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#F5B942]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("featuredProducts")}
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#3867FF] hover:underline"
          >
            <span>{t("viewAllProducts")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {featuredProducts.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* F. Special Offers 3-Banner Grid */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {banners.map((banner) => {
            const isGold = banner.theme === "gold";
            const isBlue = banner.theme === "blue";
            return (
              <div
                key={banner.id}
                className={`relative rounded-2xl overflow-hidden p-6 min-h-[180px] flex items-center justify-between gap-4 shadow-sm ${
                  isGold
                    ? "bg-gradient-to-br from-[#F5B942] to-[#e59d19] text-[#101827]"
                    : isBlue
                    ? "bg-gradient-to-br from-[#1b2e6e] to-[#3867FF] text-white"
                    : "bg-gradient-to-br from-[#0e1625] to-[#1d2b45] text-white"
                }`}
              >
                <div className="relative z-10 max-w-[62%] space-y-2">
                  <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
                    {banner.title}
                  </h3>
                  <p
                    className={`text-xs ${
                      isGold ? "text-[#101827]/80" : "text-slate-200"
                    }`}
                  >
                    {banner.subtitle}
                  </p>
                  <Link
                    href={banner.ctaLink}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold mt-2 transition-colors ${
                      isGold
                        ? "bg-[#101827] text-white hover:bg-slate-800"
                        : "bg-[#F5B942] text-[#101827] hover:bg-[#eab035]"
                    }`}
                  >
                    <span>{banner.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                {banner.imageUrl && (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-28 h-28 object-contain rounded-xl bg-white/95 p-2 shadow-md shrink-0"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* D. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#3867FF]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("bestSellersTitle")}
            </h2>
          </div>
          <Link
            href="/shop?bestSeller=true"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#3867FF] hover:underline"
          >
            <span>View All Best Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {bestSellers.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* E. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-emerald-500" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("newArrivalsTitle")}
            </h2>
          </div>
          <Link
            href="/shop?newArrival=true"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#3867FF] hover:underline"
          >
            <span>View All New Arrivals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {newArrivals.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* G. Featured Brands */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#F5B942]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("trustedBrands")}
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Catalog examples only — no implied official brand partnership
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/shop?brand=${b.slug}`}
              className="bg-white border border-slate-200 hover:border-[#3867FF] rounded-xl h-16 flex items-center justify-center px-4 shadow-xs hover:shadow-sm transition-all"
            >
              <span className="font-extrabold tracking-tight text-sm sm:text-base text-[#101827]">
                {b.logoText || b.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* H. Why Choose MelodyMart? */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-1 h-6 rounded-full bg-[#F5B942]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
            {t("whyChooseTitle")}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { icon: ShieldCheck, title: "Authentic Products", color: "text-emerald-600 bg-emerald-50" },
            { icon: Truck, title: "Nationwide Delivery in Bangladesh", color: "text-blue-600 bg-blue-50" },
            { icon: Lock, title: "Secure Payment Options", color: "text-indigo-600 bg-indigo-50" },
            { icon: Sparkles, title: "Easy Shopping Experience", color: "text-amber-600 bg-amber-50" },
            { icon: Headphones, title: "Customer Support", color: "text-sky-600 bg-sky-50" },
            { icon: Award, title: "Product Warranty (Where Applicable)", color: "text-purple-600 bg-purple-50" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-xl p-4 text-center flex flex-col items-center justify-center gap-2.5 shadow-xs"
              >
                <div className={`w-11 h-11 rounded-full flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-[#101827] leading-snug">{item.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* I. Customer Reviews (Clearly Labeled Sample Demo Testimonials) */}
      <section className="max-w-7xl mx-auto px-4 pt-6 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#F5B942]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#101827]">
              {t("reviewsTitle")}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold border border-amber-200">
              Sample Demo Testimonials
            </span>
          </div>

          {demoReviews.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setReviewOffset((o) => (o - 1 + demoReviews.length) % demoReviews.length)
                }
                className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setReviewOffset((o) => (o + 1) % demoReviews.length)}
                className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Next review"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {visibleReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#F5B942] text-[#F5B942]" />
                    ))}
                  </div>
                  {rev.isDemo && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      Demo Sample
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                <div className="w-9 h-9 rounded-full bg-[#101827] text-[#F5B942] font-bold text-xs flex items-center justify-center shrink-0">
                  {rev.authorName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#101827]">{rev.authorName}</p>
                  <p className="text-[11px] text-slate-500">
                    {rev.authorCity ? `${rev.authorCity}, Bangladesh` : "Bangladesh"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
