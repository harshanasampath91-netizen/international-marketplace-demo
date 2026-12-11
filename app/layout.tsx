import type { Metadata } from "next";
import "@/styles/globals.css";
import { MarketplaceProvider } from "@/features/marketplace/MarketplaceContext";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "GLOBALIA — International Multi-Vendor Marketplace",
    template: "%s | International Marketplace Demo",
  },
  description:
    "Discover independent seller stores globally. Shop across borders with multi-currency estimates, 7 languages including RTL Arabic, and unified multi-vendor checkout.",
  keywords: [
    "multi-vendor marketplace",
    "international ecommerce",
    "independent stores",
    "global shopping",
    "multi-currency",
  ],
  openGraph: {
    type: "website",
    title: "International Marketplace Demo — Discover Stores. Shop Globally. Sell Everywhere.",
    description:
      "Central international multi-vendor marketplace connecting independent stores and global buyers.",
    siteName: "International Marketplace Demo",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--surface-canvas)] text-slate-900 antialiased">
        <MarketplaceProvider>{children}</MarketplaceProvider>
      </body>
    </html>
  );
}
