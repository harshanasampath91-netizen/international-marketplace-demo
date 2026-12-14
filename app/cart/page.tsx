"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductArtwork } from "@/components/ui/ProductArtwork";
import { convertCurrency, convertToUSD } from "@/utils/currency";

export default function CartPage() {
  const {
    cart,
    products,
    stores,
    countries,
    currencies,
    activeCountry,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    formatUSD,
    formatProductPrice,
    t,
  } = useMarketplace();

  const groupedBySeller = useMemo(() => {
    const map = new Map<string, typeof cart>();
    for (const item of cart) {
      const list = map.get(item.storeId) ?? [];
      list.push(item);
      map.set(item.storeId, list);
    }
    return Array.from(map.entries());
  }, [cart]);

  const totals = useMemo(() => {
    let subtotalUSD = 0;
    let shippingUSD = 0;
    let hasUnsupportedCountry = false;

    groupedBySeller.forEach(([storeId, items]) => {
      const store = stores.find((s) => s.id === storeId);
      let storeSubUSD = 0;
      items.forEach((ci) => {
        const prod = products.find((p) => p.id === ci.productId);
        if (!prod) return;
        const variant = prod.variants.find((v) => v.id === ci.variantId);
        const unit = variant?.priceOverride ?? prod.discountPrice ?? prod.basePrice;
        storeSubUSD += convertToUSD(unit, prod.baseCurrency, currencies) * ci.quantity;
      });
      subtotalUSD += storeSubUSD;
      const zone = store?.shippingZones.find((z) => z.countryCode === activeCountry && z.isActive);
      if (!zone) {
        hasUnsupportedCountry = true;
        shippingUSD += 18;
      } else {
        const subInZoneCurrency = convertCurrency(storeSubUSD, "USD", zone.currency, currencies);
        const isFree =
          Boolean(zone.freeShippingThreshold) &&
          subInZoneCurrency >= (zone.freeShippingThreshold ?? 0);
        shippingUSD += isFree ? 0 : convertToUSD(zone.baseFee, zone.currency, currencies);
      }
    });

    return {
      subtotalUSD,
      shippingUSD,
      totalUSD: subtotalUSD + shippingUSD,
      hasUnsupportedCountry,
    };
  }, [groupedBySeller, stores, products, currencies, activeCountry]);

  const countryObj = countries.find((c) => c.code === activeCountry);

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{t("cart.title")}</h1>
            <p className="mt-1 text-sm text-slate-500">{t("cart.groupedBySeller")}</p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("cart.clearCart")}
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">{t("cart.empty")}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add products from multiple international stores into one unified cart.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
            >
              {t("cart.continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Seller-Grouped Cart Items */}
            <div className="space-y-6 lg:col-span-8">
              {totals.hasUnsupportedCountry && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    One or more stores in your cart do not have an active shipping zone for{" "}
                    <strong>
                      {countryObj?.name ?? activeCountry} ({activeCountry})
                    </strong>
                    . Standard international fallback fee is estimated below.
                  </span>
                </div>
              )}

              {groupedBySeller.map(([storeId, items]) => {
                const store = stores.find((s) => s.id === storeId);
                const storeCountry = countries.find((c) => c.code === store?.countryCode);
                const zone = store?.shippingZones.find(
                  (z) => z.countryCode === activeCountry && z.isActive
                );
                const storeSubUSD = items.reduce((sum, ci) => {
                  const p = products.find((x) => x.id === ci.productId);
                  if (!p) return sum;
                  const v = p.variants.find((x) => x.id === ci.variantId);
                  const unit = v?.priceOverride ?? p.discountPrice ?? p.basePrice;
                  return sum + convertToUSD(unit, p.baseCurrency, currencies) * ci.quantity;
                }, 0);
                const freeShippingUnlocked = Boolean(
                  zone?.freeShippingThreshold &&
                    convertCurrency(storeSubUSD, "USD", zone.currency, currencies) >=
                      zone.freeShippingThreshold
                );

                return (
                  <div
                    key={storeId}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Store className="h-4 w-4 text-slate-600" />
                        <Link
                          href={`/store/${store?.slug ?? ""}`}
                          className="text-sm font-bold text-slate-900 hover:underline"
                        >
                          {store?.storeName}
                        </Link>
                        <span className="text-xs text-slate-500">
                          ({storeCountry?.name ?? store?.countryCode} • {store?.countryCode})
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        {zone
                          ? freeShippingUnlocked
                            ? `Free shipping unlocked (${zone.estimatedDaysMin}–${zone.estimatedDaysMax}d)`
                            : `Ships to ${countryObj?.code}: ${formatProductPrice(
                                zone.baseFee,
                                zone.currency
                              )} (${zone.estimatedDaysMin}–${zone.estimatedDaysMax}d)`
                          : `Fallback shipping estimate to ${countryObj?.code}`}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {items.map((item) => {
                        const product = products.find((p) => p.id === item.productId);
                        if (!product) return null;
                        const variant = product.variants.find((v) => v.id === item.variantId);
                        const rawUnit =
                          variant?.priceOverride ?? product.discountPrice ?? product.basePrice;
                        const variantLabel = [variant?.size, variant?.color]
                          .filter(Boolean)
                          .join(" / ");
                        const maxQty = variant?.stockQuantity ?? product.stockQuantity;

                        return (
                          <div
                            key={item.id}
                            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                          >
                            <Link
                              href={`/products/${product.slug}`}
                              className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200"
                            >
                              <ProductArtwork src={product.images[0]} alt={product.title} />
                            </Link>

                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/products/${product.slug}`}
                                className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
                              >
                                {product.title}
                              </Link>
                              {variantLabel && (
                                <p className="mt-0.5 text-xs text-slate-500">
                                  Option: {variantLabel}
                                </p>
                              )}
                              <p className="mt-1 text-xs font-medium text-slate-600">
                                {formatProductPrice(rawUnit, product.baseCurrency)} each • {maxQty}{" "}
                                in stock
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                              <div className="flex items-center rounded-xl border border-slate-200">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                  className="p-2 text-slate-600 hover:text-slate-900"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={item.quantity >= maxQty}
                                  onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                  className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="text-right">
                                <p className="text-sm font-bold text-slate-900">
                                  {formatProductPrice(rawUnit * item.quantity, product.baseCurrency)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                aria-label="Remove item"
                                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Column */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
                <p className="text-xs text-slate-500">
                  Split into {groupedBySeller.length} independent seller sub-order(s) at checkout.
                </p>

                <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">{t("cart.subtotal")}</span>
                    <span className="font-semibold">{formatUSD(totals.subtotalUSD)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {t("cart.shipping")} ({countryObj?.code})
                    </span>
                    <span className="font-semibold">{formatUSD(totals.shippingUSD)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                    <span>{t("cart.total")}</span>
                    <span>{formatUSD(totals.totalUSD)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {t("cart.proceedCheckout")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>

                <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{t("cart.demoNotice")}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
