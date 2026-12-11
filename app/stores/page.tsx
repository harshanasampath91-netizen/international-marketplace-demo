"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Search, Star, Store } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function StoresDirectoryPage() {
  const { stores, products, countries } = useMarketplace();
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");

  const activeStores = stores.filter((s) => {
    if (!s.isActive) return false;
    if (countryFilter !== "all" && s.countryCode !== countryFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        s.storeName.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const storeCountries = Array.from(new Set(stores.map((s) => s.countryCode)));

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Independent Seller Stores
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Every store runs inside the central marketplace with its own catalog, policies, and fulfillment.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stores..."
                className="w-56 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs"
              />
            </div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Countries</option>
              {storeCountries.map((code) => {
                const c = countries.find((x) => x.code === code);
                return (
                  <option key={code} value={code}>
                    {c?.flag} {c?.name ?? code}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activeStores.map((store) => {
            const country = countries.find((c) => c.code === store.countryCode);
            const count = products.filter((p) => p.storeId === store.id && p.status === "active").length;
            return (
              <Link
                key={store.id}
                href={`/store/${store.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div
                  className="flex h-28 items-end justify-between p-5"
                  style={{
                    background: `linear-gradient(135deg, ${store.bannerPalette[0]}, ${store.bannerPalette[1]})`,
                  }}
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-base font-bold text-slate-900 shadow-sm">
                    {store.logoText}
                  </span>
                  <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {country?.flag} Base: {store.baseCurrency}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                      {store.storeName}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {store.ratingAvg.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-700">{store.tagline}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-slate-500">{store.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {country?.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Store className="h-3.5 w-3.5" />
                      {count} products →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </StorefrontShell>
  );
}
