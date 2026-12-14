"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Lock,
  PackagePlus,
  Search,
  Settings,
  ShieldAlert,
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
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { BarChartCard } from "@/components/ui/BarChartCard";
import { OrderStatusBadge, PayoutStatusBadge, SellerStatusBadge } from "@/components/ui/StatusBadge";
import { useMarketplace } from "@/hooks/useMarketplace";
import { SellerProductForm } from "./SellerProductForm";
import { SellerDeliveryPanel } from "./SellerDeliveryPanel";
import { SellerStoreSettingsPanel } from "./SellerStoreSettingsPanel";
import type { OrderStatus, Product, SellerProfile } from "@/types";
import { formatMoney } from "@/utils/currency";

function SellerProfileEditor({ seller }: { seller: SellerProfile }) {
  const { updateSellerProfile } = useMarketplace();
  const [fullName, setFullName] = useState(seller.fullName);
  const [phone, setPhone] = useState(seller.phone);
  const [businessAddress, setBusinessAddress] = useState(seller.businessAddress);
  const [businessType, setBusinessType] = useState(seller.businessType);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSellerProfile(seller.id, {
      fullName: fullName.trim() || seller.fullName,
      phone: phone.trim() || seller.phone,
      businessAddress: businessAddress.trim() || seller.businessAddress,
      businessType: businessType.trim() || seller.businessType,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <form onSubmit={handleSave} className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Seller Profile & Plan</h2>
          <p className="text-xs text-slate-500">{seller.businessName} • {seller.email}</p>
        </div>
        <SellerStatusBadge status={seller.status} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-slate-700">Owner Full Name</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700">Phone</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Business Type</label>
          <input
            required
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Business Address</label>
          <input
            required
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
        <p>
          <strong>Subscription Plan:</strong> {seller.subscriptionPlan} (${seller.subscriptionMonthlyFee}/mo • {seller.subscriptionStatus})
        </p>
        <p>
          <strong>Commission Rate:</strong>{" "}
          {seller.customCommissionRate ? `${seller.customCommissionRate}% (Custom Seller Rate)` : "Platform Default"}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
        >
          Save Profile
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Profile saved
          </span>
        )}
      </div>
    </form>
  );
}

export function SellerDashboardView() {
  const {
    currentUser,
    isHydrated,
    demoModeEnabled,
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
    requestPayout,
    formatUSD,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [payoutAmount, setPayoutAmount] = useState("150");
  const [payoutMethod, setPayoutMethod] = useState("Bank Wire / Wise");
  const [payoutAccount, setPayoutAccount] = useState("IBAN •••• 4419");
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [payoutSuccess, setPayoutSuccess] = useState(false);

  // Resolve active seller strictly scoped to authenticated seller (no cross-seller fallback)
  const activeSeller =
    currentUser.role === "seller"
      ? sellers.find((s) => s.id === currentUser.sellerId)
      : currentUser.role === "super_admin" && demoModeEnabled
      ? sellers.find((s) => s.id === currentUser.sellerId) ??
        sellers.find((s) => s.status === "approved")
      : undefined;

  const activeStore = stores.find((st) => st.sellerId === activeSeller?.id);

  const storeProducts = useMemo(
    () => (activeStore ? products.filter((p) => p.storeId === activeStore.id) : []),
    [products, activeStore]
  );

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return storeProducts;
    const q = productSearch.toLowerCase();
    return storeProducts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [storeProducts, productSearch]);

  const storeSubOrders = useMemo(
    () =>
      activeStore
        ? orders.flatMap((o) => o.subOrders.filter((sub) => sub.storeId === activeStore.id))
        : [],
    [orders, activeStore]
  );

  const filteredSubOrders = useMemo(() => {
    if (orderStatusFilter === "all") return storeSubOrders;
    return storeSubOrders.filter((o) => o.status === orderStatusFilter);
  }, [storeSubOrders, orderStatusFilter]);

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
    const totalCommissionUSD = storeSubOrders.reduce((s, o) => s + o.commissionUSD, 0);
    const netEarningsUSD = storeSubOrders.reduce((s, o) => s + o.sellerNetUSD, 0);
    const paidOutUSD = sellerPayouts
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + p.amountUSD, 0);
    const pendingPayoutsUSD = sellerPayouts
      .filter((p) => p.status === "pending" || p.status === "approved")
      .reduce((s, p) => s + p.amountUSD, 0);

    return {
      totalSalesUSD,
      totalCommissionUSD,
      netEarningsUSD,
      totalOrders: storeSubOrders.length,
      pendingOrders: storeSubOrders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
      ).length,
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

  if (!isHydrated) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-slate-500">
          Verifying Seller Studio access...
        </div>
      </StorefrontShell>
    );
  }

  if (!activeSeller) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-slate-900">
              Approved Seller Account Required
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Seller Management Studio is restricted to approved independent seller accounts.
              Apply to sell on the marketplace or sign in with an approved seller account.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/seller/register"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Apply as a Seller
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Return to Marketplace
              </Link>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (activeSeller.status !== "approved" || !activeStore) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <div className="mt-4 flex justify-center">
              <SellerStatusBadge status={activeSeller.status} />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              {activeSeller.status === "pending"
                ? "Seller Store Pending Approval"
                : activeSeller.status === "rejected"
                ? "Seller Application Declined"
                : "Seller Account Suspended"}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {activeSeller.status === "pending"
                ? "Your seller registration is awaiting review by the Website Owner. Management features and store catalog tools remain locked until your application is approved."
                : activeSeller.status === "rejected"
                ? `Your application was declined${
                    activeSeller.rejectionReason ? `: ${activeSeller.rejectionReason}` : "."
                  }`
                : "Your seller account is currently suspended and cannot access Seller Management Studio."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Return to Marketplace
              </Link>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  const uniqueCustomers = Array.from(
    new Map(storeSubOrders.map((o) => [o.customerId, o.customerName])).entries()
  );

  const handlePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutError(null);
    setPayoutSuccess(false);
    const amt = Number(payoutAmount);
    if (Number.isNaN(amt) || amt <= 0) {
      setPayoutError("Enter a valid payout amount greater than $0.");
      return;
    }
    if (amt > metrics.availableEarningsUSD) {
      setPayoutError(
        `Requested amount exceeds available balance (${formatUSD(metrics.availableEarningsUSD)}).`
      );
      return;
    }
    if (!payoutMethod.trim() || !payoutAccount.trim()) {
      setPayoutError("Please provide payout method and account details.");
      return;
    }
    requestPayout(activeSeller.id, amt, payoutMethod.trim(), payoutAccount.trim());
    setPayoutSuccess(true);
    setTimeout(() => setPayoutSuccess(false), 2500);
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
          {demoModeEnabled && currentUser.role === "super_admin" && (
            <select
              aria-label="Select Seller Store Demo"
              value={activeSeller.id}
              onChange={(e) => switchDemoRole("seller", e.target.value)}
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
          )}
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
              {
                label: "Low Stock Alerts",
                value: String(metrics.lowStockProducts),
                warn: metrics.lowStockProducts > 0,
              },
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
                title="Monthly Sales Performance (Demo Trend • USD)"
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
                Store URL: <code>/store/{activeStore.slug}</code> • Country: {activeStore.countryCode}{" "}
                • Base Currency: {activeStore.baseCurrency} • Shipping Zones:{" "}
                {activeStore.shippingZones.filter((z) => z.isActive).length}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("store-settings")}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Customize Store & Shipping
              </button>
              <Link
                href={`/store/${activeStore.slug}`}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
              >
                Open Public Storefront →
              </Link>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">{activeStore.description}</p>
        </div>
      )}

      {/* 3. PRODUCTS LIST */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Store Products ({filteredProducts.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 start-3 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search title or SKU..."
                  className="rounded-xl border border-slate-200 bg-white py-2 ps-8 pe-3 text-xs"
                />
              </div>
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
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No products match your search.
            </div>
          ) : (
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
                  {filteredProducts.map((p) => (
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
          )}
        </div>
      )}

      {/* 4. ADD / EDIT PRODUCT */}
      {activeTab === "add-product" && (
        <SellerProductForm
          key={editingProduct?.id ?? "new"}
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
                    aria-label={`Stock quantity for ${p.title}`}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Seller Sub-Orders ({filteredSubOrders.length})
            </h2>
            <select
              aria-label="Filter sub-orders by status"
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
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

          {filteredSubOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No sub-orders found for this filter.
            </div>
          ) : (
            filteredSubOrders.map((sub) => (
              <div key={sub.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {sub.subOrderNumber} • {sub.customerName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Gross: {formatUSD(sub.subtotalUSD + sub.shippingUSD)} • Commission:{" "}
                      {formatUSD(sub.commissionUSD)} • Net:{" "}
                      <strong>{formatUSD(sub.sellerNetUSD)}</strong>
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
                      {it.quantity}× {it.productTitle}{" "}
                      {it.variantLabel ? `(${it.variantLabel})` : ""}
                    </p>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 8. CUSTOMERS */}
      {activeTab === "customers" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Store Customers ({uniqueCustomers.length})
          </h2>
          {uniqueCustomers.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No buyers have ordered from this store yet.</p>
          ) : (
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
          )}
        </div>
      )}

      {/* 9. REVIEWS */}
      {activeTab === "reviews" && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Store Reviews ({storeReviews.length})</h2>
          {storeReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No customer reviews on this store yet.
            </div>
          ) : (
            storeReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{rev.title}</span>
                  <span className="text-xs font-bold text-amber-600">{rev.rating}.0 ★</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 10. DELIVERY MANAGEMENT */}
      {activeTab === "delivery" && <SellerDeliveryPanel subOrders={storeSubOrders} />}

      {/* 11. EARNINGS */}
      {activeTab === "earnings" && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Seller Earnings Ledger</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 text-xs">
              <p className="text-slate-500">Gross Sales</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatUSD(metrics.totalSalesUSD)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 text-xs">
              <p className="text-slate-500">Platform Commission Deducted</p>
              <p className="mt-1 text-lg font-bold text-rose-600">
                -{formatUSD(metrics.totalCommissionUSD)}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4 text-xs">
              <p className="text-emerald-800">Net Earnings</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">
                {formatUSD(metrics.netEarningsUSD)}
              </p>
            </div>
          </div>

          {storeSubOrders.length === 0 ? (
            <p className="text-xs text-slate-500">No earnings entries recorded yet.</p>
          ) : (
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
                      <td className="py-3 font-bold text-emerald-700">
                        {formatUSD(sub.sellerNetUSD)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 12. PAYOUT REQUESTS */}
      {activeTab === "payouts" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handlePayoutSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-base font-bold text-slate-900">Request Seller Payout (Demo)</h2>
            <p className="text-xs text-slate-500">
              Available balance: <strong>{formatUSD(metrics.availableEarningsUSD)}</strong>
            </p>
            {payoutError && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {payoutError}
              </div>
            )}
            {payoutSuccess && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Payout request submitted for Super Admin review.
              </div>
            )}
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
              disabled={metrics.availableEarningsUSD <= 0}
              className="w-full rounded-xl bg-slate-900 py-3 text-xs font-semibold text-white disabled:opacity-40"
            >
              Submit Payout Request
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sellerPayouts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                No payout requests submitted yet.
              </div>
            ) : (
              sellerPayouts.map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{formatUSD(pay.amountUSD)}</p>
                    <p className="text-xs text-slate-500">
                      {pay.payoutMethod} • {pay.accountSummary}
                      {pay.payoutReference ? ` • Ref: ${pay.payoutReference}` : ""}
                    </p>
                  </div>
                  <PayoutStatusBadge status={pay.status} />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 13. STORE SETTINGS */}
      {activeTab === "store-settings" && (
        <SellerStoreSettingsPanel key={activeStore.id} store={activeStore} />
      )}

      {/* 14. PROFILE SETTINGS */}
      {activeTab === "profile" && (
        <SellerProfileEditor key={activeSeller.id} seller={activeSeller} />
      )}
    </DashboardShell>
  );
}
