import { requireAuthenticatedSession } from "@/lib/security/route-guard";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  await requireAuthenticatedSession("/account");
  return <>{children}</>;
}
