import type { Metadata } from "next";
import { AdminDashboardView } from "@/features/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "Super Admin Control Center",
  description: "Central marketplace administration, seller approvals, commissions, payouts, currencies, and languages.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
