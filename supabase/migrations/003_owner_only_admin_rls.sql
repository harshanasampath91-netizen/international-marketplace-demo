-- =============================================================================
-- 003_owner_only_admin_rls.sql
-- Hardened Website Owner-Only Super Admin Controls & Approved-Seller Guards
-- Prepared for future Supabase backend integration (DO NOT run in Demo Mode)
-- =============================================================================

-- 1. Restrict current_seller_id() and current_store_id() strictly to APPROVED sellers
CREATE OR REPLACE FUNCTION public.current_seller_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.seller_profiles
  WHERE user_id = auth.uid()
    AND status = 'approved'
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
    AND sp.status = 'approved'
    AND st.is_active = true
  LIMIT 1;
$$;

-- 2. Prevent self-escalation on user_roles (users cannot assign themselves super_admin or change roles)
CREATE OR REPLACE FUNCTION public.guard_user_role_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow privileged migrations / service_role direct operations
  IF current_setting('role', true) = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NOT public.has_role('super_admin') THEN
    RAISE EXCEPTION 'Forbidden: Only the Website Owner (super_admin) can assign or modify user roles.';
  END IF;

  -- Prevent granting additional super_admin roles from normal authenticated client requests
  IF NEW.role = 'super_admin' THEN
    RAISE EXCEPTION 'Forbidden: super_admin role can only be provisioned via server migration or service_role.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_user_role_mutation ON public.user_roles;
CREATE TRIGGER trg_guard_user_role_mutation
  BEFORE INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_user_role_mutation();

-- 3. Prevent sellers from self-approving or altering commission / subscription billing columns
CREATE OR REPLACE FUNCTION public.guard_seller_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR public.has_role('super_admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- Force all new seller registrations to start in pending approval
    NEW.status := 'pending';
    NEW.custom_commission_rate := NULL;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.custom_commission_rate IS DISTINCT FROM OLD.custom_commission_rate
       OR NEW.subscription_plan IS DISTINCT FROM OLD.subscription_plan
       OR NEW.subscription_monthly_fee IS DISTINCT FROM OLD.subscription_monthly_fee
       OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status THEN
      RAISE EXCEPTION 'Forbidden: Sellers cannot modify approval status, commission rates, or subscription status.';
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_seller_profile_privileged_columns ON public.seller_profiles;
CREATE TRIGGER trg_guard_seller_profile_privileged_columns
  BEFORE INSERT OR UPDATE ON public.seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_seller_profile_privileged_columns();

-- 4. Owner-only Audit Logs Table & RLS
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_label TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only Super Admin reads audit logs" ON audit_logs;
CREATE POLICY "Only Super Admin reads audit logs"
  ON audit_logs FOR SELECT
  USING (public.has_role('super_admin'));

DROP POLICY IF EXISTS "Only Super Admin inserts audit logs" ON audit_logs;
CREATE POLICY "Only Super Admin inserts audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (public.has_role('super_admin'));
