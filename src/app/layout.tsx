import React from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { StorefrontChrome } from "@/components/StorefrontChrome";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://melodymart-umber.vercel.app";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MelodyMart | Musical Instruments & Studio Equipment Store — Bangladesh",
    template: "%s | MelodyMart Bangladesh",
  },
  description:
    "Your Music. Your Instruments. Your Melody. Shop acoustic & electric guitars, digital pianos, drums, violins, microphones, audio interfaces, and musical accessories across Bangladesh in BDT.",
  keywords: [
    "MelodyMart",
    "musical instruments Bangladesh",
    "guitar price in Bangladesh",
    "keyboard digital piano BD",
    "studio microphone Bangladesh",
    "drums Dhaka",
    "audio interface Bangladesh",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "MelodyMart",
    title: "MelodyMart | Musical Instruments & Studio Equipment Store — Bangladesh",
    description:
      "Shop acoustic & electric guitars, digital pianos, drums, studio microphones, and audio gear across Bangladesh in BDT.",
    images: [
      {
        url: "/images/hero/hero-stage.jpg",
        width: 1200,
        height: 630,
        alt: "MelodyMart Musical Instruments Storefront",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MelodyMart | Musical Instruments Store — Bangladesh",
    description:
      "Premium guitars, digital pianos, drums, studio mics & audio gear across Bangladesh in BDT.",
    images: ["/images/hero/hero-stage.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "MusicStore",
    name: "MelodyMart",
    url: siteUrl,
    logo: `${siteUrl}/images/melodymart-logo.png`,
    telephone: "+8801882896989",
    email: "hussainshakib629@gmail.com",
    priceRange: "BDT",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
    sameAs: [
      "https://www.facebook.com/Hussain.Shakib.531",
      "https://youtube.com/@mini_kids_animations?si=bsW0pnqIA2-6VlcR",
    ],
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F4ED] text-[#242424] overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(storeSchema).replace(/</g, "\\u003c"),
          }}
        />
        <StoreProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
