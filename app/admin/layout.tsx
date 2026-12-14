import { requireRoleSession } from "@/lib/security/route-guard";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRoleSession("super_admin", "/admin");
  return <>{children}</>;
}
