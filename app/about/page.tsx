"use client";

import React from "react";
import Link from "next/link";
import { Globe, ShieldCheck, Store, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function AboutPage() {
  const { platformSettings, stores, countries, languages, currencies } = useMarketplace();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Globe className="h-3.5 w-3.5" /> About {platformSettings.brandName}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            One Central Marketplace Connecting Independent Global Stores
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            {platformSettings.brandName} operates as a unified international multi-vendor platform.
            Independent sellers establish their own branded storefronts inside one shared
            marketplace infrastructure while retaining full ownership of their product pricing,
            inventory, base currencies, and fulfillment deliveries.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-5">
              <Store className="h-5 w-5 text-slate-900" />
              <h2 className="mt-3 text-sm font-bold text-slate-900">
                {stores.filter((s) => s.isActive).length} Active Seller Stores
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Each approved business runs a dedicated storefront at <code>/store/[slug]</code>{" "}
                with custom policies and shipping zones.
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <Truck className="h-5 w-5 text-emerald-700" />
              <h2 className="mt-3 text-sm font-bold text-slate-900">Seller-Managed Delivery</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Sellers dispatch orders independently via their own delivery fleet, third-party
                couriers, or customer pickup.
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <ShieldCheck className="h-5 w-5 text-sky-700" />
              <h2 className="mt-3 text-sm font-bold text-slate-900">Cross-Border Localization</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Supporting {languages.filter((l) => l.isActive).length} languages (including RTL
                Arabic), {currencies.filter((c) => c.isActive).length} currencies, and{" "}
                {countries.filter((c) => c.isActive).length} countries.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <Link
              href="/products"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Explore Marketplace
            </Link>
            <Link
              href="/seller/register"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Become a Seller
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
