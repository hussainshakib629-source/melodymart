"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Music2 } from "lucide-react";
import { MelodyMartLogo } from "./MelodyMartLogo";
import { useStore } from "./StoreProvider";

export function Footer() {
  const { t, notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message || "Subscribed!");
        setEmail("");
      } else {
        notify(data.error || "Subscription failed.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="bg-[#101827] text-slate-300 mt-auto">
      {/* Newsletter Strip */}
      <div className="border-b border-slate-800 bg-[#0d1421]">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center lg:text-left">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-[#F5B942]" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base">{t("newsletterTitle")}</h3>
              <p className="text-xs text-slate-400">{t("newsletterSub")}</p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex w-full max-w-md">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 h-10 px-4 rounded-l-lg bg-white text-[#1C2430] text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-r-lg bg-[#F5B942] hover:bg-[#eab035] text-[#101827] font-bold text-sm transition-colors cursor-pointer shrink-0"
            >
              {submitting ? "..." : t("subscribe")}
            </button>
          </form>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-slate-400 mr-1">Follow Us</span>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V11H7.3v3H10v8h3.5Z" />
              </svg>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-8 h-8 rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:opacity-90"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.2V8.8L15.6 12 10 15.2Z" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center hover:opacity-90"
            >
              <svg className="w-4 h-4 stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-white flex items-center justify-center hover:bg-slate-700"
            >
              <Music2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-1 space-y-3">
          <MelodyMartLogo />
          <p className="text-xs text-slate-400 leading-relaxed">
            Bangladesh&apos;s dedicated online musical instruments, studio recording, and audio equipment destination.
          </p>
          <p className="text-[11px] text-amber-300/90 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 leading-relaxed">
            {t("demoNotice")} Brand names are catalog examples only with no implied official authorization.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/" className="hover:text-[#F5B942]">Home</Link></li>
            <li><Link href="/shop" className="hover:text-[#F5B942]">Shop Instruments</Link></li>
            <li><Link href="/shop?bestSeller=true" className="hover:text-[#F5B942]">Best Sellers</Link></li>
            <li><Link href="/shop?newArrival=true" className="hover:text-[#F5B942]">New Arrivals</Link></li>
            <li><Link href="/shop?offer=true" className="hover:text-[#F5B942]">Special Offers</Link></li>
            <li><Link href="/track-order" className="hover:text-[#F5B942]">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-3">Customer Support</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/contact#faq" className="hover:text-[#F5B942]">FAQs</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-[#F5B942]">Shipping Policy</Link></li>
            <li><Link href="/policies/returns" className="hover:text-[#F5B942]">Return &amp; Refund Policy</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-[#F5B942]">Privacy Policy</Link></li>
            <li><Link href="/policies/terms" className="hover:text-[#F5B942]">Terms &amp; Conditions</Link></li>
            <li><Link href="/contact" className="hover:text-[#F5B942]">Contact Support</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-3">Contact Us</h4>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
              <span>+880 1234-567890 (Demo)</span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
              <span>support@melodymart.example</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
              <span>Dhaka, Bangladesh (Nationwide Delivery)</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-3">Payment Methods</h4>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded bg-white text-[#E2136E] text-xs font-extrabold">bKash</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#F6921E] text-xs font-extrabold">Nagad</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#8C3494] text-xs font-extrabold">Rocket</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#1A1F71] text-xs font-extrabold">VISA</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#EB001B] text-xs font-extrabold">Mastercard</span>
            <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold">
              Cash on Delivery
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            Integration-ready for SSLCommerz, bKash, Nagad &amp; Rocket in Bangladesh.
          </p>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800/90 bg-[#0B111E]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>&copy; 2026 MelodyMart. All rights reserved.</p>
          <p className="text-[#F5B942] font-semibold">Play More. Shop Better.</p>
        </div>
      </div>
    </footer>
  );
}
