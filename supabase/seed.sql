-- =============================================================================
-- seed.sql
-- Initial Seed Data for International Multi-Vendor Marketplace Platform
-- =============================================================================

INSERT INTO platform_settings (
  id, brand_name, logo_text, tagline, announcement_text,
  default_language, default_currency, default_commission_model,
  default_commission_percent, default_commission_fixed,
  seller_subscription_monthly_fee, free_seller_registration, demo_payments_only
) VALUES (
  'global',
  'International Marketplace Demo',
  'GLOBALIA',
  'Discover Stores. Shop Globally. Sell Everywhere.',
  'DEMO MARKETPLACE • Multi-Vendor Stores • Multi-Currency & RTL Arabic Support',
  'en', 'USD', 'percentage', 10.00, 0.00, 0.00, true, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO languages (code, name, native_name, direction, is_active, is_default) VALUES
  ('en', 'English', 'English', 'ltr', true, true),
  ('si', 'Sinhala', 'සිංහල', 'ltr', true, false),
  ('ta', 'Tamil', 'தமிழ்', 'ltr', true, false),
  ('ar', 'Arabic', 'العربية', 'rtl', true, false),
  ('fr', 'French', 'Français', 'ltr', true, false),
  ('es', 'Spanish', 'Español', 'ltr', true, false),
  ('de', 'German', 'Deutsch', 'ltr', true, false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO currencies (code, name, symbol, decimal_places, is_active, is_base) VALUES
  ('USD', 'US Dollar', '$', 2, true, true),
  ('LKR', 'Sri Lankan Rupee', 'Rs.', 2, true, false),
  ('AED', 'UAE Dirham', 'AED ', 2, true, false),
  ('EUR', 'Euro', '€', 2, true, false),
  ('GBP', 'British Pound', '£', 2, true, false),
  ('AUD', 'Australian Dollar', 'A$', 2, true, false),
  ('CAD', 'Canadian Dollar', 'C$', 2, true, false),
  ('INR', 'Indian Rupee', '₹', 2, true, false),
  ('SAR', 'Saudi Riyal', 'SAR ', 2, true, false),
  ('SGD', 'Singapore Dollar', 'S$', 2, true, false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO exchange_rates (base_currency, target_currency, rate, source) VALUES
  ('USD', 'USD', 1.00000000, 'system_base'),
  ('USD', 'LKR', 298.50000000, 'admin_manual'),
  ('USD', 'AED', 3.67250000, 'admin_manual'),
  ('USD', 'EUR', 0.92000000, 'admin_manual'),
  ('USD', 'GBP', 0.78500000, 'admin_manual'),
  ('USD', 'AUD', 1.52000000, 'admin_manual'),
  ('USD', 'CAD', 1.38000000, 'admin_manual'),
  ('USD', 'INR', 84.40000000, 'admin_manual'),
  ('USD', 'SAR', 3.75000000, 'admin_manual'),
  ('USD', 'SGD', 1.34000000, 'admin_manual')
ON CONFLICT (base_currency, target_currency) DO NOTHING;

INSERT INTO countries (code, name, native_name, dial_code, default_currency, suggested_language, flag_emoji, shipping_supported, cod_supported, is_active) VALUES
  ('US', 'United States', 'United States', '+1', 'USD', 'en', '🇺🇸', true, false, true),
  ('LK', 'Sri Lanka', 'ශ්‍රී ලංකාව', '+94', 'LKR', 'si', '🇱🇰', true, true, true),
  ('AE', 'United Arab Emirates', 'الإمارات', '+971', 'AED', 'ar', '🇦🇪', true, true, true),
  ('GB', 'United Kingdom', 'United Kingdom', '+44', 'GBP', 'en', '🇬🇧', true, false, true),
  ('DE', 'Germany', 'Deutschland', '+49', 'EUR', 'de', '🇩🇪', true, false, true),
  ('FR', 'France', 'France', '+33', 'EUR', 'fr', '🇫🇷', true, false, true),
  ('ES', 'Spain', 'España', '+34', 'EUR', 'es', '🇪🇸', true, false, true),
  ('IN', 'India', 'भारत', '+91', 'INR', 'ta', '🇮🇳', true, true, true),
  ('SG', 'Singapore', 'Singapore', '+65', 'SGD', 'en', '🇸🇬', true, false, true),
  ('AU', 'Australia', 'Australia', '+61', 'AUD', 'en', '🇦🇺', true, false, true),
  ('CA', 'Canada', 'Canada', '+1', 'CAD', 'en', '🇨🇦', true, false, true),
  ('SA', 'Saudi Arabia', 'السعودية', '+966', 'SAR', 'ar', '🇸🇦', true, true, true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO categories (slug, name, description, icon_name, show_in_nav, is_featured, sort_order) VALUES
  ('fashion', 'Fashion & Apparel', 'Contemporary clothing, tailored outerwear, and footwear from global boutiques.', 'Shirt', true, true, 1),
  ('electronics', 'Electronics & Audio', 'Flagship audio, smart devices, and precision accessories.', 'Cpu', true, true, 2),
  ('home-living', 'Home & Living', 'Minimalist furniture, ceramics, lighting, and artisanal homeware.', 'Lamp', true, true, 3),
  ('beauty-care', 'Beauty & Skincare', 'Botanical skincare, clean cosmetics, and luxury fragrances.', 'Sparkles', true, true, 4),
  ('sports-outdoor', 'Sports & Outdoor', 'Performance athletic gear, cycling equipment, and recovery tools.', 'Dumbbell', true, true, 5),
  ('accessories', 'Watches & Accessories', 'Leather goods, horology, eyewear, and travel carry.', 'Watch', true, true, 6),
  ('wellness-tea', 'Gourmet & Wellness', 'Single-origin teas, artisan coffee, and organic pantry staples.', 'Coffee', true, true, 7),
  ('workspace', 'Desk & Studio', 'Ergonomic workspace tools, mechanical keyboards, and lighting.', 'Monitor', true, true, 8)
ON CONFLICT (slug) DO NOTHING;
