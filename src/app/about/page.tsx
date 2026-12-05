import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, ShieldCheck, Truck, Music, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About MelodyMart",
  description:
    "Learn about MelodyMart — Bangladesh's dedicated store for guitars, digital pianos, drums, microphones, and studio recording equipment.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-[#F7F4ED] text-[#242424]">
      <section className="bg-[#171717] text-white py-16 border-b border-neutral-800">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#0B0B0B] border border-[#C6A15B]/40 text-xs font-bold text-[#C6A15B]">
            About MelodyMart
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Your Music. <span className="text-[#D6AE69]">Your Instruments.</span> Your Melody.
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            MelodyMart is built exclusively for musicians, producers, teachers, and audio engineers across Bangladesh — bringing guitars, digital pianos, drums, studio microphones, and accessories together in one trusted storefront.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Music,
            title: "100% Dedicated to Music",
            desc: "Unlike general marketplaces, every category, specification, and search keyword is tailored for musical instruments and pro audio.",
          },
          {
            icon: ShieldCheck,
            title: "Verified Specs & BDT Pricing",
            desc: "Clear Bangladeshi Taka pricing, transparent availability, and integration-ready local payment options.",
          },
          {
            icon: Truck,
            title: "64-District Bangladesh Delivery",
            desc: "Shock-resistant padded packaging and configurable zone shipping from Dhaka to Chattogram, Sylhet, Rajshahi, Khulna, and beyond.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-[#E8E2D8] rounded-2xl p-6 shadow-xs space-y-3"
            >
              <div className="w-11 h-11 rounded-xl bg-[#171717] text-[#C6A15B] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-[#242424]">{card.title}</h2>
              <p className="text-sm text-[#777777] leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="bg-white border border-[#E8E2D8] rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Award className="w-8 h-8 text-[#C6A15B] shrink-0" />
            <div>
              <h3 className="text-lg font-extrabold text-[#242424]">Ready to explore?</h3>
              <p className="text-sm text-[#777777]">
                Browse our catalog or contact our support team for instrument guidance.
              </p>
            </div>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-extrabold shrink-0"
          >
            <span>Explore Instruments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
