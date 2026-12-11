import { requireAuthenticatedSession } from "@/lib/security/route-guard";

export default async function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAuthenticatedSession("/seller/dashboard");
  return <>{children}</>;
}
