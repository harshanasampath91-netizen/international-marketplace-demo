import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/permissions";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`health:${ip}`, 60, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  return NextResponse.json({
    status: "ok",
    mode: isSupabaseConfigured() ? "supabase" : "interactive_demo",
    timestamp: new Date().toISOString(),
  });
}
