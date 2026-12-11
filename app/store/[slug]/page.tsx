import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { SellerStorefrontView } from "@/features/storefront/SellerStorefrontView";
import { INITIAL_STORES } from "@/lib/demo-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = INITIAL_STORES.find((s) => s.slug === slug);
  if (!store) return { title: "Seller Store" };
  return {
    title: `${store.storeName} — Official Store`,
    description: store.tagline,
    openGraph: {
      title: store.storeName,
      description: store.description,
    },
  };
}

export default async function SellerStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <StorefrontShell>
      <SellerStorefrontView slug={slug} />
    </StorefrontShell>
  );
}
