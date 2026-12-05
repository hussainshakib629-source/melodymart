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
  verifiedPurchase?: boolean;
}

interface HeroSettings {
  prefix: string;
  highlight: string;
  suffix: string;
  description: string;
  ctaPrimary: string;
  ctaSecondary: string;
  imageUrl: string;
}

interface HomeClientProps {
  categories: CategoryItem[];
  featuredProducts: ProductCardData[];
  bestSellers: ProductCardData[];
  newArrivals: ProductCardData[];
  banners: BannerItem[];
  brands: BrandItem[];
  demoReviews: DemoReviewItem[];
  heroSettings: HeroSettings;
}

export function HomeClient({
  categories,
  featuredProducts,
  bestSellers,
  newArrivals,
  banners,
  brands,
  demoReviews,
  heroSettings,
}: HomeClientProps) {
  const { t, locale } = useStore();
  const [heroSlide, setHeroSlide] = useState(0);
  const [reviewOffset, setReviewOffset] = useState(0);

  const heroSlides = [
    {
      prefix: locale === "bn" ? t("heroTitlePrefix") : heroSettings.prefix,
      highlight: locale === "bn" ? t("heroTitleHighlight") : heroSettings.highlight,
      suffix: locale === "bn" ? t("heroTitleSuffix") : heroSettings.suffix,
      sub: locale === "bn" ? t("heroSub") : heroSettings.description,
    },
    {
      prefix: "Elevate Every",
      highlight: "Performance",
      suffix: "Today.",
      sub: "Explore acoustic & electric guitars, weighted digital pianos, drum kits, microphones, and studio monitors in BDT.",
    },
  ];
  const activeHero = heroSlides[heroSlide];

  const visibleReviews =
    demoReviews.length <= 3
      ? demoReviews
      : [0, 1, 2].map((i) => demoReviews[(reviewOffset + i) % demoReviews.length]);

  return (
    <div className="bg-[#F7F4ED] text-[#242424]">
      {/* C. Hero Banner (Midnight Black + Champagne Gold Stage) */}
      <section className="relative bg-[#0B0B0B] text-white overflow-hidden border-b border-neutral-800">
        <div className="absolute inset-0">
          <img
            src={heroSettings.imageUrl || "/images/hero/hero-stage.jpg"}
            alt="Professional guitars, drum kit, digital piano, and studio headphones"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#171717]/80 to-transparent" />
        </div>

        {/* Left/Right Carousel Arrows matching reference screenshot */}
        <button
          type="button"
          onClick={() => setHeroSlide((s) => (s === 0 ? 1 : 0))}
          aria-label="Previous hero slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 hover:bg-[#C6A15B] hover:text-[#171717] border border-neutral-600 text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setHeroSlide((s) => (s === 1 ? 0 : 1))}
          aria-label="Next hero slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 hover:bg-[#C6A15B] hover:text-[#171717] border border-neutral-600 text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-20 lg:py-28">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {activeHero.prefix}{" "}
              <span className="text-[#D6AE69]">{activeHero.highlight}</span>{" "}
              {activeHero.suffix}
            </h1>

            <p className="text-neutral-200 text-base sm:text-lg leading-relaxed max-w-md">
              {activeHero.sub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] font-bold text-sm shadow-lg transition-all"
              >
                <span>{locale === "bn" ? t("exploreBtn") : heroSettings.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?bestSeller=true"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717]/80 hover:bg-[#242424] border border-neutral-500 text-white font-semibold text-sm transition-all"
              >
                <span>{locale === "bn" ? t("shopBestSellersBtn") : heroSettings.ctaSecondary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D. Shop by Category (10 Featured Categories) */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 pt-10 pb-7">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
            {t("shopByCategory")}
          </h2>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#242424] hover:text-[#C6A15B]"
          >
            <span>{t("viewAllCategories")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-3.5 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl border border-[#E8E2D8] hover:border-[#C6A15B] p-3.5 shadow-xs hover:shadow-md transition-all flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square rounded-xl bg-[#FAF8F4] flex items-center justify-center p-2.5 overflow-hidden">
                <img
                  src={cat.image || "/images/products/acoustic-guitar.jpg"}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-xs sm:text-[13px] font-bold text-[#242424] group-hover:text-[#C6A15B] transition-colors mt-2.5 leading-snug">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* E. Featured Products + Right Special Offer Banner (spacious full-screen responsive) */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-7">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
            {t("featuredProducts")}
          </h2>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#242424] hover:text-[#C6A15B]"
          >
            <span>{t("viewAllProducts")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-5 items-stretch">
          {featuredProducts.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}

          {/* Right Special Offer Luxury Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0B0B0B] via-[#171717] to-[#242424] border border-[#C6A15B]/40 text-white p-6 flex flex-col justify-between relative overflow-hidden shadow-md min-h-[300px]">
            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D6AE69]">
                Special Offer
              </span>
              <h3 className="text-2xl font-extrabold leading-tight">
                Up to <span className="text-[#D6AE69]">30% OFF</span>
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300">on Selected Instruments &amp; Gear</p>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-3 pt-4">
              <Link
                href="/shop?offer=true"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-xs font-extrabold whitespace-nowrap transition-colors shrink-0"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <img
                src="/images/products/electric-guitar.jpg"
                alt="Special Offer Guitar"
                loading="lazy"
                decoding="async"
                className="w-24 h-24 object-contain rounded-xl bg-white/95 p-1.5 shadow-lg shrink-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* F. Special Offers Promo Grid */}
      {banners.length > 0 && (
        <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {banners.map((banner) => {
              const isGold = banner.theme === "gold";
              return (
                <div
                  key={banner.id}
                  className={`rounded-2xl overflow-hidden p-6 min-h-[168px] flex items-center justify-between gap-4 border shadow-xs ${
                    isGold
                      ? "bg-[#C6A15B] border-[#D6AE69] text-[#171717]"
                      : "bg-[#171717] border-neutral-800 text-white"
                  }`}
                >
                  <div className="max-w-[62%] space-y-2">
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      {banner.title}
                    </h3>
                    <p
                      className={`text-xs ${
                        isGold ? "text-[#171717]/80" : "text-neutral-300"
                      }`}
                    >
                      {banner.subtitle}
                    </p>
                    <Link
                      href={banner.ctaLink}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold mt-1 transition-colors ${
                        isGold
                          ? "bg-[#171717] text-[#C6A15B] hover:bg-black"
                          : "bg-[#C6A15B] text-[#171717] hover:bg-[#D6AE69]"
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
                      loading="lazy"
                      decoding="async"
                      className="w-24 h-24 object-contain rounded-xl bg-white p-2 shadow-sm shrink-0"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-7">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#C6A15B]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
              {t("bestSellersTitle")}
            </h2>
          </div>
          <Link
            href="/shop?bestSeller=true"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#242424] hover:text-[#C6A15B]"
          >
            <span>View All Best Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {bestSellers.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-7">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#D6AE69]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
              {t("newArrivalsTitle")}
            </h2>
          </div>
          <Link
            href="/shop?newArrival=true"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#242424] hover:text-[#C6A15B]"
          >
            <span>View All New Arrivals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {newArrivals.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* G. Trusted Brands */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 py-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#C6A15B]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
              {t("trustedBrands")}
            </h2>
          </div>
          <span className="text-[11px] text-[#777777]">
            Catalog examples only — no implied official brand partnership
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/shop?brand=${b.slug}`}
              className="bg-white border border-[#E8E2D8] hover:border-[#C6A15B] rounded-xl h-16 flex items-center justify-center px-4 shadow-xs transition-all"
            >
              <span className="font-extrabold tracking-tight text-sm sm:text-base text-[#242424]">
                {b.logoText || b.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* H. Service Benefits Strip */}
      <section className="bg-white border-y border-[#E8E2D8] py-7 my-4">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {[
            { icon: ShieldCheck, title: "Authentic Products" },
            { icon: Truck, title: "Nationwide Delivery" },
            { icon: Lock, title: "Secure Payment" },
            { icon: Sparkles, title: "Easy Shopping Experience" },
            { icon: Headphones, title: "Customer Support" },
            { icon: Award, title: "Product Warranty" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-center sm:justify-start gap-3 p-2"
              >
                <div className="w-10 h-10 rounded-full bg-[#F7F4ED] border border-[#E8E2D8] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#C6A15B]" />
                </div>
                <p className="text-xs font-bold text-[#242424] leading-snug">{item.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* I. Customer Reviews */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 pt-6 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 rounded-full bg-[#C6A15B]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242424]">
              {t("reviewsTitle")}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E8E2D8] text-[#777777] text-[11px] font-semibold">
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
                className="p-2 rounded-full bg-white border border-[#E8E2D8] hover:border-[#C6A15B] cursor-pointer"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setReviewOffset((o) => (o + 1) % demoReviews.length)}
                className="p-2 rounded-full bg-white border border-[#E8E2D8] hover:border-[#C6A15B] cursor-pointer"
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
              className="bg-white border border-[#E8E2D8] rounded-xl p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#C6A15B] text-[#C6A15B]" />
                    ))}
                  </div>
                  {rev.isDemo ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F7F4ED] text-[#777777] border border-[#E8E2D8]">
                      Demo Sample
                    </span>
                  ) : rev.verifiedPurchase ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      Verified Purchase
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm text-[#242424] leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-2 border-t border-[#E8E2D8]">
                <div className="w-9 h-9 rounded-full bg-[#171717] text-[#C6A15B] font-bold text-xs flex items-center justify-center shrink-0">
                  {rev.authorName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#242424]">{rev.authorName}</p>
                  <p className="text-[11px] text-[#777777]">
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
