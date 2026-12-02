-- ============================================================
-- MelodyMart Supabase SQL File 6 of 6: Seed Coupons, Banners, Demo Users & Order
-- Paste into Supabase SQL Editor and click RUN
-- ============================================================

-- 1. Demo Discount Coupons
INSERT INTO "Coupon" ("id", "code", "description", "discountType", "discountValue", "minOrderBdt", "maxDiscountBdt", "isActive") VALUES
  ('cpn_melody10', 'MELODY10', '10% off on orders above ৳5,000 (up to ৳3,000)', 'PERCENT', 10, 5000, 3000, true),
  ('cpn_dhaka500', 'DHAKA500', 'Flat ৳500 off on orders above ৳8,000', 'FIXED', 500, 8000, 500, true),
  ('cpn_welcome250', 'WELCOME250', 'Flat ৳250 off for new musicians (min ৳2,000)', 'FIXED', 250, 2000, 250, true)
ON CONFLICT ("code") DO NOTHING;

-- 2. Homepage Promo Banners
INSERT INTO "Banner" ("id", "title", "subtitle", "ctaText", "ctaLink", "imageUrl", "theme", "placement", "isActive", "sortOrder") VALUES
  ('bnr_guitars', 'Up to 30% OFF on Selected Guitars', 'Acoustic, electric, and bass deals for Bangladesh musicians.', 'Shop Now', '/shop?category=guitars&offer=true', '/images/products/electric-guitar.jpg', 'navy', 'promo_grid', true, 1),
  ('bnr_audio', 'Premium Audio — Better Sound, Better You', 'Studio headphones, condenser microphones, and monitors.', 'Shop Now', '/shop?category=audio-equipment', '/images/products/headphones.jpg', 'blue', 'promo_grid', true, 2),
  ('bnr_keys', 'Special Offer on Keyboards', 'Weighted digital pianos & portable 61-key workstations.', 'Shop Now', '/shop?category=keyboards', '/images/products/digital-keyboard.svg', 'gold', 'promo_grid', true, 3)
ON CONFLICT ("id") DO NOTHING;

-- 3. Demo Testimonials (explicitly marked isDemo = true)
INSERT INTO "Review" ("id", "productId", "authorName", "authorCity", "rating", "comment", "isDemo", "status") VALUES
  ('rev_demo_1', 'prd_f310', 'Rahat Hasan', 'Dhaka', 5, 'MelodyMart sample testimonial: Got my acoustic guitar safely packed with fast courier delivery. Great tone right out of the box!', true, 'APPROVED'),
  ('rev_demo_2', 'prd_m50x', 'Nusrat Jahan', 'Chattogram', 5, 'MelodyMart sample testimonial: Great studio collection and responsive support team. Will shop again for recording gear!', true, 'APPROVED'),
  ('rev_demo_3', 'prd_cts300', 'Imran Hossain', 'Sylhet', 5, 'MelodyMart sample testimonial: Clean BDT pricing, authentic specs, and smooth nationwide ordering experience.', true, 'APPROVED')
ON CONFLICT ("id") DO NOTHING;

-- 4. Admin & Demo Customer Accounts (Passwords hashed with bcrypt)
-- Admin login: admin@melodymart.example / MelodyAdmin#2026 (Change password after login!)
-- Demo user login: musician@melodymart.example / MelodyUser#2026
INSERT INTO "User" ("id", "name", "email", "phone", "passwordHash", "role") VALUES
  ('usr_admin_1', 'MelodyMart Admin', 'admin@melodymart.example', '+8801700000001', '$2b$10$kakKajIQhlk7cq5oV9C8DuTUfteGL/9klcH9GS./oemTdEyvRwFci', 'ADMIN'),
  ('usr_demo_1', 'Arif Rahman (Demo Customer)', 'musician@melodymart.example', '+8801711223344', '$2b$10$B7ekwnxygi3LzQGg2BAhSeln5M8oGxOugG.IrxYWPR9RNNr2gxqkW', 'CUSTOMER')
ON CONFLICT ("email") DO NOTHING;

-- 5. Sample Trackable Demo Order (MM-2026-1001 / +8801711223344)
INSERT INTO "Order" ("id", "orderNumber", "userId", "customerName", "customerPhone", "customerEmail", "deliveryAddress", "district", "cityArea", "postalCode", "status", "subtotalBdt", "discountBdt", "deliveryFeeBdt", "totalBdt") VALUES
  ('ord_demo_1', 'MM-2026-1001', 'usr_demo_1', 'Arif Rahman (Demo)', '+8801711223344', 'musician@melodymart.example', 'House 14, Road 7, Dhanmondi', 'Dhaka', 'Dhanmondi', '1209', 'PROCESSING', 16900, 0, 80, 16980)
ON CONFLICT ("orderNumber") DO NOTHING;

INSERT INTO "OrderItem" ("id", "orderId", "productId", "productName", "sku", "imageUrl", "quantity", "unitPriceBdt", "totalPriceBdt") VALUES
  ('orit_demo_1', 'ord_demo_1', 'prd_f310', 'Yamaha F310 Acoustic Guitar (Demo)', 'MM-YAM-F310', '/images/products/acoustic-guitar.jpg', 1, 16900, 16900)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Payment" ("id", "orderId", "method", "status", "amountBdt") VALUES
  ('pay_demo_1', 'ord_demo_1', 'COD', 'PENDING', 16980)
ON CONFLICT ("id") DO NOTHING;
