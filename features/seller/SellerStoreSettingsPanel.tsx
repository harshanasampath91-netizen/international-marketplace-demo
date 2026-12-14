"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe, Truck } from "lucide-react";
import type { DeliveryMethodType, SellerStore, ShippingZone } from "@/types";
import { useMarketplace } from "@/hooks/useMarketplace";

interface SellerStoreSettingsPanelProps {
  store: SellerStore;
}

export function SellerStoreSettingsPanel({ store }: SellerStoreSettingsPanelProps) {
  const { countries, updateStoreDetails } = useMarketplace();

  const [storeName, setStoreName] = useState(store.storeName);
  const [tagline, setTagline] = useState(store.tagline);
  const [description, setDescription] = useState(store.description);
  const [contactEmail, setContactEmail] = useState(store.contactEmail);
  const [contactPhone, setContactPhone] = useState(store.contactPhone);
  const [address, setAddress] = useState(store.address);
  const [accentColor, setAccentColor] = useState(store.accentColor);
  const [layoutStyle, setLayoutStyle] = useState<SellerStore["layoutStyle"]>(store.layoutStyle);
  const [shippingPolicy, setShippingPolicy] = useState(store.shippingPolicy);
  const [returnPolicy, setReturnPolicy] = useState(store.returnPolicy);
  const [privacyPolicy, setPrivacyPolicy] = useState(store.privacyPolicy);
  const [website, setWebsite] = useState(store.socialLinks.website ?? "");
  const [instagram, setInstagram] = useState(store.socialLinks.instagram ?? "");
  const [twitter, setTwitter] = useState(store.socialLinks.twitter ?? "");
  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethodType[]>(store.deliveryMethods);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>(store.shippingZones);
  const [saved, setSaved] = useState(false);

  const toggleMethod = (method: DeliveryMethodType) => {
    setDeliveryMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const handleZoneChange = (countryCode: string, updates: Partial<ShippingZone>) => {
    setShippingZones((prev) =>
      prev.map((z) => (z.countryCode === countryCode ? { ...z, ...updates } : z))
    );
  };

  const handleAddZone = (countryCode: string) => {
    if (shippingZones.some((z) => z.countryCode === countryCode)) return;
    setShippingZones((prev) => [
      ...prev,
      {
        countryCode,
        baseFee: 15,
        currency: store.baseCurrency,
        estimatedDaysMin: 3,
        estimatedDaysMax: 7,
        isActive: true,
      },
    ]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreDetails(store.id, {
      storeName: storeName.trim() || store.storeName,
      tagline: tagline.trim() || store.tagline,
      description: description.trim() || store.description,
      contactEmail: contactEmail.trim() || store.contactEmail,
      contactPhone: contactPhone.trim() || store.contactPhone,
      address: address.trim() || store.address,
      accentColor,
      layoutStyle,
      shippingPolicy: shippingPolicy.trim() || store.shippingPolicy,
      returnPolicy: returnPolicy.trim() || store.returnPolicy,
      privacyPolicy: privacyPolicy.trim() || store.privacyPolicy,
      socialLinks: {
        website: website.trim() || undefined,
        instagram: instagram.trim() || undefined,
        twitter: twitter.trim() || undefined,
      },
      deliveryMethods: deliveryMethods.length > 0 ? deliveryMethods : ["third_party_courier"],
      shippingZones,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const availableCountriesToAdd = countries.filter(
    (c) => c.isActive && !shippingZones.some((z) => z.countryCode === c.code)
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Branding & Policies */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Storefront Branding & Info</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Store Name</label>
              <input
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Layout Style</label>
              <select
                value={layoutStyle}
                onChange={(e) => setLayoutStyle(e.target.value as SellerStore["layoutStyle"])}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="editorial">Editorial</option>
                <option value="minimal">Minimal</option>
                <option value="showcase">Showcase</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Tagline</label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Store Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Contact Phone</label>
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Store Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Website</label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Instagram</label>
              <input
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@yourstore"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Accent Color</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 p-0.5"
                />
                <span className="font-mono text-xs text-slate-500">{accentColor}</span>
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">X / Twitter</label>
            <input
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              placeholder="@handle"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Policies & Delivery Methods */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Policies & Fulfillment Methods</h2>
          <div>
            <label className="text-xs font-semibold text-slate-700">Shipping Policy</label>
            <textarea
              rows={2}
              value={shippingPolicy}
              onChange={(e) => setShippingPolicy(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Return Policy</label>
            <textarea
              rows={2}
              value={returnPolicy}
              onChange={(e) => setReturnPolicy(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Privacy Policy</label>
            <textarea
              rows={2}
              value={privacyPolicy}
              onChange={(e) => setPrivacyPolicy(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Truck className="h-3.5 w-3.5 text-emerald-600" /> Supported Delivery Options
            </p>
            {[
              { id: "seller_own_delivery", label: "Seller's Own Delivery Person" },
              { id: "third_party_courier", label: "Third-Party Courier Service" },
              { id: "customer_pickup", label: "Customer Pickup" },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={deliveryMethods.includes(opt.id as DeliveryMethodType)}
                  onChange={() => toggleMethod(opt.id as DeliveryMethodType)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Seller Shipping Zones Manager */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
              <Globe className="h-4 w-4 text-sky-600" /> Shipping Destinations & Fees (
              {store.baseCurrency})
            </h2>
            <p className="text-xs text-slate-500">
              Configure which countries your store ships to, delivery fees, and free-shipping
              thresholds.
            </p>
          </div>

          {availableCountriesToAdd.length > 0 && (
            <select
              aria-label="Add shipping destination country"
              value=""
              onChange={(e) => {
                if (e.target.value) handleAddZone(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
            >
              <option value="">+ Add Country Zone</option>
              {availableCountriesToAdd.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 text-slate-500">
              <tr>
                <th className="py-2 pe-3">Country</th>
                <th className="py-2 pe-3">Fee ({store.baseCurrency})</th>
                <th className="py-2 pe-3">Free Over ({store.baseCurrency})</th>
                <th className="py-2 pe-3">Min–Max Days</th>
                <th className="py-2">Enabled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shippingZones.map((zone) => {
                const c = countries.find((x) => x.code === zone.countryCode);
                return (
                  <tr key={zone.countryCode}>
                    <td className="py-2.5 pe-3 font-semibold text-slate-900">
                      {c?.name ?? zone.countryCode} ({zone.countryCode})
                    </td>
                    <td className="py-2.5 pe-3">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={zone.baseFee}
                        onChange={(e) =>
                          handleZoneChange(zone.countryCode, {
                            baseFee: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pe-3">
                      <input
                        type="number"
                        min="0"
                        placeholder="Optional"
                        value={zone.freeShippingThreshold ?? ""}
                        onChange={(e) =>
                          handleZoneChange(zone.countryCode, {
                            freeShippingThreshold: e.target.value
                              ? Math.max(0, Number(e.target.value))
                              : undefined,
                          })
                        }
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pe-3">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          value={zone.estimatedDaysMin}
                          onChange={(e) =>
                            handleZoneChange(zone.countryCode, {
                              estimatedDaysMin: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <span>–</span>
                        <input
                          type="number"
                          min="1"
                          value={zone.estimatedDaysMax}
                          onChange={(e) =>
                            handleZoneChange(zone.countryCode, {
                              estimatedDaysMax: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                      </div>
                    </td>
                    <td className="py-2.5">
                      <input
                        type="checkbox"
                        checked={zone.isActive}
                        onChange={(e) =>
                          handleZoneChange(zone.countryCode, { isActive: e.target.checked })
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-6 py-3 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Save Store Settings & Shipping Zones
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Storefront & shipping settings updated!
          </span>
        )}
      </div>
    </form>
  );
}
