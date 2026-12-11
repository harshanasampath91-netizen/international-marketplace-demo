-- =============================================================================
-- 002_rls_policies.sql
-- Strict Row Level Security (RLS) for Multi-Vendor Marketplace Isolation
-- =============================================================================

-- Helper functions evaluated on the database server (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.has_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.current_seller_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.seller_profiles
  WHERE user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_store_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT st.id
  FROM public.seller_stores st
  JOIN public.seller_profiles sp ON sp.id = st.seller_id
  WHERE sp.user_id = auth.uid()
  LIMIT 1;
$$;

-- Enable RLS across all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotional_banners ENABLE ROW LEVEL SECURITY;

-- Public Read Reference Tables (Super Admin writes)
CREATE POLICY "Public read countries" ON countries FOR SELECT USING (true);
CREATE POLICY "Admin manage countries" ON countries FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read languages" ON languages FOR SELECT USING (true);
CREATE POLICY "Admin manage languages" ON languages FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read currencies" ON currencies FOR SELECT USING (true);
CREATE POLICY "Admin manage currencies" ON currencies FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read exchange_rates" ON exchange_rates FOR SELECT USING (true);
CREATE POLICY "Admin manage exchange_rates" ON exchange_rates FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read categories" ON categories FOR SELECT USING (is_active = true OR has_role('super_admin'));
CREATE POLICY "Admin manage categories" ON categories FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read platform_settings" ON platform_settings FOR SELECT USING (true);
CREATE POLICY "Admin manage platform_settings" ON platform_settings FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Public read banners" ON promotional_banners FOR SELECT USING (is_active = true OR has_role('super_admin'));
CREATE POLICY "Admin manage banners" ON promotional_banners FOR ALL USING (has_role('super_admin'));

-- Profiles & User Roles
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users read own roles" ON user_roles FOR SELECT USING (user_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Admin manage roles" ON user_roles FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Customer manage own profile" ON customer_profiles FOR ALL USING (user_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Customer manage own addresses" ON addresses FOR ALL USING (user_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Customer manage own wishlist" ON wishlists FOR ALL USING (customer_id = auth.uid() OR has_role('super_admin'));

-- Seller Profiles & Stores
CREATE POLICY "Seller read own profile or admin" ON seller_profiles FOR SELECT USING (user_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Seller register own profile" ON seller_profiles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Seller update own profile or admin" ON seller_profiles FOR UPDATE USING (user_id = auth.uid() OR has_role('super_admin'));

CREATE POLICY "Public read active stores" ON seller_stores FOR SELECT USING (is_active = true OR id = current_store_id() OR has_role('super_admin'));
CREATE POLICY "Seller manage own store" ON seller_stores FOR ALL USING (seller_id = current_seller_id() OR has_role('super_admin'));

CREATE POLICY "Public read store settings" ON seller_store_settings FOR SELECT USING (true);
CREATE POLICY "Seller manage own store settings" ON seller_store_settings FOR ALL USING (store_id = current_store_id() OR has_role('super_admin'));

CREATE POLICY "Public read shipping zones" ON shipping_zones FOR SELECT USING (true);
CREATE POLICY "Seller manage own shipping zones" ON shipping_zones FOR ALL USING (store_id = current_store_id() OR has_role('super_admin'));

CREATE POLICY "Public read delivery methods" ON delivery_methods FOR SELECT USING (true);
CREATE POLICY "Seller manage own delivery methods" ON delivery_methods FOR ALL USING (store_id = current_store_id() OR has_role('super_admin'));

-- Products & Inventory (Strictly isolated per seller store)
CREATE POLICY "Public read active products" ON products FOR SELECT USING (status = 'active' OR store_id = current_store_id() OR has_role('super_admin'));
CREATE POLICY "Seller manage own products" ON products FOR ALL USING (store_id = current_store_id() OR has_role('super_admin'));

CREATE POLICY "Public read product categories" ON product_categories FOR SELECT USING (true);
CREATE POLICY "Seller manage own product categories" ON product_categories FOR ALL USING (
  EXISTS (SELECT 1 FROM products p WHERE p.id = product_id AND p.store_id = current_store_id())
  OR has_role('super_admin')
);

CREATE POLICY "Public read product images" ON product_images FOR SELECT USING (true);
CREATE POLICY "Seller manage own product images" ON product_images FOR ALL USING (
  EXISTS (SELECT 1 FROM products p WHERE p.id = product_id AND p.store_id = current_store_id())
  OR has_role('super_admin')
);

CREATE POLICY "Public read product variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Seller manage own product variants" ON product_variants FOR ALL USING (
  EXISTS (SELECT 1 FROM products p WHERE p.id = product_id AND p.store_id = current_store_id())
  OR has_role('super_admin')
);

CREATE POLICY "Public read inventory" ON inventory FOR SELECT USING (true);
CREATE POLICY "Seller manage own inventory" ON inventory FOR ALL USING (
  EXISTS (SELECT 1 FROM products p WHERE p.id = product_id AND p.store_id = current_store_id())
  OR has_role('super_admin')
);

-- Reviews
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Customer write own reviews" ON reviews FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Customer edit own reviews" ON reviews FOR UPDATE USING (customer_id = auth.uid() OR has_role('super_admin'));

-- Carts
CREATE POLICY "Customer manage own cart" ON carts FOR ALL USING (customer_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Customer manage own cart items" ON cart_items FOR ALL USING (
  EXISTS (SELECT 1 FROM carts c WHERE c.id = cart_id AND c.customer_id = auth.uid())
  OR has_role('super_admin')
);

-- Orders, Seller Sub-Orders & Shipments
CREATE POLICY "Customer read own parent orders" ON orders FOR SELECT USING (customer_id = auth.uid() OR has_role('super_admin'));
CREATE POLICY "Customer create own orders" ON orders FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Admin manage orders" ON orders FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Seller or customer read relevant sub-orders" ON seller_orders FOR SELECT USING (
  customer_id = auth.uid() OR store_id = current_store_id() OR has_role('super_admin')
);
CREATE POLICY "Seller update own sub-orders" ON seller_orders FOR UPDATE USING (
  store_id = current_store_id() OR has_role('super_admin')
);

CREATE POLICY "Read relevant order items" ON order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM seller_orders so
    WHERE so.id = seller_order_id
      AND (so.customer_id = auth.uid() OR so.store_id = current_store_id() OR has_role('super_admin'))
  )
);

CREATE POLICY "Read relevant shipments" ON shipments FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM seller_orders so
    WHERE so.id = seller_order_id
      AND (so.customer_id = auth.uid() OR so.store_id = current_store_id() OR has_role('super_admin'))
  )
);
CREATE POLICY "Seller manage own shipments" ON shipments FOR ALL USING (
  store_id = current_store_id() OR has_role('super_admin')
);

CREATE POLICY "Read relevant shipment events" ON shipment_events FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM shipments sh
    JOIN seller_orders so ON so.id = sh.seller_order_id
    WHERE sh.id = shipment_id
      AND (so.customer_id = auth.uid() OR so.store_id = current_store_id() OR has_role('super_admin'))
  )
);
CREATE POLICY "Seller add own shipment events" ON shipment_events FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM shipments sh
    WHERE sh.id = shipment_id AND (sh.store_id = current_store_id() OR has_role('super_admin'))
  )
);

-- Financials & Notifications
CREATE POLICY "Admin or owner read payment transactions" ON payment_transactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND o.customer_id = auth.uid())
  OR has_role('super_admin')
);
CREATE POLICY "Admin manage payment transactions" ON payment_transactions FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Seller read own commissions" ON commissions FOR SELECT USING (store_id = current_store_id() OR has_role('super_admin'));
CREATE POLICY "Admin manage commissions" ON commissions FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Seller read own earnings" ON seller_earnings FOR SELECT USING (seller_id = current_seller_id() OR has_role('super_admin'));
CREATE POLICY "Admin manage earnings" ON seller_earnings FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Seller read and request own payouts" ON seller_payouts FOR SELECT USING (seller_id = current_seller_id() OR has_role('super_admin'));
CREATE POLICY "Seller create own payout request" ON seller_payouts FOR INSERT WITH CHECK (seller_id = current_seller_id());
CREATE POLICY "Admin manage payouts" ON seller_payouts FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Seller read own subscription" ON subscriptions FOR SELECT USING (seller_id = current_seller_id() OR has_role('super_admin'));
CREATE POLICY "Admin manage subscriptions" ON subscriptions FOR ALL USING (has_role('super_admin'));

CREATE POLICY "Users manage own notifications" ON notifications FOR ALL USING (user_id = auth.uid() OR has_role('super_admin'));
