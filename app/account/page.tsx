"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Star,
  Store,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";
import { OrderStatusBadge } from "@/components/ui/StatusBadge";
import { ProductCard } from "@/components/ui/ProductCard";
import type { CurrencyCode, LanguageCode, OrderStatus } from "@/types";

const TRACKING_STEPS: OrderStatus[] = [
  "confirmed",
  "processing",
  "ready_for_shipment",
  "shipped",
  "out_for_delivery",
  "delivered",
];

function CustomerAccountContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "orders";

  const {
    currentUser,
    customers,
    orders,
    stores,
    products,
    wishlistProductIds,
    addresses,
    reviews,
    countries,
    languages,
    currencies,
    activeLanguage,
    activeCurrency,
    activeCountry,
    setLanguage,
    setCurrency,
    setCountry,
    addAddress,
    deleteAddress,
    updateCustomerProfile,
    logoutToGuest,
    formatUSD,
  } = useMarketplace();

  const customerRecord = customers.find((c) => c.id === currentUser.id);

  const [tab, setTab] = useState(initialTab);
  const [newLabel, setNewLabel] = useState("Office");
  const [newRecipient, setNewRecipient] = useState(currentUser.name);
  const [newPhone, setNewPhone] = useState(customerRecord?.phone || "+1 555 0101");
  const [newLine1, setNewLine1] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newPostal, setNewPostal] = useState("");
  const [newCountry, setNewCountry] = useState(activeCountry);
  const [newIsDefault, setNewIsDefault] = useState(false);

  const [profileName, setProfileName] = useState(customerRecord?.name ?? currentUser.name);
  const [profilePhone, setProfilePhone] = useState(customerRecord?.phone ?? "");
  const [notifEmail, setNotifEmail] = useState(customerRecord?.notificationEmail ?? true);
  const [notifOrders, setNotifOrders] = useState(customerRecord?.notificationOrders ?? true);
  const [profileSaved, setProfileSaved] = useState(false);

  const ownOrders = orders.filter((o) => o.customerId === currentUser.id);
  const customerOrders = ownOrders.length > 0 ? ownOrders : orders;
  const wishlistProducts = products.filter((p) => wishlistProductIds.includes(p.id));
  const myAddresses = addresses.filter((a) => a.userId === currentUser.id);
  const myReviews = reviews.filter((r) => r.customerId === currentUser.id);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim() || !newCity.trim()) return;
    addAddress({
      label: newLabel.trim() || "Home",
      recipientName: newRecipient.trim() || currentUser.name,
      phone: newPhone.trim() || "+1 555 0101",
      addressLine1: newLine1.trim(),
      city: newCity.trim(),
      postalCode: newPostal.trim() || "00000",
      countryCode: newCountry,
      isDefault: newIsDefault,
    });
    setNewLine1("");
    setNewCity("");
    setNewPostal("");
    setNewIsDefault(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({
      name: profileName.trim() || currentUser.name,
      phone: profilePhone.trim(),
      notificationEmail: notifEmail,
      notificationOrders: notifOrders,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
            {currentUser.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{currentUser.name}</h1>
            <p className="text-xs text-slate-500">{currentUser.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logoutToGuest}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "orders", label: `My Orders (${customerOrders.length})`, icon: Package },
          { id: "wishlist", label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: "addresses", label: `Address Book (${myAddresses.length})`, icon: MapPin },
          { id: "reviews", label: `My Reviews (${myReviews.length})`, icon: Star },
          { id: "preferences", label: "Profile & Localization", icon: Globe },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                tab === item.id
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === "orders" && (
          <div className="space-y-6">
            {ownOrders.length === 0 && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
                Showing sample demo orders below because your active profile hasn&apos;t placed a
                new demo order yet.
              </div>
            )}

            {customerOrders.map((order) => (
              <div
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Order {order.orderNumber}{" "}
                      <span className="ms-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        DEMO ORDER
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Placed {new Date(order.createdAt).toLocaleDateString()} • Ship to{" "}
                      {order.shippingAddress.city}, {order.shippingAddress.countryCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{formatUSD(order.totalUSD)}</p>
                      <p className="text-[11px] text-slate-500">
                        {order.subOrders.length} seller shipment(s)
                      </p>
                    </div>
                    <Link
                      href={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Details <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Independent Seller Sub-Orders */}
                <div className="divide-y divide-slate-100">
                  {order.subOrders.map((sub) => {
                    const store = stores.find((s) => s.id === sub.storeId);
                    const stepIdx = TRACKING_STEPS.indexOf(sub.shipment.shipmentStatus);
                    return (
                      <div key={sub.id} className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <Store className="h-4 w-4 text-slate-600" />
                            <Link
                              href={`/store/${store?.slug ?? ""}`}
                              className="text-sm font-bold text-slate-900 hover:underline"
                            >
                              {store?.storeName}
                            </Link>
                            <span className="text-xs text-slate-400">({sub.subOrderNumber})</span>
                          </div>
                          <OrderStatusBadge status={sub.shipment.shipmentStatus} />
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-slate-600">
                          {sub.items.map((it) => (
                            <div key={it.id} className="flex justify-between">
                              <span>
                                {it.quantity}× {it.productTitle}{" "}
                                {it.variantLabel ? `(${it.variantLabel})` : ""}
                              </span>
                              <span className="font-semibold text-slate-900">
                                {formatUSD(it.lineTotalUSD)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                              <Truck className="h-3.5 w-3.5 text-emerald-600" />
                              Fulfillment: {sub.shipment.deliveryMethod.replace(/_/g, " ")}
                            </span>
                            {sub.shipment.estimatedDeliveryDate && (
                              <span className="text-slate-500">
                                Est. Delivery: {sub.shipment.estimatedDeliveryDate}
                              </span>
                            )}
                          </div>
                          {sub.shipment.courierName && (
                            <p className="mt-1 text-slate-600">
                              Courier: <strong>{sub.shipment.courierName}</strong> • Tracking:{" "}
                              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-900">
                                {sub.shipment.trackingNumber}
                              </code>
                            </p>
                          )}
                          {sub.shipment.deliveryPersonName && (
                            <p className="mt-1 text-slate-600">
                              Seller Delivery Person: <strong>{sub.shipment.deliveryPersonName}</strong>{" "}
                              ({sub.shipment.deliveryPersonPhone})
                            </p>
                          )}

                          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                            {TRACKING_STEPS.map((step, i) => {
                              const done = stepIdx >= i;
                              return (
                                <div key={step} className="text-center">
                                  <div
                                    className={`h-1.5 rounded-full ${
                                      done ? "bg-emerald-600" : "bg-slate-200"
                                    }`}
                                  />
                                  <p
                                    className={`mt-1 text-[10px] capitalize ${
                                      done ? "font-semibold text-slate-900" : "text-slate-400"
                                    }`}
                                  >
                                    {step.replace(/_/g, " ")}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "wishlist" && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistProducts.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-sm font-semibold text-slate-900">Your wishlist is empty</p>
                <Link
                  href="/products"
                  className="mt-3 inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Discover Products
                </Link>
              </div>
            ) : (
              wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>
        )}

        {tab === "addresses" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {myAddresses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  No saved addresses yet for this profile. Add one on the right.
                </div>
              ) : (
                myAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="text-sm">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 font-bold text-slate-900">{addr.recipientName}</p>
                      <p className="text-xs text-slate-600">
                        {addr.addressLine1}, {addr.city} {addr.postalCode}, {addr.countryCode}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 lg:self-start"
            >
              <h3 className="text-sm font-bold text-slate-900">Add New Address</h3>
              <input
                required
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Label (Home, Office)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  placeholder="Recipient name"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Phone number"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <input
                required
                value={newLine1}
                onChange={(e) => setNewLine1(e.target.value)}
                placeholder="Street address"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={newPostal}
                  onChange={(e) => setNewPostal(e.target.value)}
                  placeholder="Postal code"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <select
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={newIsDefault}
                  onChange={(e) => setNewIsDefault(e.target.checked)}
                />
                Set as default shipping address
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Save Address
              </button>
            </form>
          </div>
        )}

        {tab === "reviews" && (
          <div className="space-y-3">
            {myReviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                You haven&apos;t submitted any product reviews yet.
              </div>
            ) : (
              myReviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{rev.title}</h3>
                    <span className="text-xs font-bold text-amber-600">{rev.rating}.0 ★</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "preferences" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <User className="h-4 w-4" /> Personal Information & Notifications
              </h3>
              <div>
                <label className="text-xs font-medium text-slate-600">Full Name</label>
                <input
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Phone Number</label>
                <input
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+1 555 0100"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={notifEmail}
                    onChange={(e) => setNotifEmail(e.target.checked)}
                  />
                  Promotional & new store alerts
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={notifOrders}
                    onChange={(e) => setNotifOrders(e.target.checked)}
                  />
                  Seller shipment & delivery updates
                </label>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Save Profile
                </button>
                {profileSaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Saved
                  </span>
                )}
              </div>
            </form>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Globe className="h-4 w-4" /> International Preferences
              </h3>
              <div>
                <label className="text-xs font-medium text-slate-600">Preferred Language</label>
                <select
                  value={activeLanguage}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {languages
                    .filter((l) => l.isActive)
                    .map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} ({l.name}) — {l.direction.toUpperCase()}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Display Currency</label>
                <select
                  value={activeCurrency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {currencies
                    .filter((c) => c.isActive)
                    .map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name} ({c.symbol.trim()})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Shipping Country</label>
                <select
                  value={activeCountry}
                  onChange={(e) => setCountry(e.target.value, false)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {countries
                    .filter((c) => c.isActive)
                    .map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-12 text-sm">Loading account...</div>}>
        <CustomerAccountContent />
      </Suspense>
    </StorefrontShell>
  );
}
