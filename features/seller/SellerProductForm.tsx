"use client";

import React, { useState } from "react";
import { AlertCircle, Plus, Trash2, Upload } from "lucide-react";
import type { Product, ProductVariant, SellerStore } from "@/types";
import { useMarketplace } from "@/hooks/useMarketplace";
import { validateUploadFile } from "@/lib/security/validation";
import { ProductArtwork } from "@/components/ui/ProductArtwork";

interface SellerProductFormProps {
  store: SellerStore;
  editingProduct?: Product | null;
  onSaved: () => void;
  onCancel?: () => void;
}

export function SellerProductForm({
  store,
  editingProduct,
  onSaved,
  onCancel,
}: SellerProductFormProps) {
  const { categories, saveProduct } = useMarketplace();

  const [title, setTitle] = useState(editingProduct?.title ?? "");
  const [sku, setSku] = useState(editingProduct?.sku ?? `${store.logoText}-NEW-001`);
  const [categoryId, setCategoryId] = useState(editingProduct?.categoryId ?? categories[0]?.id ?? "cat-fashion");
  const [brand, setBrand] = useState(editingProduct?.brand ?? store.storeName);
  const [basePrice, setBasePrice] = useState(String(editingProduct?.basePrice ?? 120));
  const [discountPrice, setDiscountPrice] = useState(
    editingProduct?.discountPrice ? String(editingProduct.discountPrice) : ""
  );
  const [stockQuantity, setStockQuantity] = useState(String(editingProduct?.stockQuantity ?? 20));
  const [status, setStatus] = useState<Product["status"]>(editingProduct?.status ?? "active");
  const [productType, setProductType] = useState<"physical" | "digital">(
    editingProduct?.productType ?? "physical"
  );
  const [weightGrams, setWeightGrams] = useState(
    editingProduct?.weightGrams ? String(editingProduct.weightGrams) : ""
  );
  const [dimensions, setDimensions] = useState(editingProduct?.dimensions ?? "");
  const [shortDescription, setShortDescription] = useState(editingProduct?.shortDescription ?? "");
  const [description, setDescription] = useState(editingProduct?.description ?? "");
  const [seoTitle, setSeoTitle] = useState(editingProduct?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(editingProduct?.seoDescription ?? "");
  const [imageUrls, setImageUrls] = useState<string[]>(
    editingProduct?.images ?? ["svg://package:#f1f5f9:#0f172a:#334155:1"]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>(
    editingProduct?.variants ?? [
      { id: "v-default-1", sku: `${store.logoText}-NEW-001-STD`, size: "Standard", color: "Default", stockQuantity: 20 },
    ]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile({ size: file.size, type: file.type, name: file.name });
    if (!check.valid) {
      setUploadError(check.error ?? "Invalid file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrls((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        sku: `${sku}-${prev.length + 1}`,
        size: "",
        color: "",
        stockQuantity: 10,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedBase = Number(basePrice);
    const parsedDiscount = discountPrice ? Number(discountPrice) : undefined;
    if (title.trim().length < 3) {
      setFormError("Product title must be at least 3 characters.");
      return;
    }
    if (!sku.trim()) {
      setFormError("SKU is required.");
      return;
    }
    if (Number.isNaN(parsedBase) || parsedBase <= 0) {
      setFormError("Base price must be greater than 0.");
      return;
    }
    if (parsedDiscount !== undefined && (Number.isNaN(parsedDiscount) || parsedDiscount >= parsedBase || parsedDiscount <= 0)) {
      setFormError("Discount price must be greater than 0 and lower than the base price.");
      return;
    }

    const slug =
      editingProduct?.slug ??
      `${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Math.floor(10 + Math.random() * 89)}`;

    saveProduct({
      id: editingProduct?.id,
      storeId: store.id,
      categoryId,
      slug,
      sku: sku.trim(),
      title: title.trim(),
      shortDescription: shortDescription.trim() || title.trim(),
      description: description.trim() || shortDescription.trim() || title.trim(),
      specifications: editingProduct?.specifications ?? {
        Store: store.storeName,
        BaseCurrency: store.baseCurrency,
        Type: productType === "digital" ? "Digital Download" : "Physical Item",
      },
      basePrice: parsedBase,
      discountPrice: parsedDiscount,
      baseCurrency: store.baseCurrency,
      brand: brand.trim() || store.storeName,
      status,
      productType,
      weightGrams: weightGrams ? Math.max(0, Number(weightGrams) || 0) : undefined,
      dimensions: dimensions.trim() || undefined,
      badges: parsedDiscount ? ["Special Offer"] : ["New Arrival"],
      isNewArrival: true,
      isSpecialOffer: Boolean(parsedDiscount),
      ratingAvg: editingProduct?.ratingAvg ?? 5.0,
      reviewCount: editingProduct?.reviewCount ?? 0,
      stockQuantity: Math.max(0, Number(stockQuantity) || 0),
      lowStockThreshold: 5,
      images: imageUrls.length > 0 ? imageUrls : ["svg://package:#f1f5f9:#0f172a:#334155:1"],
      visualTheme: editingProduct?.visualTheme ?? {
        bg: "#f1f5f9",
        fg: "#0f172a",
        accent: store.accentColor,
        icon: "package",
      },
      variants,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
    });
    onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {editingProduct ? `Edit Product: ${editingProduct.title}` : "Add New Product"}
          </h2>
          <p className="text-xs text-slate-500">
            Base prices are stored natively in <strong>{store.baseCurrency}</strong>.
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
        )}
      </div>

      {formError && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {formError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Product Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Handcrafted Merino Scarf"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">SKU *</label>
          <input
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Category *</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Base Price ({store.baseCurrency}) *
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Discount Price ({store.baseCurrency})
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="Optional sale price"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Total Stock Quantity *</label>
          <input
            type="number"
            min="0"
            required
            value={stockQuantity}
            onChange={(e) => setStockQuantity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Product Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Product["status"])}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          >
            <option value="active">Active (Visible in Store & Marketplace)</option>
            <option value="draft">Draft (Hidden)</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Product Type</label>
          <select
            value={productType}
            onChange={(e) => setProductType(e.target.value as "physical" | "digital")}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          >
            <option value="physical">Physical Shipped Item</option>
            <option value="digital">Digital / Downloadable Product</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Brand</label>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        {productType === "physical" && (
          <>
            <div>
              <label className="text-xs font-semibold text-slate-700">Weight (grams)</label>
              <input
                type="number"
                min="0"
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                placeholder="e.g. 450"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Dimensions (L × W × H)</label>
              <input
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="e.g. 30 × 20 × 8 cm"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Short Summary</label>
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="One-line value proposition"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Full Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* Multiple Images Upload / URL */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <label className="text-xs font-semibold text-slate-700">Product Images ({imageUrls.length})</label>
        <div className="flex flex-wrap gap-2">
          <input
            type="url"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="Paste image URL (https://...)"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!newImageUrl.trim()) return;
              setImageUrls((p) => [...p, newImageUrl.trim()]);
              setNewImageUrl("");
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
          >
            Add URL
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">
            <Upload className="h-3.5 w-3.5" />
            Upload Image
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
        {uploadError && <p className="text-xs text-rose-600">{uploadError}</p>}
        <div className="flex flex-wrap gap-3 pt-2">
          {imageUrls.map((url, idx) => (
            <div
              key={idx}
              className="relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <ProductArtwork src={url} alt={`Product preview ${idx + 1}`} />
              <button
                type="button"
                onClick={() => setImageUrls((p) => p.filter((_, i) => i !== idx))}
                aria-label="Remove image"
                className="absolute top-1 end-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/80 text-[11px] font-bold text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">Product Variations</label>
          <button
            type="button"
            onClick={handleAddVariant}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Variation
          </button>
        </div>
        {variants.map((v, i) => (
          <div key={v.id} className="grid grid-cols-4 gap-2">
            <input
              value={v.size ?? ""}
              onChange={(e) =>
                setVariants((arr) =>
                  arr.map((x, idx) => (idx === i ? { ...x, size: e.target.value } : x))
                )
              }
              placeholder="Size (e.g. M)"
              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <input
              value={v.color ?? ""}
              onChange={(e) =>
                setVariants((arr) =>
                  arr.map((x, idx) => (idx === i ? { ...x, color: e.target.value } : x))
                )
              }
              placeholder="Color"
              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              min="0"
              value={v.stockQuantity}
              onChange={(e) =>
                setVariants((arr) =>
                  arr.map((x, idx) =>
                    idx === i ? { ...x, stockQuantity: Number(e.target.value) } : x
                  )
                )
              }
              placeholder="Stock"
              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => setVariants((arr) => arr.filter((_, idx) => idx !== i))}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* SEO Fields */}
      <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-slate-700">SEO Meta Title</label>
          <input
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            placeholder="Optional custom search title"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700">SEO Meta Description</label>
          <input
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder="Optional meta description"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
      >
        {editingProduct ? "Save Product Changes" : "Publish Product to Store"}
      </button>
    </form>
  );
}
