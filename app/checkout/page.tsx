"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CreditCard, Lock, PackageCheck, Store } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";
import type { ParentOrder, PaymentMethodType } from "@/types";
import { convertCurrency, convertToUSD, formatMoney, resolveSettlementCurrency } from "@/utils/currency";

export default function CheckoutPage() {
  const {
    cart,
    products,
    stores,
    countries,
    currencies,
    addresses,
    currentUser,
    activeCountry,
    activeCurrency,
    placeMultiVendorOrder,
    formatUSD,
    t,
  } = useMarketplace();

  const savedAddr = addresses.find((a) => a.userId === currentUser.id && a.isDefault) ?? addresses[0];

  const [recipientName, setRecipientName] = useState(savedAddr?.recipientName ?? currentUser.name);
  const [phone, setPhone] = useState(savedAddr?.phone ?? "+1 555 0100");
  const [addressLine1, setAddressLine1] = useState(savedAddr?.addressLine1 ?? "221B Market Street");
  const [city, setCity] = useState(savedAddr?.city ?? "San Francisco");
  const [stateProvince, setStateProvince] = useState(savedAddr?.stateProvince ?? "CA");
  const [postalCode, setPostalCode] = useState(savedAddr?.postalCode ?? "94105");
  const [countryCode, setCountryCode] = useState(savedAddr?.countryCode ?? activeCountry);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("stripe_demo");
  const [placedOrder, setPlacedOrder] = useState<ParentOrder | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof cart>();
    for (const ci of cart) {
      const list = map.get(ci.storeId) ?? [];
      list.push(ci);
      map.set(ci.storeId, list);
    }
    return Array.from(map.entries());
  }, [cart]);

  const { subtotalUSD, shippingUSD, totalUSD } = useMemo(() => {
    let sub = 0;
    let ship = 0;
    grouped.forEach(([storeId, items]) => {
      const store = stores.find((s) => s.id === storeId);
      items.forEach((ci) => {
        const prod = products.find((p) => p.id === ci.productId);
        if (!prod) return;
        const v = prod.variants.find((x) => x.id === ci.variantId);
        const unit = v?.priceOverride ?? prod.discountPrice ?? prod.basePrice;
        sub += convertToUSD(unit, prod.baseCurrency, currencies) * ci.quantity;
      });
      const zone = store?.shippingZones.find((z) => z.countryCode === countryCode && z.isActive);
      ship += zone ? convertToUSD(zone.baseFee, zone.currency, currencies) : 18;
    });
    return { subtotalUSD: sub, shippingUSD: ship, totalUSD: sub + ship };
  }, [grouped, stores, products, currencies, countryCode]);

  const selectedCountryObj = countries.find((c) => c.code === countryCode);
  const settlementCurrency = resolveSettlementCurrency(paymentMethod, activeCurrency);
  const settlementAmount = convertCurrency(totalUSD, "USD", settlementCurrency, currencies);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const ord = placeMultiVendorOrder({
      recipientName,
      phone,
      addressLine1,
      city,
      stateProvince,
      postalCode,
      countryCode,
      paymentMethod,
    });
    if (ord) setPlacedOrder(ord);
  };

  if (placedOrder) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
              <div>
                <span className="text-xs font-bold tracking-wider uppercase">
                  DEMO ORDER CONFIRMED
                </span>
                <h1 className="text-2xl font-bold text-slate-900">{t("checkout.orderSuccess")}</h1>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              Parent Order <strong>{placedOrder.orderNumber}</strong> was recorded and automatically
              split into <strong>{placedOrder.subOrders.length}</strong> seller-specific sub-orders.
            </p>

            <div className="mt-6 space-y-3">
              {placedOrder.subOrders.map((sub) => {
                const store = stores.find((s) => s.id === sub.storeId);
                return (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {sub.subOrderNumber} — {store?.storeName}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {sub.items.length} item(s) • Delivery managed by seller (
                        {sub.shipment.deliveryMethod.replace(/_/g, " ")})
                      </p>
                    </div>
                    <span className="font-bold text-slate-900">{formatUSD(sub.subtotalUSD + sub.shippingUSD)}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/account"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
              >
                <PackageCheck className="h-4 w-4" />
                Track All Seller Shipments
              </Link>
              <Link
                href="/products"
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="border-b border-slate-200 pb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5" />
            DEMO ONLY — Simulated Multi-Vendor Payment Gateway
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {t("checkout.title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t("checkout.splitOrderNote")}</p>
        </div>

        {cart.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">Your cart is empty.</p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left Form */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-slate-900">
                  {t("checkout.shippingAddress")}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-600">Recipient Name</label>
                    <input
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">Phone Number</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-slate-600">Street Address</label>
                    <input
                      required
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">City</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">State / Province</label>
                    <input
                      value={stateProvince}
                      onChange={(e) => setStateProvince(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">Postal Code</label>
                    <input
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">Country</label>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    >
                      {countries
                        .filter((c) => c.isActive && c.shippingSupported)
                        .map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-slate-900">
                  {t("checkout.paymentMethod")}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{t("checkout.settlementNotice")}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { id: "stripe_demo", title: "Stripe Card (DEMO ONLY)", sub: "Supports USD, EUR, GBP, AED, AUD, CAD, SGD" },
                    { id: "paypal_demo", title: "PayPal Express (DEMO ONLY)", sub: "Supports USD, EUR, GBP, AUD, CAD, SGD" },
                    {
                      id: "cod_demo",
                      title: "Cash on Delivery (DEMO ONLY)",
                      sub: selectedCountryObj?.codSupported
                        ? `Supported in ${selectedCountryObj.name}`
                        : `Unavailable in ${selectedCountryObj?.name ?? countryCode}`,
                      disabled: !selectedCountryObj?.codSupported,
                    },
                    { id: "regional_demo", title: "Regional Gateway (DEMO ONLY)", sub: "Supports LKR, INR, AED, SAR" },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-xs transition ${
                        opt.disabled
                          ? "cursor-not-allowed border-slate-100 bg-slate-50 opacity-50"
                          : paymentMethod === opt.id
                          ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        disabled={opt.disabled}
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id as PaymentMethodType)}
                        className="mt-0.5 accent-slate-900"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{opt.title}</p>
                        <p className="mt-0.5 text-slate-500">{opt.sub}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-28 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-slate-900">
                  Seller Sub-Orders Preview ({grouped.length})
                </h2>

                <div className="space-y-3">
                  {grouped.map(([storeId, items]) => {
                    const store = stores.find((s) => s.id === storeId);
                    return (
                      <div key={storeId} className="rounded-xl bg-slate-50 p-3 text-xs">
                        <p className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                          <Store className="h-3.5 w-3.5" />
                          {store?.storeName}
                        </p>
                        <ul className="mt-1.5 space-y-1 text-slate-600">
                          {items.map((ci) => {
                            const prod = products.find((p) => p.id === ci.productId);
                            return (
                              <li key={ci.id} className="flex justify-between">
                                <span className="truncate pr-2">
                                  {ci.quantity}× {prod?.title}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Estimated Subtotal ({activeCurrency})</span>
                    <span className="font-semibold">{formatUSD(subtotalUSD)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Seller Delivery Fees</span>
                    <span className="font-semibold">{formatUSD(shippingUSD)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold">
                    <span>Estimated Display Total</span>
                    <span>{formatUSD(totalUSD)}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
                  <p className="font-bold">Gateway Transaction Currency (Demo)</p>
                  <p className="mt-1">
                    Selected gateway settles in <strong>{settlementCurrency}</strong>:{" "}
                    <strong className="text-sm">
                      {formatMoney(settlementAmount, settlementCurrency, currencies)}
                    </strong>
                    . Real payment acceptance requires live merchant gateway credentials.
                  </p>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <CreditCard className="h-4 w-4" />
                  {t("checkout.placeDemoOrder")}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <Lock className="h-3 w-3" />
                  DEMO ONLY — No real financial charge occurs
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </StorefrontShell>
  );
}
