import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { CurrencyCode, LanguageCode, UserRole } from "@/types";

export const DEMO_UI_COOKIE = "gm_ui_state";

export interface DemoUiHint {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sellerId?: string;
  storeId?: string;
  lang: LanguageCode;
  curr: CurrencyCode;
  country: string;
  wishIds?: string[];
  cartCount?: number;
}

function normalizeHost(hostOrUrl?: string | null): string {
  if (!hostOrUrl) return "";
  const raw = hostOrUrl.trim().toLowerCase();
  try {
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return new URL(raw).hostname.toLowerCase();
    }
  } catch {
    // Fallback to host parsing below
  }
  return raw.replace(/^\[|\]$/g, "").split(":")[0];
}

export function isLocalHostname(hostOrUrl?: string | null): boolean {
  const host = normalizeHost(hostOrUrl);
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

/**
 * Demo Mode is permitted strictly for local development when:
 * 1) NEXT_PUBLIC_ENABLE_DEMO_MODE is explicitly "true",
 * 2) Live Supabase backend credentials are NOT configured, and
 * 3) Running in development OR served from a localhost origin (never live production domains).
 */
export function isDemoModeEnabled(
  serverHostHeader?: string | null,
  options?: { allowAppUrlFallback?: boolean }
): boolean {
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE !== "true") {
    return false;
  }
  if (isSupabaseConfigured()) {
    return false;
  }

  if (typeof window !== "undefined") {
    if (process.env.NODE_ENV === "development") return true;
    return isLocalHostname(window.location.hostname);
  }

  if (process.env.NODE_ENV === "development") {
    return true;
  }

  if (serverHostHeader) {
    return isLocalHostname(serverHostHeader);
  }

  if (options?.allowAppUrlFallback) {
    return isLocalHostname(process.env.NEXT_PUBLIC_APP_URL);
  }

  return false;
}
