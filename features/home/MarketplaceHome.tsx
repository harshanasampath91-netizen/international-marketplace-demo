"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coffee,
  Cpu,
  Dumbbell,
  Globe,
  Lamp,
  Mail,
  Monitor,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Store,
  Truck,
  Watch,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductCard } from "@/components/ui/ProductCard";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Shirt,
  Cpu,
  Lamp,
  Sparkles,
  Dumbbell,
  Watch,
  Coffee,
  Monitor,
};

export function MarketplaceHome() {
  const {
    categories,
    stores,
    products,
    countries,
    banners,
    activeCountry,
    t,
  } = useMarketplace();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const activeProducts = products.filter((p) => p.status === "active");
  const heroBanner = banners.find((b) => b.placement === "hero" && b.isActive) ?? banners[0];
  const midBanner = banners.find((b) => b.placement === "mid_promo" && b.isActive);

  const featuredCategories = categories
    .filter((c) => c.isActive && c.isFeatured)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const trendingProducts = activeProducts.filter((p) => p.isTrending).slice(0, 4);
  const featuredStores = stores.filter((s) => s.isActive && s.isFeatured).slice(0, 6);
  const bestSellers = activeProducts.filter((p) => p.isBestseller).slice(0, 4);
  const newArrivals = activeProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const specialOffers = activeProducts
    .filter((p) => p.isSpecialOffer || (p.discountPrice && p.discountPrice < p.basePrice))
    .slice(0, 4);
  const recommended = activeProducts.filter((p) => p.isRecommended).slice(0, 4);

  const popularBrands = Array.from(new Set(activeProducts.map((p) => p.brand))).slice(0, 8);
  const selectedCountryObj = countries.find((c) => c.code === activeCountry);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 9. Hero Banner with Promotional Content */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div
            className="relative overflow-hidden rounded-3xl p-8 text-white shadow-sm sm:p-12 lg:p-16"
            style={{
              background: `linear-gradient(135deg, ${heroBanner?.palette[0] ?? "#0f172a"}, ${
                heroBanner?.palette[1] ?? "#1e293b"
              })`,
            }}
          >
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-300 backdrop-blur-sm">
                  <Globe className="h-3.5 w-3.5" />
                  {heroBanner?.badgeText ?? t("home.heroBadge")}
                </span>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
                  {t("home.heroTitle")}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {t("home.heroSubtitle")}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href={heroBanner?.ctaHref ?? "/products"}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                  >
                    {t("home.exploreMarketplace")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/seller/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    {t("home.startSelling")}
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-emerald-400" />
                    {stores.filter((s) => s.isActive).length} Verified Seller Stores
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-sky-400" />
                    Shipping to {selectedCountryObj?.flag} {selectedCountryObj?.name ?? activeCountry}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                    Unified Cart • Seller-Split Sub-Orders
                  </span>
                </div>
              </div>

              {/* Right Hero Feature Cards */}
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
                {featuredStores.slice(0, 4).map((st) => {
                  const flag = countries.find((c) => c.code === st.countryCode)?.flag ?? "🌐";
                  return (
                    <Link
                      key={st.id}
                      href={`/store/${st.slug}`}
                      className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition hover:bg-white/15"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-xs font-bold text-slate-900">
                          {st.logoText}
                        </span>
                        <span className="text-xs text-slate-200">
                          {flag} {st.baseCurrency}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-semibold text-white">{st.storeName}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-300">{st.tagline}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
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
            className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {featuredCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconName] ?? Sparkles;
            const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-white transition group-hover:scale-105"
                  style={{ backgroundColor: cat.accentColor }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3 text-xs font-semibold text-slate-900">{cat.name}</span>
                <span className="mt-1 text-[11px] text-slate-400">{count} items</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 11. Trending Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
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
            className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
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

      {/* 12. Featured Stores */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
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
            className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
          >
            {t("home.viewAll")} →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredStores.map((store) => {
            const country = countries.find((c) => c.code === store.countryCode);
            const storeProdCount = activeProducts.filter((p) => p.storeId === store.id).length;
            return (
              <Link
                key={store.id}
                href={`/store/${store.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div
                  className="flex h-24 items-end justify-between p-4"
                  style={{
                    background: `linear-gradient(135deg, ${store.bannerPalette[0]}, ${store.bannerPalette[1]})`,
                  }}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white text-sm font-bold text-slate-900 shadow-sm">
                    {store.logoText}
                  </span>
                  <span className="rounded-full bg-black/30 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {country?.flag} {country?.name} • {store.baseCurrency}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700">
                      {store.storeName}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {store.ratingAvg.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {store.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="font-medium text-slate-500">{storeProdCount} products</span>
                    <span className="font-semibold text-slate-900 group-hover:text-emerald-700">
                      {t("home.visitStore")} →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Mid Promotional Banner */}
      {midBanner && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div
            className="flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white md:flex-row md:items-center"
            style={{
              background: `linear-gradient(135deg, ${midBanner.palette[0]}, ${midBanner.palette[1]})`,
            }}
          >
            <div>
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase">
                {midBanner.badgeText}
              </span>
              <h3 className="mt-3 text-xl font-bold sm:text-2xl">{midBanner.title}</h3>
              <p className="mt-1.5 max-w-2xl text-sm text-emerald-100">{midBanner.subtitle}</p>
            </div>
            <Link
              href={midBanner.ctaHref}
              className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              {midBanner.ctaLabel}
            </Link>
          </div>
        </section>
      )}

      {/* 13. Best-Selling Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.bestSelling")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Top-ordered items across customer regions</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-slate-900">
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.newArrivals")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Freshly published by independent sellers</p>
          </div>
          <Link href="/products?sort=newest" className="text-sm font-semibold text-slate-900">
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.specialOffers")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Limited markdowns with original seller base currency preserved
            </p>
          </div>
          <Link href="/products?filter=offers" className="text-sm font-semibold text-rose-600">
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("home.recommended")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Handpicked craftsmanship, audio hardware, and wellness picks
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-slate-900">
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 17. Popular Brands */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          {t("home.popularBrands")}
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {popularBrands.map((brand) => (
            <Link
              key={brand}
              href={`/products?q=${encodeURIComponent(brand)}`}
              className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-5 text-center transition hover:border-slate-400 hover:shadow-sm"
            >
              <Award className="h-5 w-5 text-slate-400" />
              <span className="mt-2 text-xs font-bold tracking-tight text-slate-800">{brand}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 18. Become a Seller Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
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
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Dedicated storefront URL (/store/your-brand)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Manage own delivery fleet, couriers or pickup
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Keep prices in your native base currency
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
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
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/seller/dashboard"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Preview Seller Studio Demo
            </Link>
          </div>
        </div>
      </section>

      {/* 19. Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-slate-100 p-8 text-center sm:p-12">
          <Mail className="mx-auto h-7 w-7 text-slate-700" />
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {t("home.newsletterTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{t("home.newsletterDesc")}</p>

          {subscribed ? (
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-5 py-3 text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4" />
              {t("home.subscribedSuccess")}
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {t("home.subscribe")}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
