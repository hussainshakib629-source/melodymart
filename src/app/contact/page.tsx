"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Send, ChevronDown } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

const FAQS = [
  {
    q: "How long does delivery take across Bangladesh?",
    a: "Inside Dhaka metro, standard courier delivery typically takes 1–2 business days (৳80). Outside Dhaka across all 64 districts, delivery takes 2–4 business days (৳150). Orders over ৳25,000 qualify for free delivery.",
  },
  {
    q: "Which payment methods are supported?",
    a: "Cash on Delivery (COD) is active right away. bKash, Nagad, Rocket, and SSLCommerz / VISA / Mastercard are built integration-ready and activate once live merchant gateway credentials are configured.",
  },
  {
    q: "Are instruments inspected before dispatch?",
    a: "In production operations, guitars, keyboards, violins, and audio equipment undergo a pre-shipment check and protective foam packaging before leaving our Dhaka dispatch center.",
  },
  {
    q: "How can I track or return an order?",
    a: "Use our Track Order page with your Order ID and checkout phone number. Unopened or defective items follow our Return & Refund Policy within 7 days of delivery.",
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
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-[#101827]">Customer Support &amp; Contact</h1>
        <p className="text-sm text-slate-600">
          Need advice choosing an instrument, checking stock, or tracking a shipment in Bangladesh? Reach out below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Details + WhatsApp */}
        <div className="space-y-4">
          <div className="bg-[#101827] text-white rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-[#F5B942]">Get in Touch</h2>
            <p className="text-xs text-slate-300">
              Placeholder contact details are shown below until live store details are configured.
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#F5B942] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Phone Support (Placeholder)</p>
                  <p className="text-xs text-slate-300">+880 1234-567890 (10 AM – 8 PM)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#F5B942] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Email</p>
                  <p className="text-xs text-slate-300">support@melodymart.example</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#F5B942] mt-1 shrink-0" />
                <div>
                  <p className="font-bold">Dispatch Hub</p>
                  <p className="text-xs text-slate-300">Dhaka, Bangladesh (Nationwide Courier)</p>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/8801234567890"
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Support (Placeholder)</span>
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4"
        >
          <h2 className="text-xl font-extrabold text-[#101827]">Send a Message</h2>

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
              className="h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your Email *"
              className="h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number (Optional)"
              className="h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g. Guitar sizing, Order inquiry) *"
              className="h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message here..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Sending..." : "Submit Inquiry"}</span>
          </button>
        </form>
      </div>

      {/* FAQ Section */}
      <section id="faq" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-xl font-extrabold text-[#101827]">Frequently Asked Questions</h2>
        <div className="divide-y divide-slate-200">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm text-[#101827] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
