-- ============================================================
-- MelodyMart Upgrade Migration: New Tables, Columns, RLS & Storage
-- Safe, non-destructive, preserves all existing data
-- ============================================================

-- 1. Enable RLS on all tables (backend Prisma connects as postgres/service owner)
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Address" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Brand" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductImage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InventoryLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Cart" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CartItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WishlistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Coupon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Banner" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NewsletterSubscriber" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SupportMessage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductVariant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ReturnRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StoreSetting" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ShippingZone" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminNotification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminAuditLog" ENABLE ROW LEVEL SECURITY;

-- 2. Public read-only policies ONLY for public storefront catalog tables
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'Product' AND policyname = 'Public read published products') THEN
    CREATE POLICY "Public read published products" ON "Product" FOR SELECT USING ("status" = 'PUBLISHED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'Category' AND policyname = 'Public read active categories') THEN
    CREATE POLICY "Public read active categories" ON "Category" FOR SELECT USING ("isActive" = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'Brand' AND policyname = 'Public read brands') THEN
    CREATE POLICY "Public read brands" ON "Brand" FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ProductImage' AND policyname = 'Public read product images') THEN
    CREATE POLICY "Public read product images" ON "ProductImage" FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ProductVariant' AND policyname = 'Public read product variants') THEN
    CREATE POLICY "Public read product variants" ON "ProductVariant" FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'Banner' AND policyname = 'Public read active banners') THEN
    CREATE POLICY "Public read active banners" ON "Banner" FOR SELECT USING ("isActive" = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'Review' AND policyname = 'Public read approved reviews') THEN
    CREATE POLICY "Public read approved reviews" ON "Review" FOR SELECT USING ("status" = 'APPROVED' AND "isHidden" = false);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ShippingZone' AND policyname = 'Public read active shipping zones') THEN
    CREATE POLICY "Public read active shipping zones" ON "ShippingZone" FOR SELECT USING ("isActive" = true);
  END IF;
END $$;

-- 3. Create Supabase Storage Buckets (idempotent)
INSERT INTO storage.buckets (id, name, public) VALUES
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('brand-logos', 'brand-logos', true),
  ('homepage-banners', 'homepage-banners', true),
  ('review-images', 'review-images', true)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read MelodyMart buckets') THEN
    CREATE POLICY "Public read MelodyMart buckets" ON storage.objects
      FOR SELECT USING (bucket_id IN ('product-images', 'category-images', 'brand-logos', 'homepage-banners', 'review-images'));
  END IF;
END $$;

-- 4. Seed Default Shipping Zones & Store Settings (preserving existing data)
INSERT INTO "ShippingZone" ("id", "name", "districtsJson", "feeBdt", "freeThresholdBdt", "estimatedDays", "courierName", "isActive") VALUES
  ('zone_dhaka', 'Dhaka Metro', '["Dhaka"]', 80, 25000, '1–2 business days', 'MelodyMart Express Dhaka', true),
  ('zone_suburb', 'Dhaka Suburbs (Gazipur / Narayanganj / Savar)', '["Gazipur","Narayanganj","Manikganj","Munshiganj","Narsingdi"]', 120, 25000, '2–3 business days', 'Steadfast / Pathao Courier', true),
  ('zone_nationwide', 'Nationwide Bangladesh (All Other Districts)', '[]', 150, 25000, '2–4 business days', 'Sundarban / Steadfast Nationwide', true)
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "StoreSetting" ("key", "value", "updatedAt") VALUES
  ('hero_headline_prefix', 'Find Your', CURRENT_TIMESTAMP),
  ('hero_headline_highlight', 'Perfect', CURRENT_TIMESTAMP),
  ('hero_headline_suffix', 'Sound.', CURRENT_TIMESTAMP),
  ('hero_description', 'Discover premium musical instruments and accessories to bring your musical ideas to life.', CURRENT_TIMESTAMP),
  ('hero_cta_primary', 'Explore Instruments', CURRENT_TIMESTAMP),
  ('hero_cta_secondary', 'Shop Best Sellers', CURRENT_TIMESTAMP),
  ('hero_image_url', '/images/hero/hero-stage.jpg', CURRENT_TIMESTAMP),
  ('announcement_text', 'Free Delivery Across Bangladesh', CURRENT_TIMESTAMP),
  ('about_summary', 'Your one-stop destination for premium musical instruments and professional audio equipment in Bangladesh.', CURRENT_TIMESTAMP),
  ('contact_phone', '+880 1234-567890 (Demo)', CURRENT_TIMESTAMP),
  ('contact_email', 'support@melodymart.example', CURRENT_TIMESTAMP),
  ('contact_address', 'Dhaka, Bangladesh', CURRENT_TIMESTAMP),
  ('low_stock_threshold', '5', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
