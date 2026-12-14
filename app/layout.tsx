import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "@/styles/globals.css";
import { MarketplaceProvider } from "@/features/marketplace/MarketplaceContext";
import { DEMO_UI_COOKIE, isDemoModeEnabled, type DemoUiHint } from "@/lib/security/demo-mode";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Global Market — International Multi-Vendor Marketplace",
    template: "%s | Global Market",
  },
  description:
    "Discover independent seller stores globally on Global Market. Shop across borders with multi-currency estimates, multi-language RTL support, and unified multi-vendor checkout.",
  keywords: [
    "Global Market",
    "multi-vendor marketplace",
    "international ecommerce",
    "independent stores",
    "global shopping",
    "multi-currency",
  ],
  openGraph: {
    type: "website",
    title: "Global Market — Discover Stores. Shop Globally. Sell Everywhere.",
    description:
      "Central international multi-vendor marketplace connecting independent stores and global buyers.",
    siteName: "Global Market",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let initialUiHint: DemoUiHint | undefined;
  const hdrs = await headers();
  const host = hdrs.get("host");

  // UI state cookie hint is used strictly in local demo mode so SSR and browser localStorage
  // render identical header controls & RTL direction with zero horizontal layout shift.
  if (isDemoModeEnabled(host)) {
    try {
      const cookieStore = await cookies();
      const rawHint = cookieStore.get(DEMO_UI_COOKIE)?.value;
      if (rawHint) {
        initialUiHint = JSON.parse(decodeURIComponent(rawHint)) as DemoUiHint;
      }
    } catch {
      initialUiHint = undefined;
    }
  }

  const initialLang = initialUiHint?.lang ?? "en";
  const initialDir = initialLang === "ar" ? "rtl" : "ltr";

  return (
    <html lang={initialLang} dir={initialDir} suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--surface-canvas)] text-slate-900 antialiased">
        <MarketplaceProvider initialUiHint={initialUiHint}>{children}</MarketplaceProvider>
      </body>
    </html>
  );
}
