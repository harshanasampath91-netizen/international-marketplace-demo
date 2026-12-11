import type { UserRole } from "@/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

const rateBucket = new Map<string, { count: number; resetAt: number }>();

/**
 * Simple in-memory sliding window rate limiter for API routes & server actions.
 */
export function checkRateLimit(key: string, maxRequests = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

/**
 * Server-side permission verification and rate limiting helpers.
 * Client-safe input/file validation lives in ./validation.ts.
 */
export { validateUploadFile, sanitizeText } from "./validation";

/**
 * Server-side permission verification helper.
 * When Supabase is configured, queries user_roles using the authenticated session.
 */
export async function verifyServerRole(requiredRole: UserRole): Promise<{
  authorized: boolean;
  mode: "supabase" | "demo";
  userId?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { authorized: true, mode: "demo" };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { authorized: false, mode: "supabase" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { authorized: false, mode: "supabase" };

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const hasRole = roles?.some((r) => r.role === requiredRole || r.role === "super_admin");
  return { authorized: Boolean(hasRole), mode: "supabase", userId: user.id };
}
