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
    <footer className="bg-[#0B0B0B] text-neutral-300 mt-auto border-t border-neutral-800">
      {/* Newsletter Strip */}
      <div className="border-b border-neutral-800 bg-[#171717]">
        <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center lg:text-left">
            <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#C6A15B]/40 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-[#C6A15B]" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base">{t("newsletterTitle")}</h3>
              <p className="text-xs text-neutral-400">{t("newsletterSub")}</p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex w-full max-w-md">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 h-10 px-4 rounded-l-lg bg-white text-[#242424] text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-r-lg bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] font-bold text-sm transition-colors cursor-pointer shrink-0"
            >
              {submitting ? "..." : t("subscribe")}
            </button>
          </form>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-neutral-400 mr-1">Follow Us</span>
            <a
              href="https://www.facebook.com/Hussain.Shakib.531"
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
              href="https://youtube.com/@mini_kids_animations?si=bsW0pnqIA2-6VlcR"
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
              href="https://www.facebook.com/Hussain.Shakib.531"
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
              href="https://www.facebook.com/Hussain.Shakib.531"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-700 text-white flex items-center justify-center hover:bg-neutral-800"
            >
              <Music2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="space-y-3">
          <MelodyMartLogo />
          <p className="text-xs text-neutral-400 leading-relaxed">
            Your one-stop destination for premium musical instruments, studio recording gear, and audio equipment in Bangladesh.
          </p>
          <p className="text-[11px] text-[#D6AE69] bg-neutral-900 border border-neutral-800 rounded-lg p-2.5 leading-relaxed">
            {t("demoNotice")} Brand names are catalog examples only with no implied official authorization.
          </p>
        </div>

        <div>
          <h4 className="text-[#C6A15B] font-bold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/" className="hover:text-[#C6A15B]">Home</Link></li>
            <li><Link href="/shop" className="hover:text-[#C6A15B]">Shop Instruments</Link></li>
            <li><Link href="/about" className="hover:text-[#C6A15B]">About MelodyMart</Link></li>
            <li><Link href="/shop?bestSeller=true" className="hover:text-[#C6A15B]">Best Sellers</Link></li>
            <li><Link href="/shop?newArrival=true" className="hover:text-[#C6A15B]">New Arrivals</Link></li>
            <li><Link href="/track-order" className="hover:text-[#C6A15B]">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[#C6A15B] font-bold text-sm mb-3">Customer Support</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/contact#faq" className="hover:text-[#C6A15B]">FAQs</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-[#C6A15B]">Shipping Policy</Link></li>
            <li><Link href="/policies/returns" className="hover:text-[#C6A15B]">Return &amp; Refund Policy</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-[#C6A15B]">Privacy Policy</Link></li>
            <li><Link href="/policies/terms" className="hover:text-[#C6A15B]">Terms &amp; Conditions</Link></li>
            <li><Link href="/contact" className="hover:text-[#C6A15B]">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[#C6A15B] font-bold text-sm mb-3">Contact Us</h4>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
              <a href="tel:+8801882896989" className="hover:text-[#C6A15B] font-semibold">
                +880 1882-896989 (01882896989)
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
              <a href="mailto:hussainshakib629@gmail.com" className="hover:text-[#C6A15B] break-all">
                hussainshakib629@gmail.com
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
              <span>Dhaka, Bangladesh (Nationwide Delivery)</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[#C6A15B] font-bold text-sm mb-3">Payment Methods</h4>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded bg-white text-[#E2136E] text-xs font-extrabold">bKash</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#F6921E] text-xs font-extrabold">Nagad</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#8C3494] text-xs font-extrabold">Rocket</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#1A1F71] text-xs font-extrabold">VISA</span>
            <span className="px-2.5 py-1 rounded bg-white text-[#EB001B] text-xs font-extrabold">Mastercard</span>
            <span className="px-2.5 py-1 rounded bg-neutral-900 border border-neutral-700 text-neutral-200 text-xs font-semibold">
              Cash on Delivery
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-3">
            Integration-ready for SSLCommerz, bKash, Nagad &amp; Rocket in Bangladesh.
          </p>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-neutral-900 bg-black">
        <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
          <p>&copy; 2026 MelodyMart. All rights reserved.</p>
          <p className="text-[#C6A15B] font-semibold">Play More. Shop Better.</p>
        </div>
      </div>
    </footer>
  );
}
