import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductDetailView } from "@/features/catalog/ProductDetailView";
import { INITIAL_PRODUCTS } from "@/lib/demo-data";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = INITIAL_PRODUCTS.find((p) => p.slug === slug);
  if (!prod) {
    return { title: "Product Details" };
  }
  return {
    title: prod.seoTitle ?? prod.title,
    description: prod.seoDescription ?? prod.shortDescription,
    openGraph: {
      title: prod.title,
      description: prod.shortDescription,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <StorefrontShell>
      <ProductDetailView slug={slug} />
    </StorefrontShell>
  );
}
