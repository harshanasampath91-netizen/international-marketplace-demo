"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Heart, ShoppingBag, Star, Store } from "lucide-react";
import type { Product } from "@/types";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductArtwork } from "@/components/ui/ProductArtwork";
import { formatMoney } from "@/utils/currency";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    stores,
    currencies,
    activeCurrency,
    wishlistProductIds,
    toggleWishlist,
    addToCart,
    formatProductPrice,
    t,
  } = useMarketplace();
  const [justAdded, setJustAdded] = useState(false);

  const store = stores.find((s) => s.id === product.storeId);
  const isWishlisted = wishlistProductIds.includes(product.id);
  const effectiveBase = product.discountPrice ?? product.basePrice;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.basePrice);
  const outOfStock = product.stockQuantity <= 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
        <ProductArtwork
          src={product.images[0]}
          alt={product.title}
          brand={product.brand}
          zoomOnHover
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badges.slice(0, 2).map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm"
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={t("nav.wishlist")}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border transition ${
            isWishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-slate-200/80 bg-white/90 text-slate-600 hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Stock pill */}
        {outOfStock ? (
          <span className="absolute bottom-2.5 left-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
            {t("product.outOfStock")}
          </span>
        ) : product.stockQuantity <= product.lowStockThreshold ? (
          <span className="absolute bottom-2.5 left-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-900">
            {t("product.lowStock")} ({product.stockQuantity})
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {store && (
          <Link
            href={`/store/${store.slug}`}
            className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <Store className="h-3.5 w-3.5" />
            <span className="truncate">{store.storeName}</span>
          </Link>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 text-sm font-semibold text-slate-900 transition hover:text-emerald-700"
        >
          {product.title}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-slate-900">{product.ratingAvg.toFixed(1)}</span>
          <span className="text-slate-400">({product.reviewCount})</span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-slate-900">
              {formatProductPrice(effectiveBase, product.baseCurrency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatProductPrice(product.basePrice, product.baseCurrency)}
              </span>
            )}
          </div>
          {activeCurrency !== product.baseCurrency && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              Base: {formatMoney(effectiveBase, product.baseCurrency, currencies)}
            </p>
          )}

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              outOfStock
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : justAdded
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t("product.addedToCart")}
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {outOfStock ? t("product.outOfStock") : t("product.addToCart")}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
