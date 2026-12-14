import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { UserRole } from "@/types";
import { isDemoModeEnabled } from "./demo-mode";
import { verifyServerRole } from "./permissions";

export async function requireAuthenticatedSession(redirectPath: string) {
  const hdrs = await headers();
  const host = hdrs.get("host");

  if (!isSupabaseConfigured()) {
    if (isDemoModeEnabled(host)) {
      return;
    }
    redirect(`/auth/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/auth/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/auth/login?redirect=${encodeURIComponent(redirectPath)}`);
  }
}

export async function requireRoleSession(
  requiredRole: UserRole,
  redirectPath: string,
  options?: { requireApprovedSeller?: boolean }
) {
  const hdrs = await headers();
  const host = hdrs.get("host");

  const result = await verifyServerRole(requiredRole, {
    hostname: host,
    requireApprovedSeller: options?.requireApprovedSeller,
  });

  if (result.authorized) {
    return result;
  }

  if (!result.authenticated) {
    redirect(`/auth/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  redirect("/unauthorized");
}
