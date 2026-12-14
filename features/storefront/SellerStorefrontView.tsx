"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductCard } from "@/components/ui/ProductCard";

export function SellerStorefrontView({ slug }: { slug: string }) {
  const { stores, products, categories, countries, reviews, formatProductPrice } = useMarketplace();
  const store = stores.find((s) => s.slug === slug);

  const [tab, setTab] = useState<"catalog" | "about" | "reviews" | "policies">("catalog");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSent, setContactSent] = useState(false);

  const storeProducts = useMemo(() => {
    if (!store) return [];
    return products.filter((p) => {
      if (p.storeId !== store.id || p.status !== "active") return false;
      if (selectedCat !== "all" && p.categoryId !== selectedCat) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [store, products, selectedCat, searchQuery]);

  const storeCategories = useMemo(() => {
    if (!store) return [];
    const ids = new Set(products.filter((p) => p.storeId === store.id).map((p) => p.categoryId));
    return categories.filter((c) => ids.has(c.id));
  }, [store, products, categories]);

  const storeReviews = useMemo(
    () => (store ? reviews.filter((r) => r.storeId === store.id) : []),
    [reviews, store]
  );

  if (!store) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Store Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This independent store is unavailable or pending activation.
        </p>
        <Link
          href="/stores"
          className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Active Stores
        </Link>
      </div>
    );
  }

  const country = countries.find((c) => c.code === store.countryCode);

  return (
    <div className="pb-16">
      {/* Store Banner */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background: `linear-gradient(135deg, ${store.bannerPalette[0]}, ${store.bannerPalette[1]})`,
        }}
      >
        {store.bannerUrl && (
          <>
            <img
              src={store.bannerUrl}
              alt={`${store.storeName} storefront`}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/45" />
          </>
        )}
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex items-start gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-2 border-white bg-white shadow-lg">
                {store.logoUrl ? (
                  <img
                    src={store.logoUrl}
                    alt={store.storeName}
                    className="h-full w-full object-contain p-1.5"
                  />
                ) : (
                  <span className="text-2xl font-bold text-slate-900">{store.logoText}</span>
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold backdrop-blur-sm">
                    {country?.name ?? store.countryCode} ({store.countryCode}) • Native Currency:{" "}
                    {store.baseCurrency}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {store.ratingAvg.toFixed(1)} ({store.reviewCount} reviews)
                  </span>
                </div>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  {store.storeName}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-200">{store.tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
              >
                <MessageSquare className="h-4 w-4" />
                Contact Seller
              </button>
            </div>
          </div>

          {/* Store Sub-Navigation */}
          <div className="mt-8 flex flex-wrap gap-2 border-t border-white/15 pt-4 text-xs font-semibold">
            {[
              { id: "catalog", label: `Store Catalog (${storeProducts.length})` },
              { id: "about", label: "Store Information & Shipping Zones" },
              { id: "reviews", label: `Customer Reviews (${storeReviews.length})` },
              { id: "policies", label: "Store Policies" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`rounded-xl px-4 py-2 transition ${
                  tab === item.id
                    ? "bg-white text-slate-950"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        {tab === "catalog" && (
          <div className="space-y-6">
            {/* Store Internal Search & Category Filter */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCat("all")}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    selectedCat === "all"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  All Store Items
                </button>
                {storeCategories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCat(c.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      selectedCat === c.id
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 start-3 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search in ${store.storeName}...`}
                  className="w-full rounded-xl border border-slate-200 py-2 ps-9 pe-3 text-xs sm:w-64"
                />
              </div>
            </div>

            {storeProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  No matching items in {store.storeName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear your store search or switch to All Store Items.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCat("all");
                  }}
                  className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Reset Store Filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {storeProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "about" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <h2 className="text-lg font-bold text-slate-900">About {store.storeName}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{store.description}</p>
              <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" /> {store.address}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" /> {store.contactEmail}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" /> {store.contactPhone}
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-emerald-600" /> Delivery Methods:{" "}
                  {store.deliveryMethods.map((m) => m.replace(/_/g, " ")).join(", ")}
                </p>
                {(store.socialLinks.website ||
                  store.socialLinks.instagram ||
                  store.socialLinks.twitter ||
                  store.socialLinks.facebook) && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {store.socialLinks.website && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        Web: {store.socialLinks.website}
                      </span>
                    )}
                    {store.socialLinks.instagram && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        IG: {store.socialLinks.instagram}
                      </span>
                    )}
                    {store.socialLinks.twitter && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        X: {store.socialLinks.twitter}
                      </span>
                    )}
                    {store.socialLinks.facebook && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        FB: {store.socialLinks.facebook}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Globe className="h-4 w-4" /> Seller Shipping Destinations
              </h2>
              <div className="mt-4 max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 text-slate-500">
                    <tr>
                      <th className="py-2">Country</th>
                      <th className="py-2">Delivery Fee</th>
                      <th className="py-2">Transit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {store.shippingZones.map((z) => {
                      const c = countries.find((x) => x.code === z.countryCode);
                      return (
                        <tr key={z.countryCode}>
                          <td className="py-2 font-medium text-slate-900">
                            {c?.name ?? z.countryCode} ({z.countryCode})
                          </td>
                          <td className="py-2">{formatProductPrice(z.baseFee, z.currency)}</td>
                          <td className="py-2 text-slate-500">
                            {z.estimatedDaysMin}–{z.estimatedDaysMax} days
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === "reviews" && (
          <div className="space-y-4">
            {storeReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No store reviews yet.</p>
            ) : (
              storeReviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                    <span className="text-xs font-bold text-amber-600">{r.rating}.0 ★</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{r.comment}</p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {r.customerName} ({r.customerCountry})
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "policies" && (
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { title: "Shipping & Fulfillment Policy", body: store.shippingPolicy },
              { title: "Returns & Warranty Policy", body: store.returnPolicy },
              { title: "Store Privacy Notice", body: store.privacyPolicy },
            ].map((pol) => (
              <div key={pol.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">{pol.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{pol.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Seller Modal */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Message {store.storeName}</h3>
            {contactSent ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
                  Inquiry delivered to {store.storeName} ({store.contactEmail}) in Demo Mode.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSent(false);
                    setContactOpen(false);
                  }}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setContactError(null);
                  if (!contactName.trim() || !contactEmail.includes("@") || contactMsg.trim().length < 8) {
                    setContactError("Please enter your name, valid email, and a message (8+ chars).");
                    return;
                  }
                  setContactSent(true);
                  setContactName("");
                  setContactEmail("");
                  setContactMsg("");
                }}
                className="mt-4 space-y-3"
              >
                {contactError && (
                  <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-800">
                    {contactError}
                  </p>
                )}
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={4}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Ask about sizing, shipping timelines, or custom orders..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white"
                  >
                    Send Message
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
