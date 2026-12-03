"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Send, ChevronDown } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

const FAQS = [
  {
    q: "How long does delivery take across Bangladesh?",
    a: "Inside Dhaka metro, standard courier delivery typically takes 1–2 business days. Outside Dhaka across all 64 districts, delivery takes 2–4 business days. Orders over ৳25,000 qualify for free delivery (configurable by admin).",
  },
  {
    q: "Which payment methods are supported?",
    a: "Cash on Delivery (COD) is active right away. bKash, Nagad, Rocket, and SSLCommerz / VISA / Mastercard are built integration-ready and activate once live merchant gateway credentials are configured.",
  },
  {
    q: "Are instruments inspected before dispatch?",
    a: "Guitars, keyboards, violins, and audio equipment undergo a pre-shipment check and protective foam packaging before leaving our Dhaka dispatch center.",
  },
  {
    q: "How can I track or return an order?",
    a: "Use our Track Order page with your Order ID and checkout phone number, or submit a Return Request directly from your Customer Account within 7 days of delivery.",
  },
];

export default function ContactPage() {
  const { notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTicket, setSentTicket] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not send message.", "error");
        return;
      }
      setSentTicket(data.ticketId);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      notify("Support message received!");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-[#242424]">Customer Support &amp; Contact</h1>
        <p className="text-sm text-[#777777]">
          Need advice choosing an instrument, checking stock, or tracking a shipment in Bangladesh? Reach out below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="bg-[#171717] text-white rounded-2xl p-6 space-y-5 border border-neutral-800">
            <h2 className="text-lg font-extrabold text-[#C6A15B]">Get in Touch</h2>
            <p className="text-xs text-neutral-300">
              Reach MelodyMart directly by phone, WhatsApp, email, or our official social channels.
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C6A15B] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Phone Support</p>
                  <a href="tel:+8801882896989" className="text-xs text-neutral-300 hover:text-[#C6A15B]">
                    +880 1882-896989 (01882896989)
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C6A15B] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Email</p>
                  <a href="mailto:hussainshakib629@gmail.com" className="text-xs text-neutral-300 hover:text-[#C6A15B] break-all">
                    hussainshakib629@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A15B] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Dispatch Hub</p>
                  <p className="text-xs text-neutral-300">Dhaka, Bangladesh (Nationwide Courier)</p>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/8801882896989"
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Support (+880 1882-896989)</span>
            </a>

            <div className="pt-2 border-t border-neutral-800 flex flex-wrap gap-2 text-xs">
              <a
                href="https://www.facebook.com/Hussain.Shakib.531"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#1877F2] text-white font-semibold hover:opacity-90"
              >
                Facebook
              </a>
              <a
                href="https://youtube.com/@mini_kids_animations?si=bsW0pnqIA2-6VlcR"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#FF0000] text-white font-semibold hover:opacity-90"
              >
                YouTube
              </a>
              <a
                href="https://www.facebook.com/Hussain.Shakib.531"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white font-semibold hover:opacity-90"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-[#E8E2D8] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4"
        >
          <h2 className="text-xl font-extrabold text-[#242424]">Send a Message</h2>

          {sentTicket && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              Message saved! Ticket reference: <strong className="font-mono">{sentTicket}</strong>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name *"
              className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your Email *"
              className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number (Optional)"
              className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm"
            />
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g. Guitar sizing, Order inquiry) *"
              className="h-11 px-3.5 rounded-xl border border-[#E8E2D8] text-sm"
            />
          </div>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message here..."
            className="w-full p-3.5 rounded-xl border border-[#E8E2D8] text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#171717] text-sm font-extrabold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Sending..." : "Submit Inquiry"}</span>
          </button>
        </form>
      </div>

      <section id="faq" className="bg-white border border-[#E8E2D8] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-xl font-extrabold text-[#242424]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#E8E2D8]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm text-[#242424] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#777777] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-[#777777] mt-2 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
