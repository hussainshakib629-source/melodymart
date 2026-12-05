import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const POLICIES: Record<string, { title: string; sections: { heading: string; body: string }[] }> = {
  shipping: {
    title: "Shipping Policy (Bangladesh)",
    sections: [
      {
        heading: "Nationwide Delivery Coverage",
        body: "MelodyMart delivers musical instruments and audio equipment across all 64 districts of Bangladesh using padded, shock-resistant instrument packaging.",
      },
      {
        heading: "Delivery Fees & Timelines",
        body: "Delivery fees and free shipping thresholds are dynamically calculated by zone (Dhaka Metro, Dhaka Suburbs, and Nationwide Bangladesh).",
      },
    ],
  },
  returns: {
    title: "Return & Refund Policy",
    sections: [
      {
        heading: "7-Day Inspection & Return Window",
        body: "Unused instruments in original sealed accessories and packaging may be requested for return within 7 days if damaged in transit or different from the ordered model.",
      },
      {
        heading: "Refund Processing",
        body: "Approved refunds are processed via original payment method or bank/MFS transfer after warehouse verification.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information We Collect",
        body: "We collect only the customer name, phone number, email, and delivery address necessary to fulfill orders, verify order tracking, and manage customer accounts. Passwords are always hashed with bcrypt.",
      },
      {
        heading: "Payment Security",
        body: "Card and mobile financial service (bKash, Nagad, Rocket, SSLCommerz) credentials are handled strictly through server-side merchant integrations.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Demo Store & Catalog Disclaimer",
        body: "MelodyMart currently operates in demo storefront mode with sample product listings, prices in BDT, stock levels, and clearly labeled demo testimonials. Brand names appear strictly as catalog examples.",
      },
      {
        heading: "Orders & Pricing",
        body: "All prices are listed in Bangladeshi Taka (৳ BDT) and are subject to inventory availability at the time of checkout.",
      },
    ],
  },
};

export async function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) return { title: "Policy Not Found" };
  return {
    title: policy.title,
    description: policy.sections[0]?.body.slice(0, 155),
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white border border-[#E8E2D8] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242424]">{policy.title}</h1>
        <div className="space-y-5">
          {policy.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h2 className="text-base font-bold text-[#242424]">{sec.heading}</h2>
              <p className="text-sm text-[#777777] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
        <div className="pt-4 border-t border-[#E8E2D8]">
          <Link href="/shop" className="text-sm font-bold text-[#C6A15B] hover:underline">
            ← Back to Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
