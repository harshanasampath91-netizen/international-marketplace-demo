"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Coins,
  CreditCard,
  Download,
  FolderTree,
  Globe,
  Languages,
  LayoutDashboard,
  Lock,
  Percent,
  RotateCcw,
  Settings,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/DashboardShell";
import { BarChartCard } from "@/components/ui/BarChartCard";
import { OrderStatusBadge, PayoutStatusBadge, SellerStatusBadge } from "@/components/ui/StatusBadge";
import { useMarketplace } from "@/hooks/useMarketplace";
import type { CommissionModel, CurrencyCode } from "@/types";

export function AdminDashboardView() {
  const {
    platformSettings,
    sellers,
    stores,
    customers,
    products,
    categories,
    orders,
    transactions,
    payouts,
    countries,
    languages,
    currencies,
    banners,
    updateSellerStatus,
    updateSellerCommission,
    saveProduct,
    deleteProduct,
    upsertCategory,
    deleteCategory,
    updatePlatformSettings,
    updatePayoutStatus,
    toggleLanguageActive,
    updateCurrencyConfig,
    updateCountryConfig,
    upsertBanner,
    resetDemoState,
    formatUSD,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState("dashboard");

  // Category creation state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Website settings local drafts
  const [brandDraft, setBrandDraft] = useState(platformSettings.brandName);
  const [logoDraft, setLogoDraft] = useState(platformSettings.logoText);
  const [taglineDraft, setTaglineDraft] = useState(platformSettings.tagline);
  const [announceDraft, setAnnounceDraft] = useState(platformSettings.announcementText);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const totalRevenueUSD = orders.reduce((s, o) => s + o.totalUSD, 0);
    const allSubOrders = orders.flatMap((o) => o.subOrders);
    const totalCommissionUSD = allSubOrders.reduce((s, sub) => s + sub.commissionUSD, 0);
    return {
      totalRevenueUSD,
      totalCommissionUSD,
      totalSellers: sellers.length,
      activeSellers: sellers.filter((s) => s.status === "approved").length,
      pendingSellers: sellers.filter((s) => s.status === "pending").length,
      totalCustomers: customers.length,
      totalProducts: products.length,
      totalOrders: orders.length,
    };
  }, [orders, sellers, customers, products]);

  const navItems: DashboardNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "sellers", label: "Sellers", icon: Store, badge: metrics.pendingSellers || undefined },
    { id: "customers", label: "Customers", icon: Users },
    { id: "products", label: "Products", icon: ShoppingBag },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ClipboardList },
    { id: "transactions", label: "Transactions", icon: CreditCard },
    { id: "commissions", label: "Commissions", icon: Percent },
    {
      id: "payouts",
      label: "Seller Payouts",
      icon: Wallet,
      badge: payouts.filter((p) => p.status === "pending").length || undefined,
    },
    { id: "countries", label: "Countries", icon: Globe },
    { id: "languages", label: "Languages", icon: Languages },
    { id: "currencies", label: "Currencies", icon: Coins },
    { id: "payments", label: "Payment Settings", icon: CreditCard },
    { id: "website", label: "Website Settings", icon: Settings },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "security", label: "Security & Permissions", icon: Lock },
  ];

  const notifySaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleExportCsv = () => {
    const rows = [
      ["Store", "SubOrders", "GrossSalesUSD", "PlatformCommissionUSD", "NetSellerUSD"],
      ...stores.map((st) => {
        const subs = orders.flatMap((o) => o.subOrders).filter((s) => s.storeId === st.id);
        const gross = subs.reduce((a, b) => a + b.subtotalUSD + b.shippingUSD, 0);
        const comm = subs.reduce((a, b) => a + b.commissionUSD, 0);
        const net = subs.reduce((a, b) => a + b.sellerNetUSD, 0);
        return [st.storeName, String(subs.length), gross.toFixed(2), comm.toFixed(2), net.toFixed(2)];
      }),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "marketplace-seller-financial-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      title="Super Admin"
      subtitle="Central Marketplace Control"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerAction={
        savedNotice ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" />
            {savedNotice}
          </span>
        ) : undefined
      }
    >
      {/* 1. OVERVIEW */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Revenue (GMV)", value: formatUSD(metrics.totalRevenueUSD) },
              { label: "Platform Commission", value: formatUSD(metrics.totalCommissionUSD) },
              { label: "Active / Total Sellers", value: `${metrics.activeSellers} / ${metrics.totalSellers}` },
              { label: "Pending Seller Apps", value: String(metrics.pendingSellers), alert: metrics.pendingSellers > 0 },
              { label: "Total Customers", value: String(metrics.totalCustomers) },
              { label: "Total Products", value: String(metrics.totalProducts) },
              { label: "Total Orders", value: String(metrics.totalOrders) },
              { label: "Commission Model", value: `${platformSettings.commissionPercent}% (${platformSettings.commissionModel})` },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className={`mt-2 text-2xl font-bold ${card.alert ? "text-amber-600" : "text-slate-900"}`}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BarChartCard
                title="Monthly Marketplace Revenue (USD)"
                subtitle="Gross merchandise volume across all independent seller stores"
                barColor="#059669"
                data={[
                  { label: "Jul", value: 4800 },
                  { label: "Aug", value: 6200 },
                  { label: "Sep", value: 7900 },
                  { label: "Oct", value: 9400 },
                  { label: "Nov", value: 12100 },
                  { label: "Dec", value: Math.max(5400, Math.round(metrics.totalRevenueUSD + 8500)) },
                ]}
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h3 className="text-sm font-bold text-slate-900">Recent Transactions</h3>
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{tx.orderNumber}</p>
                    <p className="text-slate-500">{tx.provider}</p>
                  </div>
                  <span className="font-bold text-slate-900">{formatUSD(tx.amountUSD)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. SELLERS */}
      {activeTab === "sellers" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Seller Applications & Accounts ({sellers.length})
          </h2>
          {sellers.map((sel) => {
            const store = stores.find((st) => st.sellerId === sel.id);
            return (
              <div key={sel.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900">{sel.businessName}</h3>
                      <SellerStatusBadge status={sel.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Owner: {sel.fullName} • {sel.email} • {sel.phone} • Country: {sel.countryCode}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {sel.businessType} • {sel.businessAddress}
                      {store && ` • Store URL: /store/${store.slug}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sel.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => {
                          updateSellerStatus(sel.id, "approved");
                          notifySaved(`Approved ${sel.businessName} and provisioned store.`);
                        }}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                    )}
                    {sel.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => updateSellerStatus(sel.id, "rejected", "Incomplete verification")}
                        className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Reject
                      </button>
                    )}
                    {sel.status === "approved" && (
                      <button
                        type="button"
                        onClick={() => updateSellerStatus(sel.id, "suspended")}
                        className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500">Seller Custom Commission (%):</span>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    placeholder={`Default (${platformSettings.commissionPercent}%)`}
                    value={sel.customCommissionRate ?? ""}
                    onChange={(e) =>
                      updateSellerCommission(
                        sel.id,
                        e.target.value ? Number(e.target.value) : undefined
                      )
                    }
                    className="w-36 rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. CUSTOMERS */}
      {activeTab === "customers" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Locale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email}</td>
                  <td className="px-4 py-3">{c.countryCode}</td>
                  <td className="px-4 py-3">
                    {c.preferredLanguage.toUpperCase()} / {c.preferredCurrency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. PRODUCTS */}
      {activeTab === "products" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => {
                const st = stores.find((s) => s.id === p.storeId);
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 text-slate-600">{st?.storeName}</td>
                    <td className="px-4 py-3">{p.stockQuantity}</td>
                    <td className="px-4 py-3">
                      <select
                        value={p.status}
                        onChange={(e) =>
                          saveProduct({ ...p, status: e.target.value as typeof p.status })
                        }
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      >
                        <option value="active">active</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. CATEGORIES (Dynamic Navigation Management) */}
      {activeTab === "categories" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                  <p className="text-xs text-slate-500">/{cat.slug}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={cat.showInNav}
                      onChange={(e) =>
                        upsertCategory({ ...cat, showInNav: e.target.checked })
                      }
                    />
                    Show in Navbar
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!catName.trim()) return;
              upsertCategory({
                id: `cat-${Date.now()}`,
                slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                name: catName.trim(),
                description: catDesc.trim() || catName.trim(),
                iconName: "Sparkles",
                showInNav: true,
                isFeatured: true,
                sortOrder: categories.length + 1,
                isActive: true,
                accentColor: "#0f172a",
              });
              setCatName("");
              setCatDesc("");
              notifySaved("Category added to marketplace navigation.");
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 lg:self-start"
          >
            <h3 className="text-sm font-bold text-slate-900">Add Marketplace Category</h3>
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category Name"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white"
            >
              Add Category
            </button>
          </form>
        </div>
      )}

      {/* 6. ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {ord.orderNumber} — {ord.customerName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Total: {formatUSD(ord.totalUSD)} • Payment: {ord.paymentMethod} ({ord.paymentStatus})
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {ord.subOrders.map((sub) => {
                  const st = stores.find((s) => s.id === sub.storeId);
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span>
                        <strong>{sub.subOrderNumber}</strong> ({st?.storeName}) — Comm:{" "}
                        {formatUSD(sub.commissionUSD)}
                      </span>
                      <OrderStatusBadge status={sub.status} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 7. TRANSACTIONS */}
      {activeTab === "transactions" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Settlement</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{tx.orderNumber}</td>
                  <td className="px-4 py-3">{tx.provider}</td>
                  <td className="px-4 py-3 font-mono text-slate-500">{tx.providerRef}</td>
                  <td className="px-4 py-3 font-bold">
                    {tx.amount.toFixed(2)} {tx.currency}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 8. COMMISSIONS & SUBSCRIPTIONS */}
      {activeTab === "commissions" && (
        <div className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Commission & Seller Plan Rules</h2>
          <div>
            <label className="text-xs font-semibold text-slate-700">Commission Model</label>
            <select
              value={platformSettings.commissionModel}
              onChange={(e) =>
                updatePlatformSettings({ commissionModel: e.target.value as CommissionModel })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="percentage">Percentage Commission</option>
              <option value="fixed">Fixed Per-Order Commission</option>
              <option value="hybrid">Hybrid (Percentage + Fixed)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">Default Rate (%)</label>
              <input
                type="number"
                step="0.5"
                value={platformSettings.commissionPercent}
                onChange={(e) =>
                  updatePlatformSettings({ commissionPercent: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Fixed Fee (USD)</label>
              <input
                type="number"
                step="0.5"
                value={platformSettings.commissionFixed}
                onChange={(e) =>
                  updatePlatformSettings({ commissionFixed: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={platformSettings.freeSellerRegistration}
              onChange={(e) =>
                updatePlatformSettings({ freeSellerRegistration: e.target.checked })
              }
            />
            Allow Free Seller Registration
          </label>
        </div>
      )}

      {/* 9. SELLER PAYOUTS */}
      {activeTab === "payouts" && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Seller Payout Requests</h2>
          {payouts.map((pay) => (
            <div
              key={pay.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{pay.storeName}</span>
                  <PayoutStatusBadge status={pay.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatUSD(pay.amountUSD)} via {pay.payoutMethod} ({pay.accountSummary})
                </p>
              </div>
              {pay.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updatePayoutStatus(pay.id, "paid")}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Mark Paid
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePayoutStatus(pay.id, "rejected")}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 10. COUNTRIES */}
      {activeTab === "countries" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <div key={c.code} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>
                  {c.flag} {c.name} ({c.code})
                </span>
                <span className="text-slate-500">{c.defaultCurrency}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={c.isActive}
                    onChange={(e) => updateCountryConfig(c.code, { isActive: e.target.checked })}
                  />
                  Active
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={c.codSupported}
                    onChange={(e) =>
                      updateCountryConfig(c.code, { codSupported: e.target.checked })
                    }
                  />
                  COD Allowed
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 11. LANGUAGES */}
      {activeTab === "languages" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((lang) => (
            <div key={lang.code} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  {lang.nativeName} ({lang.name})
                </p>
                <p className="text-slate-500">Direction: {lang.direction.toUpperCase()}</p>
              </div>
              <label className="flex items-center gap-1.5 font-semibold">
                <input
                  type="checkbox"
                  disabled={lang.isDefault}
                  checked={lang.isActive}
                  onChange={() => toggleLanguageActive(lang.code)}
                />
                Enabled
              </label>
            </div>
          ))}
        </div>
      )}

      {/* 12. CURRENCIES */}
      {activeTab === "currencies" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Rate vs 1 USD</th>
                <th className="px-4 py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currencies.map((curr) => (
                <tr key={curr.code}>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {curr.code} — {curr.name}
                  </td>
                  <td className="px-4 py-3">{curr.symbol}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      step="0.0001"
                      disabled={curr.isBase}
                      value={curr.rateFromUSD}
                      onChange={(e) =>
                        updateCurrencyConfig(curr.code as CurrencyCode, {
                          rateFromUSD: Math.max(0.0001, Number(e.target.value) || 1),
                        })
                      }
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      disabled={curr.isBase}
                      checked={curr.isActive}
                      onChange={(e) =>
                        updateCurrencyConfig(curr.code as CurrencyCode, {
                          isActive: e.target.checked,
                        })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 13. PAYMENT SETTINGS */}
      {activeTab === "payments" && (
        <div className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs">
          <h2 className="text-lg font-bold text-slate-900">Payment Gateway Readiness</h2>
          <p className="rounded-xl bg-amber-50 p-3.5 text-amber-950">
            <strong>DEMO MODE ACTIVE:</strong> Simulated payment gateways are active for safe
            testing. Live card/PayPal settlement requires setting server-side gateway secrets in
            environment variables and connecting merchant onboarding accounts.
          </p>
          {[
            { name: "Stripe Connect / Checkout", status: "DEMO ONLY (Requires STRIPE_SECRET_KEY)" },
            { name: "PayPal Commerce Platform", status: "DEMO ONLY (Requires PAYPAL_CLIENT_SECRET)" },
            { name: "Cash on Delivery (Country-Gated)", status: "Enabled for LK, AE, IN, SA" },
          ].map((gw) => (
            <div key={gw.name} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
              <span className="font-bold text-slate-900">{gw.name}</span>
              <span className="text-slate-600">{gw.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* 14. WEBSITE SETTINGS & BANNERS */}
      {activeTab === "website" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updatePlatformSettings({
                brandName: brandDraft,
                logoText: logoDraft,
                tagline: taglineDraft,
                announcementText: announceDraft,
              });
              notifySaved("Platform branding updated across marketplace.");
            }}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6"
          >
            <h2 className="text-base font-bold text-slate-900">Replaceable Platform Branding</h2>
            <div>
              <label className="text-xs font-semibold text-slate-700">Platform Brand Name</label>
              <input
                value={brandDraft}
                onChange={(e) => setBrandDraft(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Text Logo Mark</label>
              <input
                value={logoDraft}
                onChange={(e) => setLogoDraft(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Tagline</label>
              <input
                value={taglineDraft}
                onChange={(e) => setTaglineDraft(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Announcement Bar Text</label>
              <input
                value={announceDraft}
                onChange={(e) => setAnnounceDraft(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Save Website Branding
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <h2 className="text-base font-bold text-slate-900">Promotional Banners</h2>
            {banners.map((ban) => (
              <div key={ban.id} className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
                <p className="font-bold text-slate-900 uppercase">{ban.placement}</p>
                <input
                  value={ban.title}
                  onChange={(e) => upsertBanner({ ...ban, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
                />
                <input
                  value={ban.subtitle}
                  onChange={(e) => upsertBanner({ ...ban, subtitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 15. REPORTS */}
      {activeTab === "reports" && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Seller-Wise Financial Report</h2>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="py-2">Store</th>
                  <th className="py-2">Sub-Orders</th>
                  <th className="py-2">Gross Sales</th>
                  <th className="py-2">Platform Commission</th>
                  <th className="py-2">Seller Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stores.map((st) => {
                  const subs = orders.flatMap((o) => o.subOrders).filter((s) => s.storeId === st.id);
                  const gross = subs.reduce((a, b) => a + b.subtotalUSD + b.shippingUSD, 0);
                  const comm = subs.reduce((a, b) => a + b.commissionUSD, 0);
                  const net = subs.reduce((a, b) => a + b.sellerNetUSD, 0);
                  return (
                    <tr key={st.id}>
                      <td className="py-3 font-semibold text-slate-900">{st.storeName}</td>
                      <td className="py-3">{subs.length}</td>
                      <td className="py-3">{formatUSD(gross)}</td>
                      <td className="py-3 text-emerald-700">{formatUSD(comm)}</td>
                      <td className="py-3 font-bold">{formatUSD(net)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 16. SECURITY & PERMISSIONS */}
      {activeTab === "security" && (
        <div className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs">
          <h2 className="text-lg font-bold text-slate-900">Security, RLS & Demo Controls</h2>
          <ul className="list-disc space-y-2 pl-5 text-slate-600">
            <li>Database Row Level Security policies defined in <code>supabase/migrations/002_rls_policies.sql</code>.</li>
            <li>Sellers are isolated via <code>current_store_id()</code> and <code>current_seller_id()</code> SQL guards.</li>
            <li><code>SUPABASE_SERVICE_ROLE_KEY</code> is strictly server-side and never referenced in client bundles.</li>
            <li>Upload validator enforces 5MB cap and safe MIME types before accepting files.</li>
          </ul>
          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                resetDemoState();
                notifySaved("Demo sandbox reset to initial seed state.");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Seed Data
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
