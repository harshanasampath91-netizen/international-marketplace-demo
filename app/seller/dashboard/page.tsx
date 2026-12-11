import type { Metadata } from "next";
import { SellerDashboardView } from "@/features/seller/SellerDashboardView";

export const metadata: Metadata = {
  title: "Seller Management Studio",
  description: "Manage products, inventory, sub-orders, deliveries, earnings, and store customization.",
};

export default function SellerDashboardPage() {
  return <SellerDashboardView />;
}
