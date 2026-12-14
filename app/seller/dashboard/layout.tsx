import { requireRoleSession } from "@/lib/security/route-guard";

export default async function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  await requireRoleSession("seller", "/seller/dashboard", { requireApprovedSeller: true });
  return <>{children}</>;
}
