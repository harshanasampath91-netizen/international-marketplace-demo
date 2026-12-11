import { requireAuthenticatedSession } from "@/lib/security/route-guard";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAuthenticatedSession("/admin");
  return <>{children}</>;
}
