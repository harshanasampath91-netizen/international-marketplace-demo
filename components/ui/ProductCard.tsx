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
    cart,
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
  const discountPct = hasDiscount
    ? Math.round(((product.basePrice - effectiveBase) / product.basePrice) * 100)
    : 0;
  const qtyInCart = cart
    .filter((ci) => ci.productId === product.id)
    .reduce((sum, ci) => sum + ci.quantity, 0);
  const outOfStock = product.stockQuantity <= 0;
  const maxReached = !outOfStock && qtyInCart >= product.stockQuantity;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || maxReached) return;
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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-white"
      >
        <ProductArtwork
          src={product.images[0]}
          alt={product.title}
          brand={product.brand}
          fit="contain"
          zoomOnHover
        />

        {/* Top Badges */}
        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          {hasDiscount && discountPct > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              -{discountPct}%
            </span>
          )}
          {product.badges.slice(0, 1).map((badge) => (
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
          className={`absolute top-3 end-3 flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition ${
            isWishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-slate-200/90 bg-white/95 text-slate-600 hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Stock pill */}
        {outOfStock ? (
          <span className="absolute bottom-2.5 start-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {t("product.outOfStock")}
          </span>
        ) : product.stockQuantity <= product.lowStockThreshold ? (
          <span className="absolute bottom-2.5 start-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
            {t("product.lowStock")} ({product.stockQuantity})
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {store && (
          <div className="mb-2 flex items-center justify-between gap-2">
            <Link
              href={`/store/${store.slug}`}
              className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
            >
              {store.logoUrl ? (
                <img
                  src={store.logoUrl}
                  alt={store.storeName}
                  className="h-4 w-4 shrink-0 rounded object-cover"
                />
              ) : (
                <Store className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{store.storeName}</span>
            </Link>
            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
              {store.countryCode}
            </span>
          </div>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900 transition hover:text-teal-700"
        >
          {product.title}
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">{product.ratingAvg.toFixed(1)}</span>
            <span className="text-slate-400">({product.reviewCount})</span>
          </div>
          {!outOfStock && product.stockQuantity > product.lowStockThreshold && (
            <span className="text-[11px] font-medium text-teal-700">{t("product.inStock")}</span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-bold text-slate-900">
              {formatProductPrice(effectiveBase, product.baseCurrency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatProductPrice(product.basePrice, product.baseCurrency)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {activeCurrency !== product.baseCurrency
              ? `Seller Base: ${formatMoney(effectiveBase, product.baseCurrency, currencies)}`
              : `Listed in ${product.baseCurrency}`}
          </p>

          <button
            type="button"
            disabled={outOfStock || maxReached}
            onClick={handleAdd}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              outOfStock || maxReached
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : justAdded
                ? "bg-teal-600 text-white"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t("product.addedToCart")}
              </>
            ) : maxReached ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Max Stock in Cart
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
