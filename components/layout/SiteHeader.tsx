"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import type { CurrencyCode, LanguageCode, UserRole } from "@/types";

export function SiteHeader() {
  const router = useRouter();
  const {
    platformSettings,
    languages,
    currencies,
    countries,
    categories,
    sellers,
    cart,
    wishlistProductIds,
    notifications,
    activeLanguage,
    activeCurrency,
    activeCountry,
    currentUser,
    setLanguage,
    setCurrency,
    setCountry,
    switchDemoRole,
    markAllNotificationsRead,
    t,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const activeLanguages = languages.filter((l) => l.isActive);
  const activeCurrencies = currencies.filter((c) => c.isActive);
  const activeCountries = countries.filter((c) => c.isActive);
  const navCategories = categories
    .filter((c) => c.isActive && c.showInNav)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const approvedSellers = sellers.filter((s) => s.status === "approved");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  const handleRoleSwitch = (role: UserRole, sellerId?: string) => {
    switchDemoRole(role, sellerId);
    if (role === "super_admin") {
      router.push("/admin");
    } else if (role === "seller") {
      router.push("/seller/dashboard");
    } else {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* 1. Demo Role Switcher & Safe Sandbox Bar */}
      <div className="border-b border-slate-800 bg-slate-950 px-4 py-1.5 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
              <ShieldCheck className="h-3 w-3" /> Demo Sandbox
            </span>
            <span className="hidden text-slate-300 md:inline">
              {t("common.demoBanner")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400">Active Role:</span>
            <button
              type="button"
              onClick={() => handleRoleSwitch("customer")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                currentUser.role === "customer"
                  ? "bg-white text-slate-900"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {t("nav.customerPortal")}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleRoleSwitch("seller", currentUser.sellerId ?? "sel-1")}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  currentUser.role === "seller"
                    ? "bg-emerald-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {t("nav.sellerPortal")}
              </button>
              {currentUser.role === "seller" && (
                <select
                  aria-label="Switch active demo seller"
                  value={currentUser.sellerId ?? "sel-1"}
                  onChange={(e) => handleRoleSwitch("seller", e.target.value)}
                  className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-100"
                >
                  {approvedSellers.map((sel) => (
                    <option key={sel.id} value={sel.id}>
                      {sel.businessName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleRoleSwitch("super_admin")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                currentUser.role === "super_admin"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {t("nav.adminPortal")}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Announcement Bar (Admin Configurable) */}
      <div className="bg-slate-900 px-4 py-1.5 text-center text-xs font-medium text-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            {platformSettings.tagline}
          </span>
          <span className="mx-auto truncate text-xs">{platformSettings.announcementText}</span>
          <Link
            href="/seller/register"
            className="hidden shrink-0 text-xs font-semibold text-emerald-300 underline-offset-4 hover:underline sm:inline"
          >
            {t("nav.becomeSeller")} →
          </Link>
        </div>
      </div>

      {/* 3. Main Header Row: Logo, Search, International Selectors, Account, Cart */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
              style={{ backgroundColor: platformSettings.primaryAccent || "#0f172a" }}
            >
              {platformSettings.logoText.slice(0, 2)}
            </div>
            <div className="hidden sm:block">
              <div className="text-base font-bold tracking-tight text-slate-900">
                {platformSettings.logoText}
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                {platformSettings.brandName}
              </div>
            </div>
          </Link>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden max-w-md flex-1 md:flex">
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-20 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Search
            </button>
          </div>
        </form>

        {/* International Selectors + User Actions */}
        <div className="flex items-center gap-2">
          {/* Country Selector */}
          <div className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 xl:flex">
            <Globe className="h-3.5 w-3.5 text-slate-500" />
            <select
              aria-label={t("nav.country")}
              value={activeCountry}
              onChange={(e) => setCountry(e.target.value, true)}
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            >
              {activeCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code}
                </option>
              ))}
            </select>
          </div>

          {/* Language Selector */}
          <select
            aria-label={t("nav.language")}
            value={activeLanguage}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            {activeLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} {lang.direction === "rtl" ? "(RTL)" : ""}
              </option>
            ))}
          </select>

          {/* Currency Selector */}
          <select
            aria-label={t("nav.currency")}
            value={activeCurrency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            {activeCurrencies.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.code} ({curr.symbol.trim()})
              </option>
            ))}
          </select>

          {/* Wishlist */}
          <Link
            href="/account?tab=wishlist"
            aria-label={t("nav.wishlist")}
            className="relative hidden rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
          >
            <Heart className="h-4 w-4" />
            {wishlistProductIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                {wishlistProductIds.length}
              </span>
            )}
          </Link>

          {/* Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <User className="h-4 w-4" />
              <span className="hidden max-w-[90px] truncate lg:inline">{currentUser.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {accountMenuOpen && (
              <div
                onMouseLeave={() => setAccountMenuOpen(false)}
                className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
              >
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{currentUser.email}</p>
                </div>
                <div className="mt-1 space-y-0.5 text-xs">
                  <Link
                    href="/account"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    <span>Customer Dashboard</span>
                    {unreadNotifs > 0 && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <Bell className="h-3 w-3" /> {unreadNotifs}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/seller/dashboard"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    Seller Management Studio
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    Super Admin Control Center
                  </Link>
                  <Link
                    href="/auth/login"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    Sign In / Register Account
                  </Link>
                  {unreadNotifs > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full rounded-xl px-3 py-2 text-left text-emerald-700 hover:bg-emerald-50"
                    >
                      Mark notifications read
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t("nav.cart")}</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[11px] font-bold text-slate-950">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* 4. Secondary Navigation & Dynamic Admin Categories Bar */}
      <nav className="hidden border-t border-slate-100 bg-slate-50/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs">
          <div className="flex items-center gap-5 overflow-x-auto">
            <Link href="/products" className="font-semibold text-slate-900 hover:text-emerald-700">
              {t("nav.allCategories")}
            </Link>
            {navCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="shrink-0 font-medium text-slate-600 transition hover:text-slate-900"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-5">
            <Link
              href="/products?filter=offers"
              className="font-semibold text-rose-600 hover:text-rose-700"
            >
              {t("nav.deals")}
            </Link>
            <Link
              href="/stores"
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-slate-900"
            >
              <Store className="h-3.5 w-3.5" />
              {t("nav.stores")}
            </Link>
            <Link
              href="/seller/register"
              className="font-semibold text-emerald-700 hover:text-emerald-800"
            >
              {t("nav.becomeSeller")}
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Go
            </button>
          </form>

          <div className="mb-3 flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">{t("nav.country")}:</span>
            <select
              value={activeCountry}
              onChange={(e) => setCountry(e.target.value, true)}
              className="flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            >
              {activeCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2 font-medium text-slate-900"
            >
              {t("nav.products")}
            </Link>
            <Link
              href="/stores"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2 font-medium text-slate-900"
            >
              {t("nav.stores")}
            </Link>
            <Link
              href="/seller/register"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-emerald-50 px-3 py-2 font-medium text-emerald-900"
            >
              {t("nav.becomeSeller")}
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2 font-medium text-slate-900"
            >
              {t("nav.account")}
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
            {navCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
