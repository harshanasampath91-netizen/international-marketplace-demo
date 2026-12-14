"use client";

import React from "react";
import { FileText } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function TermsPage() {
  const { platformSettings } = useMarketplace();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            <FileText className="h-4 w-4 text-slate-700" /> Terms & Conditions (Demo Template)
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {platformSettings.brandName} Terms of Use
          </h1>
          <p className="text-xs text-slate-500">
            Interactive Demo Notice: All transactions in this demo are marked DEMO ONLY and do not
            constitute binding purchases or real monetary charges.
          </p>

          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <section>
              <h2 className="text-base font-bold text-slate-900">1. Multi-Vendor Marketplace Role</h2>
              <p className="mt-1">
                {platformSettings.brandName} provides central marketplace discovery, checkout, and
                account management. Independent approved sellers remain responsible for product
                authenticity, stock availability, and delivery fulfillment.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">2. Currency & Pricing Transparency</h2>
              <p className="mt-1">
                Displayed prices in your chosen currency are converted estimates based on configured
                exchange rates. Seller base currency pricing and actual checkout settlement currency
                are explicitly shown prior to order confirmation.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">3. Independent Seller Deliveries</h2>
              <p className="mt-1">
                Sellers arrange their own deliveries via third-party couriers, seller riders, or
                customer pickup and publish tracking updates on each seller sub-order.
              </p>
            </section>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
