import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "./client";
import { isDemoModeEnabled } from "@/lib/security/demo-mode";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const hostHeader = request.headers.get("host") ?? request.nextUrl.hostname;

  const isAdminApi = path.startsWith("/api/admin");
  const isAdminPage = path.startsWith("/admin");
  const isSellerDashboard = path.startsWith("/seller/dashboard");
  const isCustomerAccount = path.startsWith("/account");
  const isProtectedPath = isAdminApi || isAdminPage || isSellerDashboard || isCustomerAccount;

  if (!isSupabaseConfigured()) {
    if (isDemoModeEnabled(hostHeader)) {
      return supabaseResponse;
    }

    if (isAdminApi) {
      return NextResponse.json(
        { error: "Forbidden: Website Owner authorization required." },
        { status: 403 }
      );
    }

    if (isProtectedPath) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/auth/login";
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }

    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedPath && !user) {
    if (isAdminApi) {
      return NextResponse.json({ error: "Unauthorized: Sign in required." }, { status: 401 });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isAdminPage || isAdminApi || isSellerDashboard)) {
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const roleSet = new Set((roles ?? []).map((r) => r.role));
    const ownerEmail = process.env.PLATFORM_OWNER_EMAIL?.trim().toLowerCase();
    const isOwner =
      roleSet.has("super_admin") &&
      (!ownerEmail || (user.email?.toLowerCase() ?? "") === ownerEmail);

    if ((isAdminPage || isAdminApi) && !isOwner) {
      if (isAdminApi) {
        return NextResponse.json(
          { error: "Forbidden: Website Owner access only." },
          { status: 403 }
        );
      }
      const deniedUrl = request.nextUrl.clone();
      deniedUrl.pathname = "/unauthorized";
      return NextResponse.redirect(deniedUrl);
    }

    if (isSellerDashboard && !isOwner) {
      if (!roleSet.has("seller")) {
        const deniedUrl = request.nextUrl.clone();
        deniedUrl.pathname = "/unauthorized";
        return NextResponse.redirect(deniedUrl);
      }
      const { data: sellerProfile } = await supabase
        .from("seller_profiles")
        .select("status")
        .eq("user_id", user.id)
        .maybeSingle();

      if (sellerProfile?.status !== "approved") {
        const deniedUrl = request.nextUrl.clone();
        deniedUrl.pathname = "/unauthorized";
        return NextResponse.redirect(deniedUrl);
      }
    }
  }

  return supabaseResponse;
}
