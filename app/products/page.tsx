import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductCatalogView } from "@/features/catalog/ProductCatalogView";

export const metadata: Metadata = {
  title: "Explore Products",
  description: "Search, filter, and sort international products across independent global seller stores.",
};

export default function ProductsPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-12 text-sm text-slate-500">Loading catalog...</div>}>
        <ProductCatalogView />
      </Suspense>
    </StorefrontShell>
  );
}
