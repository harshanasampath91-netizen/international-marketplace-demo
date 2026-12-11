"use client";

import React from "react";
import Link from "next/link";
import { Globe, ShieldCheck, Store, Truck } from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";

export function SiteFooter() {
  const { platformSettings, categories, stores } = useMarketplace();
  const activeCategories = categories.filter((c) => c.isActive).slice(0, 6);
  const featuredStores = stores.filter((s) => s.isActive).slice(0, 5);

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-bold text-slate-950">
                {platformSettings.logoText.slice(0, 2)}
              </div>
              <div>
                <p className="text-base font-bold text-white">{platformSettings.logoText}</p>
                <p className="text-xs text-slate-400">{platformSettings.brandName}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {platformSettings.tagline} One central international multi-vendor marketplace where
              independent stores manage their own inventory, pricing, and deliveries.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-amber-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              DEMO ENVIRONMENT — Payments are simulated
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Marketplace Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Independent Stores */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Independent Seller Stores
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {featuredStores.map((st) => (
                <li key={st.id}>
                  <Link
                    href={`/store/${st.slug}`}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {st.storeName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/stores" className="font-medium text-emerald-400 hover:text-emerald-300">
                  Browse All Global Stores →
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Operations */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Platform Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/seller/register" className="text-slate-400 hover:text-white">
                  Become a Seller (Apply)
                </Link>
              </li>
              <li>
                <Link href="/seller/dashboard" className="text-slate-400 hover:text-white">
                  Seller Management Studio
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-slate-400 hover:text-white">
                  Super Admin Control Center
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-slate-400 hover:text-white">
                  Customer Orders & Tracking
                </Link>
              </li>
            </ul>
            <div className="mt-6 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Deliveries arranged directly by each seller</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-sky-400" />
                <span>7 Languages (RTL Arabic) • 10 Currencies</span>
              </div>
              <div className="flex items-center gap-2">
                <Store className="h-3.5 w-3.5 text-amber-400" />
                <span>Support: {platformSettings.supportEmail}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {platformSettings.brandName}. Replaceable demo identity via
            Super Admin Website Settings.
          </p>
          <p>Built on Next.js App Router, TypeScript, Tailwind CSS & Supabase RLS Architecture.</p>
        </div>
      </div>
    </footer>
  );
}
