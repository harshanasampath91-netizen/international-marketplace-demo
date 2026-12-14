"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductCard } from "@/components/ui/ProductCard";
import { convertToUSD } from "@/utils/currency";

export function ProductCatalogView() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "all";
  const initialQuery = searchParams.get("q") ?? "";
  const initialFilter = searchParams.get("filter") ?? "all";
  const initialSort = searchParams.get("sort") ?? "featured";

  const { products, categories, stores, countries, currencies, isHydrated, formatUSD, t } =
    useMarketplace();

  const maxCatalogUSD = useMemo(() => {
    const active = products.filter((p) => p.status === "active");
    if (active.length === 0) return 600;
    const highest = Math.max(
      ...active.map((p) => convertToUSD(p.discountPrice ?? p.basePrice, p.baseCurrency, currencies))
    );
    return Math.max(600, Math.ceil(highest / 50) * 50);
  }, [products, currencies]);

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStore, setSelectedStore] = useState("all");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [onlyOffers, setOnlyOffers] = useState(initialFilter === "offers");
  const [maxPriceUSD, setMaxPriceUSD] = useState(maxCatalogUSD);
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params when navigating from header category/search links
  const paramsKey = searchParams.toString();
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setSelectedCategory(searchParams.get("category") ?? "all");
      setQuery(searchParams.get("q") ?? "");
      setOnlyOffers(searchParams.get("filter") === "offers");
      setSortBy(searchParams.get("sort") ?? "featured");
    });
    return () => {
      active = false;
    };
  }, [paramsKey, searchParams]);

  const filteredProducts = useMemo(() => {
    const activeList = products.filter((p) => p.status === "active");

    return activeList
      .filter((p) => {
        if (selectedCategory !== "all") {
          const cat = categories.find(
            (c) => c.slug === selectedCategory || c.id === selectedCategory
          );
          if (!cat || p.categoryId !== cat.id) return false;
        }
        if (selectedStore !== "all" && p.storeId !== selectedStore) return false;
        if (selectedCountry !== "all") {
          const st = stores.find((s) => s.id === p.storeId);
          if (!st || st.countryCode !== selectedCountry) return false;
        }
        if (onlyOffers && !(p.discountPrice && p.discountPrice < p.basePrice)) return false;

        const effective = p.discountPrice ?? p.basePrice;
        const usd = convertToUSD(effective, p.baseCurrency, currencies);
        if (usd > maxPriceUSD) return false;

        if (query.trim()) {
          const q = query.toLowerCase();
          const store = stores.find((s) => s.id === p.storeId);
          const hit =
            p.title.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q) ||
            (store?.storeName.toLowerCase().includes(q) ?? false);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aUsd = convertToUSD(a.discountPrice ?? a.basePrice, a.baseCurrency, currencies);
        const bUsd = convertToUSD(b.discountPrice ?? b.basePrice, b.baseCurrency, currencies);
        if (sortBy === "price_asc") return aUsd - bUsd;
        if (sortBy === "price_desc") return bUsd - aUsd;
        if (sortBy === "rating") return b.ratingAvg - a.ratingAvg;
        if (sortBy === "newest") return b.createdAt.localeCompare(a.createdAt);
        return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0);
      });
  }, [
    products,
    categories,
    stores,
    currencies,
    selectedCategory,
    selectedStore,
    selectedCountry,
    onlyOffers,
    maxPriceUSD,
    query,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedStore("all");
    setSelectedCountry("all");
    setOnlyOffers(false);
    setMaxPriceUSD(maxCatalogUSD);
    setSortBy("featured");
  };

  const sellerCountries = useMemo(() => {
    const codes = new Set(stores.map((s) => s.countryCode));
    return countries.filter((c) => codes.has(c.code));
  }, [stores, countries]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedStore !== "all" ? 1 : 0) +
    (selectedCountry !== "all" ? 1 : 0) +
    (onlyOffers ? 1 : 0) +
    (maxPriceUSD < maxCatalogUSD ? 1 : 0) +
    (query.trim() ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{t("catalog.title")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {filteredProducts.length} {t("catalog.resultsCount")} across{" "}
            {stores.filter((s) => s.isActive).length} independent stores
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 lg:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            {t("catalog.filters")}
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] text-white">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 transition ${mobileFiltersOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-2.5 start-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by keyword, brand, SKU..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 ps-9 pe-3 text-xs text-slate-900 focus:border-slate-900 focus:outline-none sm:w-60"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <select
              aria-label={t("catalog.sortBy")}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="featured">{t("catalog.sortFeatured")}</option>
              <option value="price_asc">{t("catalog.sortPriceLow")}</option>
              <option value="price_desc">{t("catalog.sortPriceHigh")}</option>
              <option value="rating">{t("catalog.sortRating")}</option>
              <option value="newest">{t("catalog.sortNewest")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 font-medium text-white"
            >
              Category: {selectedCategory} <X className="h-3 w-3" />
            </button>
          )}
          {selectedStore !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedStore("all")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800"
            >
              Store: {stores.find((s) => s.id === selectedStore)?.storeName}{" "}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedCountry !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCountry("all")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800"
            >
              Country: {selectedCountry} <X className="h-3 w-3" />
            </button>
          )}
          {onlyOffers && (
            <button
              type="button"
              onClick={() => setOnlyOffers(false)}
              className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 font-medium text-rose-900"
            >
              Special Offers <X className="h-3 w-3" />
            </button>
          )}
          {query.trim() && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800"
            >
              &ldquo;{query}&rdquo; <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } space-y-6 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 lg:block lg:self-start`}
        >
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
              <Filter className="h-4 w-4" />
              {t("catalog.filters")}
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              {t("catalog.clearFilters")}
            </button>
          </div>

          {/* Categories */}
          <div>
            <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Category
            </label>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-start text-xs font-medium ${
                  selectedCategory === "all"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t("nav.allCategories")}
              </button>
              {categories
                .filter((c) => c.isActive)
                .map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`block w-full rounded-lg px-2.5 py-1.5 text-start text-xs font-medium ${
                      selectedCategory === cat.slug || selectedCategory === cat.id
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
            </div>
          </div>

          {/* Store Filter */}
          <div>
            <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Seller Store
            </label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
            >
              <option value="all">{t("catalog.allStores")}</option>
              {stores
                .filter((s) => s.isActive)
                .map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.storeName} ({st.baseCurrency})
                  </option>
                ))}
            </select>
          </div>

          {/* Seller Country Filter */}
          <div>
            <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Seller Origin Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
            >
              <option value="all">{t("catalog.allCountries")}</option>
              {sellerCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                {t("catalog.priceRange")}
              </label>
              <span className="text-xs font-bold text-slate-900">≤ {formatUSD(maxPriceUSD)}</span>
            </div>
            <input
              type="range"
              min={30}
              max={maxCatalogUSD}
              step={10}
              value={maxPriceUSD}
              onChange={(e) => setMaxPriceUSD(Number(e.target.value))}
              className="mt-2 w-full accent-slate-900"
            />
          </div>

          {/* Offers Toggle */}
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyOffers}
              onChange={(e) => setOnlyOffers(e.target.checked)}
              className="h-4 w-4 rounded accent-slate-900"
            />
            Special Offers / Discounted Only
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {!isHydrated ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="h-44 rounded-xl bg-slate-100" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-900">No matching products found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing filters or broadening your search query.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
              >
                {t("catalog.clearFilters")}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
