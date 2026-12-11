"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  PackagePlus,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/DashboardShell";
import { BarChartCard } from "@/components/ui/BarChartCard";
import { OrderStatusBadge, PayoutStatusBadge, SellerStatusBadge } from "@/components/ui/StatusBadge";
import { useMarketplace } from "@/hooks/useMarketplace";
import { SellerProductForm } from "./SellerProductForm";
import { SellerDeliveryPanel } from "./SellerDeliveryPanel";
import type { OrderStatus, Product } from "@/types";
import { formatMoney } from "@/utils/currency";

export function SellerDashboardView() {
  const {
    currentUser,
    sellers,
    stores,
    products,
    categories,
    orders,
    reviews,
    payouts,
    currencies,
    switchDemoRole,
    saveProduct,
    deleteProduct,
    updateSubOrderStatus,
    updateStoreDetails,
    requestPayout,
    formatUSD,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [payoutAmount, setPayoutAmount] = useState("150");
  const [payoutMethod, setPayoutMethod] = useState("Bank Wire / Wise");
  const [payoutAccount, setPayoutAccount] = useState("IBAN •••• 4419");
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Resolve active seller & store strictly scoped to this seller
  const activeSeller =
    sellers.find((s) => s.id === currentUser.sellerId) ??
    sellers.find((s) => s.status === "approved") ??
    sellers[0];

  const activeStore = stores.find((st) => st.sellerId === activeSeller?.id);

  const [storeNameDraft, setStoreNameDraft] = useState(activeStore?.storeName ?? "");
  const [taglineDraft, setTaglineDraft] = useState(activeStore?.tagline ?? "");
  const [descDraft, setDescDraft] = useState(activeStore?.description ?? "");
  const [shippingPolDraft, setShippingPolDraft] = useState(activeStore?.shippingPolicy ?? "");
  const [returnPolDraft, setReturnPolDraft] = useState(activeStore?.returnPolicy ?? "");

  const storeProducts = useMemo(
    () => (activeStore ? products.filter((p) => p.storeId === activeStore.id) : []),
    [products, activeStore]
  );

  const storeSubOrders = useMemo(
    () =>
      activeStore
        ? orders.flatMap((o) => o.subOrders.filter((sub) => sub.storeId === activeStore.id))
        : [],
    [orders, activeStore]
  );

  const storeReviews = useMemo(
    () => (activeStore ? reviews.filter((r) => r.storeId === activeStore.id) : []),
    [reviews, activeStore]
  );

  const sellerPayouts = useMemo(
    () => (activeSeller ? payouts.filter((p) => p.sellerId === activeSeller.id) : []),
    [payouts, activeSeller]
  );

  const metrics = useMemo(() => {
    const totalSalesUSD = storeSubOrders.reduce((s, o) => s + o.subtotalUSD + o.shippingUSD, 0);
    const netEarningsUSD = storeSubOrders.reduce((s, o) => s + o.sellerNetUSD, 0);
    const paidOutUSD = sellerPayouts
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + p.amountUSD, 0);
    const pendingPayoutsUSD = sellerPayouts
      .filter((p) => p.status === "pending" || p.status === "approved")
      .reduce((s, p) => s + p.amountUSD, 0);

    return {
      totalSalesUSD,
      totalOrders: storeSubOrders.length,
      pendingOrders: storeSubOrders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length,
      completedOrders: storeSubOrders.filter((o) => o.status === "delivered").length,
      totalProducts: storeProducts.length,
      activeProducts: storeProducts.filter((p) => p.status === "active").length,
      lowStockProducts: storeProducts.filter((p) => p.stockQuantity <= p.lowStockThreshold).length,
      availableEarningsUSD: Math.max(0, netEarningsUSD - paidOutUSD - pendingPayoutsUSD),
      pendingPayoutsUSD,
    };
  }, [storeSubOrders, storeProducts, sellerPayouts]);

  const navItems: DashboardNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "my-store", label: "My Store", icon: Store },
    { id: "products", label: "Products", icon: ShoppingBag, badge: storeProducts.length },
    { id: "add-product", label: "Add Product", icon: PackagePlus },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "inventory", label: "Inventory", icon: Boxes, badge: metrics.lowStockProducts || undefined },
    { id: "orders", label: "Orders", icon: ClipboardList, badge: metrics.pendingOrders || undefined },
    { id: "customers", label: "Customers", icon: Users },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "delivery", label: "Delivery Management", icon: Truck },
    { id: "earnings", label: "Earnings", icon: DollarSign },
    { id: "payouts", label: "Payout Requests", icon: Wallet },
    { id: "store-settings", label: "Store Settings", icon: Settings },
    { id: "profile", label: "Profile Settings", icon: UserCog },
  ];

  if (!activeSeller || !activeStore) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Seller Store Pending Activation</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your seller application must be approved by the Super Admin before accessing the Seller
          Dashboard.
        </p>
        <button
          type="button"
          onClick={() => switchDemoRole("seller", "sel-1")}
          className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-xs font-semibold text-white"
        >
          Switch to Approved Demo Seller (Atelier Nord)
        </button>
      </div>
    );
  }

  const uniqueCustomers = Array.from(
    new Map(storeSubOrders.map((o) => [o.customerId, o.customerName])).entries()
  );

  const handleSaveStoreSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreDetails(activeStore.id, {
      storeName: storeNameDraft || activeStore.storeName,
      tagline: taglineDraft || activeStore.tagline,
      description: descDraft || activeStore.description,
      shippingPolicy: shippingPolDraft || activeStore.shippingPolicy,
      returnPolicy: returnPolDraft || activeStore.returnPolicy,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 1800);
  };

  return (
    <DashboardShell
      title={activeStore.storeName}
      subtitle={`Seller Studio • ${activeStore.baseCurrency} Native`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => {
        setActiveTab(id);
        if (id !== "add-product") setEditingProduct(null);
      }}
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Seller Store Demo"
            value={activeSeller.id}
            onChange={(e) => {
              const nextSel = sellers.find((s) => s.id === e.target.value);
              const nextSt = stores.find((st) => st.sellerId === nextSel?.id);
              switchDemoRole("seller", e.target.value);
              if (nextSt) {
                setStoreNameDraft(nextSt.storeName);
                setTaglineDraft(nextSt.tagline);
                setDescDraft(nextSt.description);
                setShippingPolDraft(nextSt.shippingPolicy);
                setReturnPolDraft(nextSt.returnPolicy);
              }
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
          >
            {sellers
              .filter((s) => s.status === "approved")
              .map((s) => (
                <option key={s.id} value={s.id}>
                  Viewing Store: {s.businessName}
                </option>
              ))}
          </select>
          <Link
            href={`/store/${activeStore.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            View Live Storefront <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      }
    >
      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Sales", value: formatUSD(metrics.totalSalesUSD) },
              { label: "Total Orders", value: String(metrics.totalOrders) },
              { label: "Pending Orders", value: String(metrics.pendingOrders) },
              { label: "Completed Orders", value: String(metrics.completedOrders) },
              { label: "Total Products", value: String(metrics.totalProducts) },
              { label: "Active Products", value: String(metrics.activeProducts) },
              { label: "Low Stock Alerts", value: String(metrics.lowStockProducts), warn: metrics.lowStockProducts > 0 },
              { label: "Available Earnings", value: formatUSD(metrics.availableEarningsUSD) },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p
                  className={`mt-2 text-2xl font-bold ${
                    kpi.warn ? "text-amber-600" : "text-slate-900"
                  }`}
                >
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <BarChartCard
                title="Monthly Sales Performance (USD Equivalent)"
                subtitle="6-month trend for your store sub-orders"
                data={[
                  { label: "Jul", value: 1420 },
                  { label: "Aug", value: 1890 },
                  { label: "Sep", value: 2150 },
                  { label: "Oct", value: 2480 },
                  { label: "Nov", value: 3120 },
                  { label: "Dec", value: Math.max(950, Math.round(metrics.totalSalesUSD + 2200)) },
                ]}
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4">
              <h3 className="text-sm font-bold text-slate-900">Payouts & Account</h3>
              <div className="rounded-xl bg-slate-50 p-4 text-xs">
                <p className="text-slate-500">Available Earnings</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">
                  {formatUSD(metrics.availableEarningsUSD)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-xs">
                <p className="text-slate-500">Pending Payouts</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatUSD(metrics.pendingPayoutsUSD)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("payouts")}
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white"
              >
                Request Seller Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY STORE */}
      {activeTab === "my-store" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{activeStore.storeName}</h2>
              <p className="text-sm text-slate-500">{activeStore.tagline}</p>
              <p className="mt-2 text-xs text-slate-600">
                Store URL: <code>/store/{activeStore.slug}</code> • Country: {activeStore.countryCode} •
                Base Currency: {activeStore.baseCurrency}
              </p>
            </div>
            <Link
              href={`/store/${activeStore.slug}`}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Open Public Storefront →
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-600">{activeStore.description}</p>
        </div>
      )}

      {/* 3. PRODUCTS LIST */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Store Products ({storeProducts.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setActiveTab("add-product");
              }}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              + Add New Product
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Base Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {storeProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{p.sku}</td>
                    <td className="px-4 py-3">
                      {formatMoney(p.discountPrice ?? p.basePrice, p.baseCurrency, currencies)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.stockQuantity <= p.lowStockThreshold
                            ? "font-bold text-amber-600"
                            : "text-slate-700"
                        }
                      >
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 capitalize">{p.status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setActiveTab("add-product");
                        }}
                        className="mr-2 rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                        aria-label="Edit product"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. ADD / EDIT PRODUCT */}
      {activeTab === "add-product" && (
        <SellerProductForm
          store={activeStore}
          editingProduct={editingProduct}
          onSaved={() => {
            setEditingProduct(null);
            setActiveTab("products");
          }}
          onCancel={() => {
            setEditingProduct(null);
            setActiveTab("products");
          }}
        />
      )}

      {/* 5. CATEGORIES */}
      {activeTab === "categories" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = storeProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                <p className="mt-1 text-xs text-slate-500">{cat.description}</p>
                <p className="mt-3 text-xs font-semibold text-emerald-700">
                  {count} products in your store
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. INVENTORY */}
      {activeTab === "inventory" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Inventory & Low Stock Monitor</h2>
          <div className="space-y-3">
            {storeProducts.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    SKU: {p.sku} • Low stock threshold: {p.lowStockThreshold}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {p.stockQuantity <= p.lowStockThreshold && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      <AlertTriangle className="h-3.5 w-3.5" /> Low Stock
                    </span>
                  )}
                  <input
                    type="number"
                    min="0"
                    value={p.stockQuantity}
                    onChange={(e) =>
                      saveProduct({
                        ...p,
                        stockQuantity: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Seller Sub-Orders ({storeSubOrders.length})
          </h2>
          {storeSubOrders.map((sub) => (
            <div key={sub.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {sub.subOrderNumber} • {sub.customerName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Gross: {formatUSD(sub.subtotalUSD + sub.shippingUSD)} • Commission:{" "}
                    {formatUSD(sub.commissionUSD)} • Net: <strong>{formatUSD(sub.sellerNetUSD)}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={sub.status} />
                  <select
                    aria-label="Update order status"
                    value={sub.status}
                    onChange={(e) => updateSubOrderStatus(sub.id, e.target.value as OrderStatus)}
                    className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {[
                      "pending",
                      "confirmed",
                      "processing",
                      "ready_for_shipment",
                      "shipped",
                      "out_for_delivery",
                      "delivered",
                      "cancelled",
                      "refunded",
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-slate-600">
                {sub.items.map((it) => (
                  <p key={it.id}>
                    {it.quantity}× {it.productTitle} {it.variantLabel ? `(${it.variantLabel})` : ""}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 8. CUSTOMERS */}
      {activeTab === "customers" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Store Customers ({uniqueCustomers.length})</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {uniqueCustomers.map(([cid, cname]) => {
              const count = storeSubOrders.filter((o) => o.customerId === cid).length;
              return (
                <div key={cid} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-semibold text-slate-900">{cname}</span>
                  <span className="text-xs text-slate-500">{count} order(s)</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 9. REVIEWS */}
      {activeTab === "reviews" && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Store Reviews ({storeReviews.length})</h2>
          {storeReviews.map((rev) => (
            <div key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{rev.title}</span>
                <span className="text-xs font-bold text-amber-600">{rev.rating}.0 ★</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}

      {/* 10. DELIVERY MANAGEMENT */}
      {activeTab === "delivery" && <SellerDeliveryPanel subOrders={storeSubOrders} />}

      {/* 11. EARNINGS */}
      {activeTab === "earnings" && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Seller Earnings Ledger</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="py-2">Sub-Order</th>
                  <th className="py-2">Gross</th>
                  <th className="py-2">Platform Commission</th>
                  <th className="py-2">Net Seller Earnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {storeSubOrders.map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-3 font-semibold text-slate-900">{sub.subOrderNumber}</td>
                    <td className="py-3">{formatUSD(sub.subtotalUSD + sub.shippingUSD)}</td>
                    <td className="py-3 text-rose-600">-{formatUSD(sub.commissionUSD)}</td>
                    <td className="py-3 font-bold text-emerald-700">{formatUSD(sub.sellerNetUSD)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 12. PAYOUT REQUESTS */}
      {activeTab === "payouts" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(payoutAmount);
              if (amt > 0) requestPayout(activeSeller.id, amt, payoutMethod, payoutAccount);
            }}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-slate-900">Request Seller Payout</h2>
            <p className="text-xs text-slate-500">
              Available balance: <strong>{formatUSD(metrics.availableEarningsUSD)}</strong>
            </p>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              placeholder="Amount (USD)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              required
              value={payoutMethod}
              onChange={(e) => setPayoutMethod(e.target.value)}
              placeholder="Bank Transfer / Wise / Payoneer"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              required
              value={payoutAccount}
              onChange={(e) => setPayoutAccount(e.target.value)}
              placeholder="Account details"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-3 text-xs font-semibold text-white"
            >
              Submit Payout Request
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sellerPayouts.map((pay) => (
              <div
                key={pay.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{formatUSD(pay.amountUSD)}</p>
                  <p className="text-xs text-slate-500">
                    {pay.payoutMethod} • {pay.accountSummary}
                  </p>
                </div>
                <PayoutStatusBadge status={pay.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 13. STORE SETTINGS */}
      {activeTab === "store-settings" && (
        <form
          onSubmit={handleSaveStoreSettings}
          className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-lg font-bold text-slate-900">Store Customization & Policies</h2>
          <div>
            <label className="text-xs font-semibold text-slate-700">Store Name</label>
            <input
              value={storeNameDraft || activeStore.storeName}
              onChange={(e) => setStoreNameDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Tagline</label>
            <input
              value={taglineDraft || activeStore.tagline}
              onChange={(e) => setTaglineDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={3}
              value={descDraft || activeStore.description}
              onChange={(e) => setDescDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Shipping Policy</label>
            <textarea
              rows={2}
              value={shippingPolDraft || activeStore.shippingPolicy}
              onChange={(e) => setShippingPolDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Return Policy</label>
            <textarea
              rows={2}
              value={returnPolDraft || activeStore.returnPolicy}
              onChange={(e) => setReturnPolDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Save Store Settings
            </button>
            {settingsSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Updated live storefront!
              </span>
            )}
          </div>
        </form>
      )}

      {/* 14. PROFILE SETTINGS */}
      {activeTab === "profile" && (
        <div className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Seller Profile & Plan</h2>
            <SellerStatusBadge status={activeSeller.status} />
          </div>
          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>Owner:</strong> {activeSeller.fullName}</p>
            <p><strong>Business:</strong> {activeSeller.businessName}</p>
            <p><strong>Email:</strong> {activeSeller.email}</p>
            <p><strong>Phone:</strong> {activeSeller.phone}</p>
            <p><strong>Address:</strong> {activeSeller.businessAddress}</p>
            <p><strong>Subscription Plan:</strong> {activeSeller.subscriptionPlan} (${activeSeller.subscriptionMonthlyFee}/mo)</p>
            <p>
              <strong>Commission Rate:</strong>{" "}
              {activeSeller.customCommissionRate ? `${activeSeller.customCommissionRate}% (Custom)` : "Platform Default"}
            </p>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
