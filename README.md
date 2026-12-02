# MelodyMart — Musical Instruments E-Commerce Platform (Bangladesh)

**Tagline:** *Your Music. Your Instruments. Your Melody.*

MelodyMart is a full-stack Next.js 16 (App Router) + TypeScript + Tailwind CSS + Prisma musical instrument e-commerce web application tailored for Bangladesh (`৳ BDT` pricing, 64 districts delivery calculation, English & বাংলা support, Cash on Delivery + integration-ready Bangladesh payment gateway architecture).

## Tech Stack
- **Frontend & Server:** Next.js 16.4 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database & ORM:** Prisma (`prisma/schema.prisma` using SQLite locally for zero-config startup; `prisma/schema.supabase.prisma` and 6 ordered SQL scripts in `supabase/sql/` included for PostgreSQL / Supabase deployment)
- **Authentication:** `bcryptjs` password hashing + HMAC-SHA256 JWT HTTP-only session cookies (`jose`) with role-based access control (`CUSTOMER`, `ADMIN`)
- **Visual Assets:** Custom hero stage photography, studio product visuals in `public/images/`, and brand logo (`src/components/MelodyMartLogo.tsx` & `public/images/melodymart-logo.png`)

## Key Features Implemented
- **Storefront Homepage (`/`)**: Hero carousel, 10 featured instrument categories, Featured Products, Special Offers banners, Best Sellers, New Arrivals, 12 Featured Brands (catalog examples only), Why Choose MelodyMart, clearly labeled Sample Demo Testimonials, Newsletter subscription, and Midnight Navy footer.
- **Shop & Catalog (`/shop`)**: Expandable category hierarchy (Guitars, Keyboards, Drums & Percussion, String Instruments, Audio Equipment, Accessories), multi-brand filter, BDT price range, minimum rating, stock & offer filters, sorting, and bilingual search (`EN` + common Bengali terms like `গিটার`, `পিয়ানো`, `ড্রাম`, `ভায়োলিন`, `মাইক্রোফোন`).
- **Product Details (`/products/[slug]`)**: Image gallery with hover zoom, SKU & model number, BDT pricing & discount badge, stock availability, technical specs table, warranty & delivery info, Add to Cart, Buy Now, Wishlist, Share link, Customer Reviews + submission form, Related Products, and Recently Viewed history.
- **Cart (`/cart`) & Multi-Step Checkout (`/checkout`)**: DB-persisted guest & user carts, quantity controls, coupon validation (`MELODY10`, `DHAKA500`, `WELCOME250`), 64 Bangladesh districts dropdown, delivery fee calculation (৳80 Dhaka / ৳150 nationwide / free over ৳25,000), COD + integration-ready bKash/Nagad/Rocket/SSLCommerz states (no simulated fake payments).
- **Order Tracking (`/track-order`)**: Real database lookup by Order ID + checkout phone number across all 7 statuses (`Order Placed` through `Delivered` / `Cancelled`). Sample demo order: `MM-2026-1001` / `+8801711223344`.
- **Customer Account (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/account`, `/wishlist`)**: Secure signup/login/logout, password reset flow, saved Bangladesh delivery addresses, order history, and synced wishlist.
- **Protected Admin Dashboard (`/admin`)**: Role-guarded (`ADMIN` only) overview metrics, product CRUD + local image upload (`/api/admin/upload`), category & brand creation, order status management, customer list, coupon & banner toggles, and review moderation.
- **Support & Policies (`/contact`, `/policies/[slug]`)**: Contact form saved to DB, placeholder support & WhatsApp links, FAQ accordion, and Shipping / Return / Privacy / Terms policies.

## Running Locally

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open `http://localhost:3000`.

## Production Readiness Notes
- This workspace runs in **Demo Store Mode** (`NEXT_PUBLIC_STORE_MODE="demo"`) with sample catalog listings, demo prices/stock, and clearly labeled sample reviews.
- Before launching live in Bangladesh:
  1. Run the 6 SQL files in `supabase/sql/` (`01` through `06`) inside Supabase SQL Editor, copy `prisma/schema.supabase.prisma` to `prisma/schema.prisma`, and set your Supabase `DATABASE_URL` in `.env` (then run `npx prisma generate`).
  2. Set a strong random `AUTH_SECRET` and update `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` before seeding production.
  3. Configure live/sandbox merchant credentials in `.env` for **SSLCommerz**, **bKash**, **Nagad**, or **Rocket** (see `.env.example`), and wire an SMTP provider for password reset emails.
