"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck, Store } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";
import type { SellerProfile } from "@/types";

export default function SellerRegisterPage() {
  const { countries, platformSettings, registerSeller, switchDemoRole } = useMarketplace();

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [businessAddress, setBusinessAddress] = useState("");
  const [password, setPassword] = useState("");
  const [businessType, setBusinessType] = useState("Independent Brand / Boutique");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submittedSeller, setSubmittedSeller] = useState<SellerProfile | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) return;
    const created = registerSeller({
      fullName,
      businessName,
      email,
      phone,
      countryCode,
      businessAddress,
      businessType,
    });
    setSubmittedSeller(created);
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {submittedSeller ? (
          <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="flex items-center gap-3 text-amber-700">
              <Clock className="h-8 w-8" />
              <div>
                <span className="text-xs font-bold tracking-wider uppercase">
                  Status: Pending Super Admin Approval
                </span>
                <h1 className="text-2xl font-bold text-slate-900">
                  Seller Application Submitted!
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Thank you, <strong>{submittedSeller.fullName}</strong>. Your application for{" "}
              <strong>{submittedSeller.businessName}</strong> is now in{" "}
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                Pending Approval
              </span>
              . Once the Super Admin approves your account, your individual store URL and Seller
              Management Studio will unlock automatically.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/admin"
                onClick={() => switchDemoRole("super_admin")}
                className="rounded-xl bg-slate-900 px-5 py-3 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Review & Approve in Super Admin Demo →
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-700"
              >
                Return to Marketplace
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Store className="h-3.5 w-3.5" /> Seller Onboarding
              </span>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Open Your Store Inside One Global Marketplace
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                Sell to international shoppers while retaining full control over your products,
                native base currency, commission structure, and self-managed delivery options.
              </p>

              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-700">
                <p className="font-bold text-slate-900">Platform Commission & Plan</p>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    Registration:{" "}
                    {platformSettings.freeSellerRegistration ? "Free Starter" : "Paid Plan"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    Default Commission: {platformSettings.commissionPercent}% ({platformSettings.commissionModel})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Verified approval workflow protects buyers & sellers</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
            >
              <h2 className="text-lg font-bold text-slate-900">Business Application Details</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-700">Full Name *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Rostova"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Business Name *</label>
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Nordic Ceramic Studio"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@brand.example"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Phone Number *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 20 7946 0000"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Country *</label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  >
                    {countries
                      .filter((c) => c.isActive)
                      .map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.name} ({c.defaultCurrency})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Business Type *</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  >
                    <option>Independent Brand / Boutique</option>
                    <option>Manufacturer / Maker</option>
                    <option>Authorized Distributor</option>
                    <option>Artisan Workshop</option>
                    <option>Specialty Food & Wellness</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-slate-700">Business Address *</label>
                  <input
                    required
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="Street, District, City, Postal Code"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-slate-700">Account Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <input
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span>
                  I accept the Seller Marketplace Agreement and confirm my store is responsible for
                  inventory accuracy, shipping zones, and arranging independent customer deliveries.
                </span>
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Submit Seller Application
              </button>
            </form>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
