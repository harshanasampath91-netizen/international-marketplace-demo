"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Cpu,
  Dumbbell,
  Globe,
  Lamp,
  Monitor,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Store,
  Watch,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>
> = {
  Shirt,
  Cpu,
  Lamp,
  Sparkles,
  Dumbbell,
  Watch,
  Coffee,
  Monitor,
};

const CATEGORY_ICON_BY_SLUG: Record<string, keyof typeof CATEGORY_ICONS> = {
  fashion: "Shirt",
  electronics: "Cpu",
  "home-living": "Lamp",
  "beauty-care": "Sparkles",
  "sports-outdoor": "Dumbbell",
  accessories: "Watch",
  "gourmet-wellness": "Coffee",
  "desk-studio": "Monitor",
};

function selectDistinctRow(
  pool: Product[],
  predicate: (p: Product) => boolean,
  usedIds: Set<string>,
  count = 4
): Product[] {
  const primary = pool.filter((p) => !usedIds.has(p.id) && predicate(p));
  const picked = primary.slice(0, count);
  if (picked.length < count) {
    const pickedSet = new Set(picked.map((p) => p.id));
    const backfill = pool.filter((p) => !usedIds.has(p.id) && !pickedSet.has(p.id));
    picked.push(...backfill.slice(0, count - picked.length));
  }
  for (const item of picked) {
    usedIds.add(item.id);
  }
  return picked;
}

export function MarketplaceHome() {
  const {
    categories,
    stores,
    products,
    countries,
    banners,
    currentUser,
    t,
  } = useMarketplace();

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );
  const heroBanner = banners.find((b) => b.placement === "hero" && b.isActive) ?? banners[0];

  const featuredCategories = categories
    .filter((c) => c.isActive && c.isFeatured)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const featuredStores = stores.filter((s) => s.isActive && s.isFeatured).slice(0, 6);

  // De-duplicate products across homepage sections so each row showcases distinct items
  const {
    trendingProducts,
    bestSellers,
    newArrivals,
    specialOffers,
    recommended,
  } = useMemo(() => {
    const usedIds = new Set<string>();
    const trending = selectDistinctRow(activeProducts, (p) => Boolean(p.isTrending), usedIds);
    const best = selectDistinctRow(activeProducts, (p) => Boolean(p.isBestseller), usedIds);
    const arrivals = selectDistinctRow(activeProducts, (p) => Boolean(p.isNewArrival), usedIds);
    const offers = selectDistinctRow(
      activeProducts,
      (p) => Boolean(p.isSpecialOffer || (p.discountPrice && p.discountPrice < p.basePrice)),
      usedIds
    );
    const rec = selectDistinctRow(activeProducts, (p) => Boolean(p.isRecommended), usedIds);
    return {
      trendingProducts: trending,
      bestSellers: best,
      newArrivals: arrivals,
      specialOffers: offers,
      recommended: rec,
    };
  }, [activeProducts]);

  return (
    <div className="space-y-14 pb-20 sm:space-y-16">
      {/* 9. Hero Banner with Promotional Content */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div
            className="relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-10 lg:p-14"
            style={{
              background: `linear-gradient(135deg, ${heroBanner?.palette[0] ?? "#0f172a"}, ${
                heroBanner?.palette[1] ?? "#134e4a"
              })`,
            }}
          >
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.35fr_0.65fr] lg:grid-cols-12 lg:gap-10">
              {/* Left Side — Preserved Unchanged */}
              <div className="relative z-10 max-w-3xl lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-teal-300 backdrop-blur-sm">
                  <Globe className="h-3.5 w-3.5" />
                  YOUR WORLDWIDE MARKETPLACE
                </span>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
                  Shop the World. Sell Without Borders.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  Discover unique products from independent stores around the world. Shop globally,
                  connect with trusted sellers, and enjoy a seamless marketplace experience.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                  >
                    Explore Marketplace
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                  <Link
                    href="/seller/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    Become a Seller
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-sky-300" />
                    Global Shopping
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-teal-300" />
                    Independent Stores
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-amber-300" />
                    Unified Shopping Experience
                  </span>
                </div>
              </div>

              {/* Right Side — Premium International Shopping Visual */}
              <div className="relative mx-auto flex w-full max-w-[300px] items-center justify-center sm:max-w-[340px] md:max-w-none lg:col-span-5">
                {/* Soft, natural teal-navy ambient lighting behind silhouette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-6 bottom-8 rounded-full bg-teal-500/12 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -end-2 top-12 h-44 w-44 rounded-full bg-sky-400/8 blur-3xl"
                />

                {/* Transparent Cutout Shopper Portrait */}
                <div className="relative w-full max-w-[400px]">
                  <img
                    src="/images/hero/hero-shopper.png"
                    alt="Confident shopper carrying boutique shopping bags from international stores"
                    className="relative z-10 block aspect-square w-full object-contain object-bottom drop-shadow-[0_20px_35px_rgba(2,6,23,0.45)] select-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.featuredCategories")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Curated cross-border departments managed dynamically from Admin Settings
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {featuredCategories.map((cat) => {
            const Icon =
              CATEGORY_ICONS[cat.iconName] ??
              CATEGORY_ICONS[CATEGORY_ICON_BY_SLUG[cat.slug] ?? "Sparkles"] ??
              Sparkles;
            const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
              >
                <div
                  className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl text-white shadow-xs ring-1 ring-inset ring-white/15 transition duration-200 group-hover:scale-105 group-hover:shadow-sm"
                  style={{ backgroundColor: cat.accentColor }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 to-transparent"
                  />
                  <Icon
                    className="relative z-10 h-[22px] w-[22px] shrink-0 transition-transform duration-200 group-hover:scale-105"
                    strokeWidth={1.75}
                    aria-hidden={true}
                  />
                </div>
                <span className="mt-3 text-xs font-semibold text-slate-900">{cat.name}</span>
                <span className="mt-1 text-[11px] text-slate-400">{count} items</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 11. Trending Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.trendingProducts")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              High-demand releases across global independent stores
            </p>
          </div>
          <Link
            href="/products?sort=rating"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trendingProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 12. Featured Seller Stores */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.featuredStores")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Each seller operates an independent storefront inside one unified marketplace
            </p>
          </div>
          <Link
            href="/stores"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredStores.map((store) => {
            const country = countries.find((c) => c.code === store.countryCode);
            const storeProdCount = activeProducts.filter((p) => p.storeId === store.id).length;
            return (
              <Link
                key={store.id}
                href={`/store/${store.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div
                  className="relative h-32 w-full overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${store.bannerPalette[0]}, ${store.bannerPalette[1]})`,
                  }}
                >
                  {store.bannerUrl && (
                    <img
                      src={store.bannerUrl}
                      alt={`${store.storeName} storefront`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-white shadow-md">
                      {store.logoUrl ? (
                        <img
                          src={store.logoUrl}
                          alt={store.storeName}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-sm font-bold text-slate-900">{store.logoText}</span>
                      )}
                    </div>
                    <span className="rounded-full bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {country?.name ?? store.countryCode} ({store.countryCode}) • {store.baseCurrency}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700">
                      {store.storeName}
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-slate-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {store.ratingAvg.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {store.tagline}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                    <span className="font-medium text-slate-500">
                      {storeProdCount} products • Base {store.baseCurrency}
                    </span>
                    <span className="font-semibold text-slate-900 group-hover:text-teal-700">
                      {t("home.visitStore")} →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 13. Best-Selling Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.bestSelling")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Top-ordered items across customer regions</p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 14. New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.newArrivals")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Freshly published by independent sellers</p>
          </div>
          <Link
            href="/products?sort=newest"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 15. Special Offers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.specialOffers")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Limited markdowns with original seller base currency preserved
            </p>
          </div>
          <Link
            href="/products?filter=offers"
            className="shrink-0 text-sm font-semibold text-rose-600 hover:text-rose-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {specialOffers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 16. Recommended Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.recommended")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Handpicked craftsmanship, audio hardware, and wellness picks
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-slate-900 hover:text-teal-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 18. Become a Seller Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <Store className="h-3.5 w-3.5" /> Multi-Vendor Seller Program
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t("home.becomeSellerTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t("home.becomeSellerDesc")}
            </p>
            <div className="mt-6 grid gap-3 text-xs font-medium text-slate-700 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Dedicated storefront URL (/store/your-brand)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Manage own delivery fleet, couriers or pickup
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Keep prices in your native base currency
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Transparent commissions & payout requests
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-6 lg:col-span-5">
            <h3 className="text-base font-bold text-slate-900">Ready to register your business?</h3>
            <p className="text-xs text-slate-600">
              Submit your business application in under 2 minutes. Super Admin reviews and activates
              your independent store directly inside the central marketplace.
            </p>
            <Link
              href="/seller/register"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {t("home.applyAsSeller")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            {currentUser.role === "seller" && (
              <Link
                href="/seller/dashboard"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Open Seller Management Studio
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
