"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function PrivacyPolicyPage() {
  const { platformSettings } = useMarketplace();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Privacy Policy (Demo Template)
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {platformSettings.brandName} Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">
            Interactive Demo Notice: In this frontend demo, user actions are stored locally inside
            your own browser (`localStorage`) and are not transmitted to external payment gateways.
          </p>

          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <section>
              <h2 className="text-base font-bold text-slate-900">1. Information Scope</h2>
              <p className="mt-1">
                When operating in production, {platformSettings.brandName} collects only the
                account, shipping address, and order metadata required for sellers to fulfill your
                purchases and for platform security.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">2. Multi-Vendor Order Sharing</h2>
              <p className="mt-1">
                Because each seller manages their own inventory and deliveries, only the relevant
                sub-order and delivery address are shared with the specific seller fulfilling that
                item.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">3. Payment Data Isolation</h2>
              <p className="mt-1">
                Raw card credentials are never collected or stored on {platformSettings.brandName}{" "}
                servers. Production card processing delegates directly to PCI-compliant gateways.
              </p>
            </section>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
