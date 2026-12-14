import { NextResponse } from "next/server";
import type { SellerStatus, UserRole } from "@/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isDemoModeEnabled } from "./demo-mode";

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
 * Client-safe input/file validation re-export.
 */
export { validateUploadFile, sanitizeText } from "./validation";

export interface ServerRoleCheckResult {
  authorized: boolean;
  authenticated: boolean;
  mode: "supabase" | "demo" | "locked";
  userId?: string;
  role?: UserRole;
  sellerStatus?: SellerStatus;
  reason?: string;
}

/**
 * Server-side permission verification helper.
 * Never trusts client headers, query flags, or localStorage role values.
 */
export async function verifyServerRole(
  requiredRole: UserRole,
  options?: {
    hostname?: string | null;
    requireApprovedSeller?: boolean;
  }
): Promise<ServerRoleCheckResult> {
  if (!isSupabaseConfigured()) {
    if (isDemoModeEnabled(options?.hostname)) {
      return {
        authorized: true,
        authenticated: false,
        mode: "demo",
      };
    }
    return {
      authorized: false,
      authenticated: false,
      mode: "locked",
      reason: "Server authentication is required outside local demo mode.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      authorized: false,
      authenticated: false,
      mode: "locked",
      reason: "Unable to initialize server auth client.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      authenticated: false,
      mode: "supabase",
      reason: "Authentication required.",
    };
  }

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const userRoles = new Set((roles ?? []).map((r) => r.role as UserRole));
  const isSuperAdmin = userRoles.has("super_admin");
  const ownerEmail = process.env.PLATFORM_OWNER_EMAIL?.trim().toLowerCase();
  const matchesOwnerEmail =
    !ownerEmail || (user.email?.toLowerCase() ?? "") === ownerEmail;

  if (requiredRole === "super_admin") {
    if (!isSuperAdmin || !matchesOwnerEmail) {
      return {
        authorized: false,
        authenticated: true,
        mode: "supabase",
        userId: user.id,
        role: userRoles.has("seller") ? "seller" : "customer",
        reason: "Access restricted exclusively to the Website Owner (Super Admin).",
      };
    }
    return {
      authorized: true,
      authenticated: true,
      mode: "supabase",
      userId: user.id,
      role: "super_admin",
    };
  }

  if (requiredRole === "seller") {
    if (isSuperAdmin && matchesOwnerEmail) {
      return {
        authorized: true,
        authenticated: true,
        mode: "supabase",
        userId: user.id,
        role: "super_admin",
      };
    }
    if (!userRoles.has("seller")) {
      return {
        authorized: false,
        authenticated: true,
        mode: "supabase",
        userId: user.id,
        role: "customer",
        reason: "Seller role required.",
      };
    }

    const requireApproved = options?.requireApprovedSeller ?? true;
    const { data: sellerProfile } = await supabase
      .from("seller_profiles")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();

    const sellerStatus = sellerProfile?.status as SellerStatus | undefined;
    if (requireApproved && sellerStatus !== "approved") {
      return {
        authorized: false,
        authenticated: true,
        mode: "supabase",
        userId: user.id,
        role: "seller",
        sellerStatus,
        reason: "Your seller account must be approved by the Website Owner before accessing Seller Studio.",
      };
    }

    return {
      authorized: true,
      authenticated: true,
      mode: "supabase",
      userId: user.id,
      role: "seller",
      sellerStatus,
    };
  }

  return {
    authorized: true,
    authenticated: true,
    mode: "supabase",
    userId: user.id,
    role: isSuperAdmin && matchesOwnerEmail ? "super_admin" : userRoles.has("seller") ? "seller" : "customer",
  };
}

/**
 * Reusable guard for every /api/admin/* endpoint.
 */
export async function requireAdminApiAccess(request: Request): Promise<
  | { authorized: true; result: ServerRoleCheckResult }
  | { authorized: false; response: NextResponse }
> {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`admin-api:${ip}`, 60, 60_000)) {
    return {
      authorized: false,
      response: NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 }),
    };
  }

  const hostHeader = request.headers.get("host");
  const result = await verifyServerRole("super_admin", { hostname: hostHeader });

  if (!result.authorized) {
    const status = result.authenticated ? 403 : 401;
    return {
      authorized: false,
      response: NextResponse.json(
        { error: result.reason ?? "Forbidden: Website Owner access required" },
        { status }
      ),
    };
  }

  return { authorized: true, result };
}
