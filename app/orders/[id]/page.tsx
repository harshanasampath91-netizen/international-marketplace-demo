"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin, Package, Store, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";
import { OrderStatusBadge } from "@/components/ui/StatusBadge";
import type { OrderStatus } from "@/types";
import { formatMoney } from "@/utils/currency";

const TRACKING_STEPS: OrderStatus[] = [
  "confirmed",
  "processing",
  "ready_for_shipment",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const { orders, stores, currencies, formatUSD } = useMarketplace();
  const order = orders.find((o) => o.id === params.id || o.orderNumber === params.id);

  if (!order) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Order Not Found</h1>
          <p className="mt-2 text-sm text-slate-500">
            This demo order was not found in your current browser session.
          </p>
          <Link
            href="/account"
            className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-3 text-xs font-semibold text-white"
          >
            Back to My Orders
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> Back to My Account
        </Link>

        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                DEMO ORDER
              </span>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Order {order.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Placed {new Date(order.createdAt).toLocaleString()} • Payment: {order.paymentMethod}{" "}
                ({order.paymentStatus})
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-slate-900">{formatUSD(order.totalUSD)}</p>
              <p className="text-xs text-slate-500">
                Display: {order.displayCurrency} • Settlement: {order.settlementCurrency}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                <MapPin className="h-3.5 w-3.5" /> Shipping Destination
              </p>
              <p className="mt-1 font-medium text-slate-800">{order.shippingAddress.recipientName}</p>
              <p className="text-slate-600">
                {order.shippingAddress.addressLine1}, {order.shippingAddress.city}{" "}
                {order.shippingAddress.postalCode}, {order.shippingAddress.countryCode}
              </p>
              <p className="text-slate-500">{order.shippingAddress.phone}</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">Multi-Vendor Fulfillment Summary</p>
              <p className="mt-1 text-slate-600">
                Subtotal: {formatUSD(order.subtotalUSD)} • Total Seller Delivery:{" "}
                {formatUSD(order.shippingUSD)}
              </p>
              <p className="text-slate-500">
                Split into {order.subOrders.length} independent seller sub-order(s).
              </p>
            </div>
          </div>

          {/* Seller Sub-Orders */}
          <div className="mt-8 space-y-6">
            {order.subOrders.map((sub) => {
              const store = stores.find((s) => s.id === sub.storeId);
              const stepIdx = TRACKING_STEPS.indexOf(sub.shipment.shipmentStatus);
              return (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Store className="h-4 w-4 text-slate-600" />
                      <Link
                        href={`/store/${store?.slug ?? ""}`}
                        className="text-sm font-bold text-slate-900 hover:underline"
                      >
                        {store?.storeName}
                      </Link>
                      <span className="text-xs text-slate-400">({sub.subOrderNumber})</span>
                    </div>
                    <OrderStatusBadge status={sub.shipment.shipmentStatus} />
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    {sub.items.map((it) => (
                      <div key={it.id} className="flex justify-between gap-4">
                        <span className="text-slate-700">
                          {it.quantity}× {it.productTitle}{" "}
                          {it.variantLabel ? `(${it.variantLabel})` : ""}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {formatUSD(it.lineTotalUSD)}{" "}
                          <span className="text-[11px] font-normal text-slate-400">
                            ({formatMoney(it.originalUnitPrice * it.quantity, it.originalCurrency, currencies)})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Progress Stepper */}
                  <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {TRACKING_STEPS.map((step, i) => {
                      const done = stepIdx >= i;
                      return (
                        <div key={step} className="text-center">
                          <div
                            className={`h-1.5 rounded-full ${
                              done ? "bg-emerald-600" : "bg-slate-200"
                            }`}
                          />
                          <p
                            className={`mt-1 text-[10px] capitalize ${
                              done ? "font-semibold text-slate-900" : "text-slate-400"
                            }`}
                          >
                            {step.replace(/_/g, " ")}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Delivery Info & Timeline */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        {sub.shipment.deliveryMethod.replace(/_/g, " ")}
                      </span>
                      {sub.shipment.estimatedDeliveryDate && (
                        <span className="text-slate-500">
                          Est. Delivery: {sub.shipment.estimatedDeliveryDate}
                        </span>
                      )}
                    </div>
                    {sub.shipment.courierName && (
                      <p className="mt-1 text-slate-600">
                        Courier: <strong>{sub.shipment.courierName}</strong> • Tracking:{" "}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono">
                          {sub.shipment.trackingNumber}
                        </code>
                      </p>
                    )}
                    {sub.shipment.deliveryPersonName && (
                      <p className="mt-1 text-slate-600">
                        Rider: <strong>{sub.shipment.deliveryPersonName}</strong> (
                        {sub.shipment.deliveryPersonPhone})
                      </p>
                    )}

                    <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3">
                      <p className="font-semibold text-slate-700">Shipment Timeline</p>
                      {sub.shipment.events.map((ev) => (
                        <div key={ev.id} className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="text-slate-700">
                            <strong className="capitalize">{ev.status.replace(/_/g, " ")}</strong> —{" "}
                            {ev.note} ({ev.location})
                          </span>
                          <span className="shrink-0 text-slate-400">
                            {new Date(ev.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
