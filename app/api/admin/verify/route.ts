import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/security/permissions";

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) {
    return access.response;
  }

  return NextResponse.json({
    authorized: true,
    mode: access.result.mode,
    role: access.result.role ?? "super_admin",
    timestamp: new Date().toISOString(),
  });
}
