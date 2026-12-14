"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  ZoomIn,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { ProductArtwork } from "@/components/ui/ProductArtwork";
import { ProductCard } from "@/components/ui/ProductCard";
import { formatMoney } from "@/utils/currency";

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const {
    products,
    stores,
    categories,
    countries,
    currencies,
    reviews,
    activeCountry,
    activeCurrency,
    cart,
    wishlistProductIds,
    currentUser,
    addToCart,
    toggleWishlist,
    addReview,
    formatProductPrice,
    t,
  } = useMarketplace();

  const product = products.find((p) => p.slug === slug);
  const store = stores.find((s) => s.id === product?.storeId);
  const category = categories.find((c) => c.id === product?.categoryId);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product?.variants[0]?.id
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.status === "active" && (p.categoryId === product.categoryId || p.storeId === product.storeId))
      .slice(0, 4);
  }, [products, product]);

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [reviews, product]
  );

  if (!product || !store) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This listing may have been removed or archived by its seller.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const baseUnit = activeVariant?.priceOverride ?? product.discountPrice ?? product.basePrice;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.basePrice);
  const maxStock = activeVariant?.stockQuantity ?? product.stockQuantity;
  const qtyAlreadyInCart = cart
    .filter((ci) => ci.productId === product.id && ci.variantId === activeVariant?.id)
    .reduce((sum, ci) => sum + ci.quantity, 0);
  const remainingStock = Math.max(0, maxStock - qtyAlreadyInCart);
  const isWishlisted = wishlistProductIds.includes(product.id);

  const shippingZone = store.shippingZones.find(
    (z) => z.countryCode === activeCountry && z.isActive
  );
  const countryObj = countries.find((c) => c.code === activeCountry);
  const storeCountryObj = countries.find((c) => c.code === store.countryCode);

  const handleAddToCart = () => {
    if (remainingStock <= 0) return;
    addToCart(product.id, Math.min(quantity, remainingStock), activeVariant?.id);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (remainingStock <= 0) return;
    addToCart(product.id, Math.min(quantity, remainingStock), activeVariant?.id);
    router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);
    if (reviewTitle.trim().length < 3 || reviewComment.trim().length < 8) {
      setReviewError("Please write a headline (3+ chars) and review details (8+ chars).");
      return;
    }
    addReview({
      productId: product.id,
      storeId: store.id,
      customerId: currentUser.id,
      customerName: currentUser.name,
      customerCountry: activeCountry,
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      isVerifiedPurchase: true,
    });
    setReviewTitle("");
    setReviewComment("");
    setReviewRating(5);
    setReviewSuccess(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-slate-900">Products</Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/products?category=${category.slug}`} className="hover:text-slate-900">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-slate-900">{product.title}</span>
      </nav>

      {/* Main Split View */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery + Zoom */}
        <div className="space-y-4 lg:col-span-6">
          <div
            onClick={() => setZoomOpen(true)}
            className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border border-slate-200 bg-white"
          >
            <ProductArtwork
              src={product.images[selectedImageIdx] ?? product.images[0]}
              alt={product.title}
              brand={product.brand}
              zoomOnHover
            />
            <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
              <ZoomIn className="h-3.5 w-3.5" />
              Click to zoom
            </span>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden rounded-2xl border transition ${
                    selectedImageIdx === idx
                      ? "border-slate-900 ring-2 ring-slate-900/20"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <ProductArtwork src={img} alt={`${product.title} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white"
                >
                  {b}
                </span>
              ))}
              <span className="text-xs font-medium text-slate-400">
                SKU: {activeVariant?.sku ?? product.sku}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {product.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{product.shortDescription}</p>

            <div className="mt-3 flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount} reviews)
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-medium text-slate-600">Brand: {product.brand}</span>
            </div>
          </div>

          {/* Pricing Block (Estimated Display vs Seller Native Base Price) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-slate-900">
                {formatProductPrice(baseUnit, product.baseCurrency)}
              </span>
              {hasDiscount && (
                <span className="text-base text-slate-400 line-through">
                  {formatProductPrice(product.basePrice, product.baseCurrency)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {t("product.estimatedDisplay")} ({activeCurrency}) • {t("product.sellerBasePrice")}:{" "}
              <strong className="text-slate-700">
                {formatMoney(baseUnit, product.baseCurrency, currencies)}
              </strong>{" "}
              ({product.baseCurrency})
            </p>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                Options ({product.variants.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const label = [v.size, v.color].filter(Boolean).join(" • ") || v.sku;
                  const active = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-white/40"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock, Quantity, Add to Cart, Buy Now */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={`font-semibold ${
                  remainingStock > 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {maxStock <= 0
                  ? t("product.outOfStock")
                  : remainingStock <= 0
                  ? `All ${maxStock} available unit(s) are already in your cart`
                  : `${t("product.inStock")} — ${remainingStock} remaining (${maxStock} total)`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:text-slate-900"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, remainingStock), q + 1))
                  }
                  className="p-3 text-slate-600 hover:text-slate-900"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={remainingStock <= 0}
                onClick={handleAddToCart}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                  addedFeedback
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400"
                }`}
              >
                {addedFeedback ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {addedFeedback
                  ? t("product.addedToCart")
                  : remainingStock <= 0 && maxStock > 0
                  ? "Max Stock in Cart"
                  : t("product.addToCart")}
              </button>

              <button
                type="button"
                disabled={remainingStock <= 0}
                onClick={handleBuyNow}
                className="rounded-xl border border-slate-900 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-40"
              >
                {t("product.buyNow")}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={t("nav.wishlist")}
                className={`rounded-xl border p-3 transition ${
                  isWishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-600 hover:text-rose-600"
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          {/* Seller & Delivery Box */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {store.logoUrl ? (
                    <img
                      src={store.logoUrl}
                      alt={store.storeName}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-xs font-bold text-slate-900">{store.logoText}</span>
                  )}
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t("product.soldBy")}</p>
                  <Link
                    href={`/store/${store.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-teal-700"
                  >
                    {store.storeName}
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {storeCountryObj?.name ?? store.countryCode} ({store.countryCode})
                    </span>
                  </Link>
                </div>
              </div>
              <Link
                href={`/store/${store.slug}`}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Store className="mr-1 inline h-3.5 w-3.5" />
                Visit Store
              </Link>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs">
              {shippingZone ? (
                <div className="flex items-start gap-2.5 text-slate-700">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">
                      {t("product.shipsTo")}: {countryObj?.name ?? activeCountry} ({activeCountry}) — Est.{" "}
                      {shippingZone.estimatedDaysMin}–{shippingZone.estimatedDaysMax} business days
                    </p>
                    <p className="mt-0.5 text-slate-500">
                      Seller delivery fee: {formatProductPrice(shippingZone.baseFee, shippingZone.currency)}{" "}
                      • Fulfilled via{" "}
                      {store.deliveryMethods.map((m) => m.replace(/_/g, " ")).join(", ")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {t("product.noShippingToCountry")} ({countryObj?.name}). Switch destination
                    country or contact the seller.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specifications */}
      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">{t("product.description")}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{store.shippingPolicy}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">{t("product.specifications")}</h2>
          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            {Object.entries(product.specifications).map(([key, val]) => (
              <div key={key} className="flex justify-between gap-4 py-2.5">
                <dt className="font-medium text-slate-500">{key}</dt>
                <dd className="text-right font-semibold text-slate-900">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">
          {t("product.reviews")} ({productReviews.length})
        </h2>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {productReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review this item.</p>
            ) : (
              productReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{rev.title}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rev.comment}</p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {rev.customerName} ({rev.customerCountry}) •{" "}
                    {rev.isVerifiedPurchase ? "Demo Sample Review" : "Customer"}
                  </p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl bg-slate-50 p-5 lg:col-span-5">
            <h3 className="text-sm font-bold text-slate-900">Write a Product Review</h3>
            {reviewSuccess && (
              <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800">
                Thank you! Your demo review is now visible.
              </div>
            )}
            {reviewError && (
              <div className="rounded-xl bg-rose-50 p-2.5 text-xs font-semibold text-rose-800">
                {reviewError}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600">Rating:</span>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share fit, sound, build quality, or delivery experience..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Submit Review
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-slate-900">{t("product.relatedProducts")}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
          >
            <div className="aspect-square overflow-hidden rounded-2xl">
              <ProductArtwork
                src={product.images[selectedImageIdx] ?? product.images[0]}
                alt={product.title}
                brand={product.brand}
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-2">
              <span className="text-sm font-semibold text-slate-900">{product.title}</span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Close Zoom
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
