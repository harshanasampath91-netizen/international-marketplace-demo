"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  ChevronDown,
  Globe,
  Heart,
  Languages,
  LayoutGrid,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Tag,
  User,
  X,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import type { CurrencyCode, LanguageCode, UserRole } from "@/types";

type HeaderMenuKey =
  | "country"
  | "language"
  | "currency"
  | "preferences"
  | "account"
  | "categories"
  | null;

export function SiteHeader({ demoBarOnly = false }: { demoBarOnly?: boolean }) {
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
    isHydrated,
    demoModeEnabled,
    setLanguage,
    setCurrency,
    setCountry,
    switchDemoRole,
    logoutToGuest,
    markAllNotificationsRead,
    t,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<HeaderMenuKey>(null);
  const [measuredCustomerCount, setMeasuredCustomerCount] = useState<number | null>(null);

  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const measureRowRef = useRef<HTMLDivElement | null>(null);
  const secondaryLinksRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu && !mobileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (openMenu && !target?.closest("[data-header-dropdown]")) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu, mobileMenuOpen]);

  const toggleMenu = (key: Exclude<HeaderMenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const isGuest = currentUser.id === "guest";
  const isOwner = currentUser.role === "super_admin";
  const isCustomerRole = isHydrated && currentUser.role === "customer";
  const activeSellerProfile =
    currentUser.role === "seller"
      ? sellers.find((s) => s.id === currentUser.sellerId)
      : undefined;
  const isApprovedSeller = activeSellerProfile?.status === "approved";

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifs = isGuest
    ? 0
    : notifications.filter(
        (n) => !n.isRead && (isOwner || n.userId !== "admin-1")
      ).length;

  const activeLanguages = languages.filter((l) => l.isActive);
  const activeCurrencies = currencies.filter((c) => c.isActive);
  const activeCountries = countries.filter((c) => c.isActive);

  const activeCountryObj = countries.find((c) => c.code === activeCountry);
  const activeLanguageObj = languages.find((l) => l.code === activeLanguage);
  const activeCurrencyObj = currencies.find((c) => c.code === activeCurrency);

  const navCategories = categories
    .filter((c) => c.isActive && c.showInNav)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const inlineCategories = navCategories.slice(0, 5);
  const overflowCategoriesLg = navCategories.slice(3);

  const customerInlineCount = measuredCustomerCount ?? 3;
  const customerInlineCategories = navCategories.slice(0, customerInlineCount);
  const customerOverflowCategories =
    measuredCustomerCount !== null
      ? navCategories.slice(measuredCustomerCount)
      : navCategories.slice(2);

  const recalculateCustomerNav = useCallback(() => {
    const container = navContainerRef.current;
    const measureRow = measureRowRef.current;
    const secondaryEl = secondaryLinksRef.current;
    if (!container || !measureRow) return;

    const containerStyle = window.getComputedStyle(container);
    const contentWidth =
      container.clientWidth -
      parseFloat(containerStyle.paddingLeft || "0") -
      parseFloat(containerStyle.paddingRight || "0");
    if (contentWidth <= 0) return;

    const rightWidth = secondaryEl ? secondaryEl.getBoundingClientRect().width : 0;
    const minSeparation = 24;
    const availableLeft = contentWidth - rightWidth - minSeparation;

    const rowStyle = window.getComputedStyle(measureRow);
    const itemGap = parseFloat(rowStyle.columnGap || rowStyle.gap || "8") || 8;

    const allBtn = measureRow.querySelector<HTMLElement>("[data-measure-all]");
    const moreBtn = measureRow.querySelector<HTMLElement>("[data-measure-more]");
    const catEls = Array.from(measureRow.querySelectorAll<HTMLElement>("[data-measure-cat]"));

    const allWidth = allBtn ? allBtn.getBoundingClientRect().width : 0;
    const moreWidth = moreBtn ? moreBtn.getBoundingClientRect().width : 0;
    const catWidths = catEls.map((el) => el.getBoundingClientRect().width);

    const totalWithoutMore =
      allWidth + catWidths.reduce((sum, w) => sum + itemGap + w, 0);

    let nextCount = 0;
    if (totalWithoutMore <= availableLeft) {
      nextCount = catWidths.length;
    } else {
      let used = allWidth + itemGap + moreWidth;
      for (const w of catWidths) {
        if (used + itemGap + w <= availableLeft) {
          used += itemGap + w;
          nextCount += 1;
        } else {
          break;
        }
      }
    }

    setMeasuredCustomerCount((prev) => (prev === nextCount ? prev : nextCount));
  }, []);

  useEffect(() => {
    if (!isCustomerRole) return;
    const container = navContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      recalculateCustomerNav();
    });
    observer.observe(container);
    if (secondaryLinksRef.current) {
      observer.observe(secondaryLinksRef.current);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) recalculateCustomerNav();
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [isCustomerRole, activeLanguage, navCategories.length, recalculateCustomerNav]);

  const approvedSellers = sellers.filter((s) => s.status === "approved");
  const logoInitials =
    platformSettings.logoText
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "GM";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setOpenMenu(null);
    setMobileMenuOpen(false);
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  const handleRoleSwitch = (role: UserRole, sellerId?: string) => {
    setOpenMenu(null);
    switchDemoRole(role, sellerId);
    if (role === "super_admin") {
      router.push("/admin");
    } else if (role === "seller") {
      router.push("/seller/dashboard");
    } else {
      router.push("/");
    }
  };

  const demoSwitcherBar = demoModeEnabled ? (
    <div className="min-h-[37px] border-b border-slate-800 bg-slate-950 text-xs text-slate-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:flex-nowrap lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-teal-300 uppercase">
            <ShieldCheck className="h-3 w-3" /> {t("common.demoBadge")}
          </span>
          <span className="hidden truncate text-slate-300 lg:inline">
            {t("common.demoBanner")}
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5 whitespace-nowrap">
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            {t("common.activeRole")}
          </span>
          <button
            type="button"
            onClick={() => handleRoleSwitch("customer")}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isHydrated && currentUser.role === "customer"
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
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isHydrated && currentUser.role === "seller"
                  ? "bg-teal-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {t("nav.sellerPortal")}
            </button>
            {isHydrated && currentUser.role === "seller" && (
              <select
                aria-label="Switch active demo seller"
                value={currentUser.sellerId ?? "sel-1"}
                onChange={(e) => handleRoleSwitch("seller", e.target.value)}
                className="max-w-[140px] rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-100"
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
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isHydrated && currentUser.role === "super_admin"
                ? "bg-amber-400 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {t("nav.adminPortal")}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (demoBarOnly) {
    return demoSwitcherBar ? (
      <header className="sticky top-0 z-40">{demoSwitcherBar}</header>
    ) : null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* 1. Demo Role Switcher & Safe Sandbox Bar (Local Dev Demo Mode Only) */}
      {demoSwitcherBar}

      {/* 2. Main Header Row: Brand, Primary Search, Compact Preferences, Account, Wishlist & Cart */}
      <div className="mx-auto flex min-h-[68px] max-w-7xl flex-nowrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:gap-4 lg:px-8">
        {/* Mobile Menu Trigger + Brand Identity */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileMenuOpen((v) => !v);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 lg:hidden"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs sm:h-10 sm:w-10"
              style={{ backgroundColor: platformSettings.primaryAccent || "#0f172a" }}
            >
              {logoInitials}
            </div>
            <div className="whitespace-nowrap">
              <div className="text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-lg">
                {platformSettings.logoText}
              </div>
              <div className="hidden text-[11px] font-medium text-slate-500 xl:block">
                Shop the World. Sell Without Borders.
              </div>
            </div>
          </Link>
        </div>

        {/* Desktop Primary Search Bar (lg+) */}
        <form onSubmit={handleSearchSubmit} className="hidden min-w-[240px] flex-1 lg:flex">
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute start-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-100/75 ps-10 pe-20 text-[13px] text-slate-900 placeholder:text-slate-500 transition-colors hover:bg-slate-100 focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute end-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              {t("nav.searchBtn")}
            </button>
          </div>
        </form>

        {/* Right Controls: Tier 1 (Preferences) + Tier 2 (Wishlist, Account, Cart) */}
        <div className="flex shrink-0 flex-nowrap items-center gap-2">
          {/* Desktop Shopping Preferences Group (lg+) — compact, click-to-open popovers */}
          <div
            data-header-dropdown="true"
            className="hidden h-9 shrink-0 items-center rounded-xl border border-slate-200/80 bg-slate-100/75 p-0.5 lg:flex"
          >
            {/* Country ("Ship to: XX") */}
            <div className="relative">
              <button
                type="button"
                aria-label={t("nav.country")}
                aria-expanded={openMenu === "country"}
                aria-haspopup="listbox"
                title={
                  activeCountryObj
                    ? `Shipping destination: ${activeCountryObj.name}`
                    : t("nav.country")
                }
                onClick={() => toggleMenu("country")}
                className={`inline-flex h-7.5 items-center gap-1.5 rounded-lg px-2 text-xs transition-colors whitespace-nowrap ${
                  openMenu === "country"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                <span className="text-slate-500">Ship to:</span>
                <span className="font-semibold text-slate-900">{activeCountry}</span>
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
              </button>

              {openMenu === "country" && (
                <div
                  role="listbox"
                  aria-label={t("nav.country")}
                  className="absolute end-0 z-50 mt-2.5 w-64 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Shipping Destination
                  </div>
                  <div className="mt-1 max-h-64 space-y-0.5 overflow-y-auto">
                    {activeCountries.map((c) => {
                      const selected = c.code === activeCountry;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            setCountry(c.code, true);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                            selected
                              ? "bg-teal-50 font-semibold text-teal-900"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="inline-flex w-7 shrink-0 items-center justify-center rounded bg-slate-100 py-0.5 text-[10px] font-bold text-slate-700">
                              {c.code}
                            </span>
                            <span className="truncate">{c.name}</span>
                          </span>
                          {selected ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                          ) : (
                            <span className="shrink-0 text-[10px] text-slate-400">
                              {c.defaultCurrency}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <span className="mx-0.5 h-4 w-px bg-slate-200/90" aria-hidden="true" />

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                aria-label={t("nav.language")}
                aria-expanded={openMenu === "language"}
                aria-haspopup="listbox"
                onClick={() => toggleMenu("language")}
                className={`inline-flex h-7.5 items-center gap-1.5 rounded-lg px-2 text-xs transition-colors whitespace-nowrap ${
                  openMenu === "language"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                <Languages className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span className="font-medium text-slate-800">
                  {activeLanguageObj?.nativeName ?? activeLanguage.toUpperCase()}
                </span>
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
              </button>

              {openMenu === "language" && (
                <div
                  role="listbox"
                  aria-label={t("nav.language")}
                  className="absolute end-0 z-50 mt-2.5 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Display Language
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {activeLanguages.map((lang) => {
                      const selected = lang.code === activeLanguage;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            setLanguage(lang.code as LanguageCode);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                            selected
                              ? "bg-teal-50 font-semibold text-teal-900"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="truncate font-medium">{lang.nativeName}</span>
                            <span className="truncate text-[11px] text-slate-400">
                              {lang.name}
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            {lang.direction === "rtl" && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                RTL
                              </span>
                            )}
                            {selected && <Check className="h-3.5 w-3.5 text-teal-700" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <span className="mx-0.5 h-4 w-px bg-slate-200/90" aria-hidden="true" />

            {/* Currency Selector */}
            <div className="relative">
              <button
                type="button"
                aria-label={t("nav.currency")}
                aria-expanded={openMenu === "currency"}
                aria-haspopup="listbox"
                onClick={() => toggleMenu("currency")}
                className={`inline-flex h-7.5 items-center gap-1 rounded-lg px-2 text-xs transition-colors whitespace-nowrap ${
                  openMenu === "currency"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                <span className="font-semibold text-slate-900">
                  {activeCurrency} ({activeCurrencyObj?.symbol.trim() ?? "$"})
                </span>
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
              </button>

              {openMenu === "currency" && (
                <div
                  role="listbox"
                  aria-label={t("nav.currency")}
                  className="absolute end-0 z-50 mt-2.5 w-64 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Display Currency
                  </div>
                  <div className="mt-1 max-h-64 space-y-0.5 overflow-y-auto">
                    {activeCurrencies.map((curr) => {
                      const selected = curr.code === activeCurrency;
                      return (
                        <button
                          key={curr.code}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            setCurrency(curr.code as CurrencyCode);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                            selected
                              ? "bg-teal-50 font-semibold text-teal-900"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="inline-flex w-11 shrink-0 items-center justify-center rounded bg-slate-100 py-0.5 text-[10px] font-bold text-slate-800">
                              {curr.code}
                            </span>
                            <span className="truncate">{curr.name}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] text-slate-500">
                              {curr.symbol.trim()}
                            </span>
                            {selected && <Check className="h-3.5 w-3.5 text-teal-700" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tablet Compact Preferences Trigger (md to <lg): keeps tablet bar uncluttered */}
          <div data-header-dropdown="true" className="relative hidden md:block lg:hidden">
            <button
              type="button"
              aria-label="Shopping Preferences"
              aria-expanded={openMenu === "preferences"}
              onClick={() => toggleMenu("preferences")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-teal-700" />
              <span>
                {activeCountry} · {activeLanguage.toUpperCase()} · {activeCurrency}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {openMenu === "preferences" && (
              <div className="absolute end-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
                <div className="mb-2.5 text-xs font-semibold text-slate-900">
                  Shopping Preferences
                </div>
                <div className="space-y-2.5 text-xs">
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-500">
                      {t("nav.country")}
                    </span>
                    <select
                      aria-label={t("nav.country")}
                      value={activeCountry}
                      onChange={(e) => setCountry(e.target.value, true)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {activeCountries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-500">
                      {t("nav.language")}
                    </span>
                    <select
                      aria-label={t("nav.language")}
                      value={activeLanguage}
                      onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {activeLanguages.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.nativeName} ({lang.name}){lang.direction === "rtl" ? " - RTL" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-500">
                      {t("nav.currency")}
                    </span>
                    <select
                      aria-label={t("nav.currency")}
                      value={activeCurrency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {activeCurrencies.map((curr) => (
                        <option key={curr.code} value={curr.code}>
                          {curr.code} ({curr.symbol.trim()}) — {curr.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}
          </div>

          <span className="hidden h-5 w-px bg-slate-200 lg:block" aria-hidden="true" />

          {/* Wishlist (visible strictly after hydration for Guest and Customer roles) */}
          {isCustomerRole && (
            <Link
              href="/account?tab=wishlist"
              aria-label={t("nav.wishlist")}
              title={t("nav.wishlist")}
              className="relative hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
              {wishlistProductIds.length > 0 && (
                <span className="absolute -top-1.5 -end-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {wishlistProductIds.length}
                </span>
              )}
            </Link>
          )}

          {/* Account Menu */}
          <div data-header-dropdown="true" className="relative shrink-0">
            <button
              type="button"
              aria-expanded={openMenu === "account"}
              aria-haspopup="menu"
              onClick={() => toggleMenu("account")}
              className={`relative inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[13px] font-medium transition-colors ${
                openMenu === "account"
                  ? "border-slate-300 bg-slate-50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <User className="h-4 w-4 shrink-0" />
              <span className="hidden max-w-[104px] truncate whitespace-nowrap md:inline lg:hidden xl:inline">
                {currentUser.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {unreadNotifs > 0 && (
                <span
                  aria-label={`${unreadNotifs} unread notifications`}
                  className="absolute -top-1 -end-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-500"
                />
              )}
            </button>

            {openMenu === "account" && (
              <div className="absolute end-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{currentUser.email}</p>
                </div>
                <div className="mt-1 space-y-0.5 text-xs">
                  {!isGuest && (
                    <Link
                      href="/account"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      <span>Customer Dashboard</span>
                      {unreadNotifs > 0 && (
                        <span className="flex items-center gap-1 rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
                          <Bell className="h-3 w-3" /> {unreadNotifs}
                        </span>
                      )}
                    </Link>
                  )}

                  {currentUser.role === "seller" && isApprovedSeller && (
                    <Link
                      href="/seller/dashboard"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl px-3 py-2 font-medium text-teal-800 hover:bg-teal-50"
                    >
                      Seller Management Studio
                    </Link>
                  )}

                  {currentUser.role === "seller" && !isApprovedSeller && (
                    <Link
                      href="/seller/dashboard"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl px-3 py-2 text-amber-700 hover:bg-amber-50"
                    >
                      Seller Application ({activeSellerProfile?.status ?? "pending"})
                    </Link>
                  )}

                  {isOwner && (
                    <Link
                      href="/admin"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl px-3 py-2 font-semibold text-amber-800 hover:bg-amber-50"
                    >
                      Super Admin Control Center
                    </Link>
                  )}

                  {isGuest ? (
                    <>
                      <Link
                        href="/auth/login"
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        Sign In / Register Account
                      </Link>
                      <Link
                        href="/seller/register"
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        {t("nav.becomeSeller")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth/login"
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        Switch / Manage Account
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          logoutToGuest();
                          setOpenMenu(null);
                          router.push("/");
                        }}
                        className="w-full rounded-xl px-3 py-2 text-start text-rose-700 hover:bg-rose-50"
                      >
                        Sign Out
                      </button>
                    </>
                  )}

                  {unreadNotifs > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        setOpenMenu(null);
                      }}
                      className="w-full rounded-xl px-3 py-2 text-start text-teal-700 hover:bg-teal-50"
                    >
                      Mark notifications read
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Primary Cart Action (visible strictly after hydration in Customer / Guest role) */}
          {isCustomerRole && (
            <Link
              href="/cart"
              className="relative inline-flex h-9 shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 sm:px-3.5"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">{t("nav.cart")}</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-400 px-1.5 text-[11px] font-bold text-slate-950">
                {cartCount}
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* 3. Responsive Tablet & Mobile Search Row (< lg) */}
      <div className="min-h-[60px] border-t border-slate-100 bg-white px-4 py-2.5 sm:px-6 lg:hidden">
        <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-7xl items-center">
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute start-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-100/75 ps-10 pe-24 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute end-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {t("nav.searchBtn")}
            </button>
          </div>
        </form>
      </div>

      {/* 4. Desktop Category Navigation & Marketplace Secondary Links (lg+) */}
      <nav
        aria-label="Marketplace categories"
        className="hidden min-h-[46px] border-t border-slate-100 bg-slate-50/90 lg:block"
      >
        <div
          ref={navContainerRef}
          className="relative mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-4 px-4 py-2 text-[13px] sm:px-6 lg:px-8"
        >
          {/* Offscreen single-pass width measurement strip for Customer View only */}
          {isCustomerRole && (
            <div
              ref={measureRowRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute start-4 top-2 -z-10 flex items-center gap-1.5 whitespace-nowrap sm:start-6 lg:start-8 xl:gap-2"
            >
              <span
                data-measure-all="true"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/90 px-2.5 py-1.5 font-semibold"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                {t("nav.allCategories")}
              </span>
              {navCategories.map((cat) => (
                <span
                  key={cat.id}
                  data-measure-cat={cat.id}
                  className="inline-flex shrink-0 items-center rounded-lg px-2.5 py-1.5 font-medium"
                >
                  {cat.name}
                </span>
              ))}
              <span
                data-measure-more="true"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium"
              >
                <span>More Categories</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </div>
          )}

          {/* Shopping Categories */}
          {isCustomerRole ? (
            <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap xl:gap-2">
              <Link
                href="/products"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 font-semibold text-slate-900 shadow-2xs transition-colors hover:border-slate-300 hover:text-teal-700"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-teal-700" />
                {t("nav.allCategories")}
              </Link>

              {customerInlineCategories.map((cat, index) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className={`${
                    measuredCustomerCount === null && index === 2
                      ? "hidden xl:inline-flex"
                      : "inline-flex"
                  } shrink-0 items-center rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900`}
                >
                  {cat.name}
                </Link>
              ))}

              {customerOverflowCategories.length > 0 && (
                <div data-header-dropdown="true" className="relative">
                  <button
                    type="button"
                    aria-expanded={openMenu === "categories"}
                    aria-haspopup="menu"
                    onClick={() => toggleMenu("categories")}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                      openMenu === "categories"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <span>More Categories</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {openMenu === "categories" && (
                    <div className="absolute start-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                        More Categories
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {customerOverflowCategories.map((cat, idx) => (
                          <Link
                            key={cat.id}
                            href={`/products?category=${cat.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className={`${
                              measuredCustomerCount === null && idx === 0
                                ? "block xl:hidden"
                                : "block"
                            } rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900`}
                          >
                            {cat.name}
                          </Link>
                        ))}
                        <div className="border-t border-slate-100 pt-1">
                          <Link
                            href="/products"
                            onClick={() => setOpenMenu(null)}
                            className="block rounded-xl px-3 py-2 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50"
                          >
                            Browse All Categories →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap xl:gap-2">
              <Link
                href="/products"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 font-semibold text-slate-900 shadow-2xs transition-colors hover:border-slate-300 hover:text-teal-700"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-teal-700" />
                {t("nav.allCategories")}
              </Link>

              {inlineCategories.map((cat, index) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className={`${
                    index >= 3 ? "hidden xl:inline-flex" : "inline-flex"
                  } shrink-0 items-center rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900`}
                >
                  {cat.name}
                </Link>
              ))}

              {overflowCategoriesLg.length > 0 && (
                <div
                  data-header-dropdown="true"
                  className={`relative ${navCategories.length <= 5 ? "xl:hidden" : ""}`}
                >
                  <button
                    type="button"
                    aria-expanded={openMenu === "categories"}
                    aria-haspopup="menu"
                    onClick={() => toggleMenu("categories")}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                      openMenu === "categories"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <span>More Categories</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {openMenu === "categories" && (
                    <div className="absolute start-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                        More Categories
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {overflowCategoriesLg.map((cat, idx) => (
                          <Link
                            key={cat.id}
                            href={`/products?category=${cat.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className={`${
                              idx < 2 ? "block xl:hidden" : "block"
                            } rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900`}
                          >
                            {cat.name}
                          </Link>
                        ))}
                        <div className="border-t border-slate-100 pt-1">
                          <Link
                            href="/products"
                            onClick={() => setOpenMenu(null)}
                            className="block rounded-xl px-3 py-2 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50"
                          >
                            Browse All Categories →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Secondary Marketplace Links (visually distinct, Customer/Guest only) */}
          {isCustomerRole && (
            <div
              ref={secondaryLinksRef}
              className="flex shrink-0 items-center gap-2 border-s border-slate-200 ps-4 whitespace-nowrap xl:gap-3 xl:ps-5"
            >
              <Link
                href="/products?filter=offers"
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                <Tag className="h-3.5 w-3.5 shrink-0" />
                {t("nav.deals")}
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
              >
                <Store className="h-3.5 w-3.5 text-slate-500" />
                {t("nav.stores")}
              </Link>
              <Link
                href="/seller/register"
                className="inline-flex items-center rounded-lg bg-teal-50 px-2.5 py-1.5 font-semibold text-teal-800 transition-colors hover:bg-teal-100"
              >
                {t("nav.becomeSeller")}
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* 5. Mobile & Tablet Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg sm:px-6 lg:hidden">
          {/* Quick Navigation */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-100/80 px-3 py-2.5 font-semibold text-slate-900"
            >
              {t("nav.products")}
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-100/80 px-3 py-2.5 font-medium text-slate-900"
            >
              {t("nav.account")}
            </Link>
            {isCustomerRole && (
              <>
                <Link
                  href="/account?tab=wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-slate-100/80 px-3 py-2.5 font-medium text-slate-900"
                >
                  {t("nav.wishlist")} ({wishlistProductIds.length})
                </Link>
                <Link
                  href="/stores"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-slate-100/80 px-3 py-2.5 font-medium text-slate-900"
                >
                  {t("nav.stores")}
                </Link>
                <Link
                  href="/products?filter=offers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-rose-50 px-3 py-2.5 font-semibold text-rose-800"
                >
                  {t("nav.deals")}
                </Link>
                <Link
                  href="/seller/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-teal-50 px-3 py-2.5 font-semibold text-teal-900"
                >
                  {t("nav.becomeSeller")}
                </Link>
              </>
            )}
          </div>

          {/* Categories */}
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              {t("nav.allCategories")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {navCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Shopping Preferences (Country, Language, Currency) */}
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Shopping Preferences
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-slate-500">{t("nav.country")}</span>
                <select
                  aria-label={t("nav.country")}
                  value={activeCountry}
                  onChange={(e) => setCountry(e.target.value, true)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800"
                >
                  {activeCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-slate-500">{t("nav.language")}</span>
                <select
                  aria-label={t("nav.language")}
                  value={activeLanguage}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800"
                >
                  {activeLanguages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} {lang.direction === "rtl" ? "(RTL)" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-slate-500">{t("nav.currency")}</span>
                <select
                  aria-label={t("nav.currency")}
                  value={activeCurrency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800"
                >
                  {activeCurrencies.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.code} ({curr.symbol.trim()}) — {curr.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
